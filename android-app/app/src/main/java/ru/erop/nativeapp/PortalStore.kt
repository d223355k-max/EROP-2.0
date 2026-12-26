package ru.erop.nativeapp

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID
import java.util.concurrent.Executors

data class Mark(val subject: String, val value: Int, val date: String)
data class Student(val id: String, val name: String, val className: String, val marks: List<Mark>)
data class Task(val id: String, val subject: String, val text: String, val due: String, val done: Boolean)
data class Notice(val id: String, val text: String, val author: String, val date: String)
data class ChatLine(val id: String, val author: String, val role: String, val text: String, val time: String)

data class PortalData(
    val students: List<Student>,
    val tasks: List<Task>,
    val notices: List<Notice>,
    val messages: List<ChatLine>,
    val dark: Boolean,
    val accent: String,
    val names: Map<String, String>
)

object PortalDefaults {
    fun create() = PortalData(
        students = listOf(
            Student("st-1", "Иванов Пётр Алексеевич", "9А", listOf(
                Mark("Математика", 5, "25.11.2026"), Mark("Русский язык", 4, "26.11.2026"),
                Mark("Физика", 5, "30.11.2026")
            )),
            Student("st-2", "Смирнова Мария Владимировна", "9А", listOf(
                Mark("Математика", 4, "25.11.2026"), Mark("Русский язык", 5, "26.11.2026"),
                Mark("Физика", 5, "30.11.2026")
            )),
            Student("st-3", "Кузнецов Дмитрий Игоревич", "9Б", listOf(
                Mark("Математика", 3, "25.11.2026"), Mark("Русский язык", 4, "26.11.2026"),
                Mark("Физика", 3, "30.11.2026")
            ))
        ),
        tasks = listOf(
            Task("t-1", "Математика", "№ 432 и № 434 — решить алгебраические уравнения.", "18.12.2026", false),
            Task("t-2", "Русский язык", "Упражнение 124. Повторить правила постановки запятых.", "19.12.2026", false),
            Task("t-3", "Физика", "Повторить тему «Электрический ток», подготовиться к опросу.", "21.12.2026", true)
        ),
        notices = listOf(
            Notice("n-1", "Добро пожаловать в школьный портал! Здесь собраны учебные материалы, расписание и объявления.", "Директор", "01.12.2026, 09:00")
        ),
        messages = listOf(
            ChatLine("m-1", "Классный учитель", "classTeacher", "Ребята, напоминаю: завтра контрольная работа по геометрии!", "08:40"),
            ChatLine("m-2", "Ученик", "student", "А формулы площади круга будут включены?", "08:42")
        ),
        dark = false,
        accent = "sky",
        names = emptyMap()
    )
}

class PortalStore(context: Context) : SQLiteOpenHelper(context, "erop_native.db", null, 1) {
    private val writer = Executors.newSingleThreadExecutor { runnable ->
        Thread(runnable, "EROP-SQLite-writer").apply { isDaemon = true }
    }
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE portal_state (id INTEGER PRIMARY KEY CHECK(id = 1), payload TEXT NOT NULL)")
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) = Unit

    fun load(): PortalData {
        readableDatabase.rawQuery("SELECT payload FROM portal_state WHERE id = 1", null).use { cursor ->
            if (!cursor.moveToFirst()) return PortalDefaults.create()
            return runCatching { decode(JSONObject(cursor.getString(0))) }.getOrElse { PortalDefaults.create() }
        }
    }

    fun save(data: PortalData) {
        // Serialize writes off the UI thread to keep Compose interactions responsive.
        writer.execute {
            val values = ContentValues().apply {
                put("id", 1)
                put("payload", encode(data).toString())
            }
            writableDatabase.insertWithOnConflict("portal_state", null, values, SQLiteDatabase.CONFLICT_REPLACE)
        }
    }

    private fun encode(data: PortalData) = JSONObject().apply {
        put("students", JSONArray().apply {
            data.students.forEach { student ->
                put(JSONObject().apply {
                    put("id", student.id)
                    put("name", student.name)
                    put("className", student.className)
                    put("marks", JSONArray().apply {
                        student.marks.forEach { mark ->
                            put(JSONObject().apply {
                                put("subject", mark.subject)
                                put("value", mark.value)
                                put("date", mark.date)
                            })
                        }
                    })
                })
            }
        })
        put("tasks", JSONArray().apply {
            data.tasks.forEach { task ->
                put(JSONObject().apply {
                    put("id", task.id); put("subject", task.subject); put("text", task.text)
                    put("due", task.due); put("done", task.done)
                })
            }
        })
        put("notices", JSONArray().apply {
            data.notices.forEach { notice ->
                put(JSONObject().apply {
                    put("id", notice.id); put("text", notice.text); put("author", notice.author); put("date", notice.date)
                })
            }
        })
        put("messages", JSONArray().apply {
            data.messages.forEach { message ->
                put(JSONObject().apply {
                    put("id", message.id); put("author", message.author); put("role", message.role)
                    put("text", message.text); put("time", message.time)
                })
            }
        })
        put("dark", data.dark)
        put("accent", data.accent)
        put("names", JSONObject().apply { data.names.forEach { (key, value) -> put(key, value) } })
    }

    private fun decode(root: JSONObject): PortalData {
        val defaults = PortalDefaults.create()

        fun readStudents(): List<Student> {
            val source = root.optJSONArray("students") ?: return defaults.students
            return (0 until source.length()).mapNotNull studentEntry@{ index ->
                val item = source.optJSONObject(index) ?: return@studentEntry null
                val marksJson = item.optJSONArray("marks") ?: JSONArray()
                val marks = (0 until marksJson.length()).mapNotNull markEntry@{ markIndex ->
                    val mark = marksJson.optJSONObject(markIndex) ?: return@markEntry null
                    val value = mark.optInt("value")
                    if (value !in 2..5) null else Mark(mark.optString("subject"), value, mark.optString("date"))
                }
                Student(item.optString("id", UUID.randomUUID().toString()), item.optString("name"),
                    item.optString("className", "10А"), marks)
            }.ifEmpty { defaults.students }
        }

        fun readTasks(): List<Task> {
            val source = root.optJSONArray("tasks") ?: return defaults.tasks
            return (0 until source.length()).mapNotNull { index ->
                val item = source.optJSONObject(index) ?: return@mapNotNull null
                Task(item.optString("id"), item.optString("subject"), item.optString("text"),
                    item.optString("due"), item.optBoolean("done"))
            }.ifEmpty { defaults.tasks }
        }

        fun readNotices(): List<Notice> {
            val source = root.optJSONArray("notices") ?: return defaults.notices
            return (0 until source.length()).mapNotNull { index ->
                val item = source.optJSONObject(index) ?: return@mapNotNull null
                Notice(item.optString("id"), item.optString("text"), item.optString("author"), item.optString("date"))
            }.ifEmpty { defaults.notices }
        }

        fun readMessages(): List<ChatLine> {
            val source = root.optJSONArray("messages") ?: return defaults.messages
            return (0 until source.length()).mapNotNull { index ->
                val item = source.optJSONObject(index) ?: return@mapNotNull null
                ChatLine(item.optString("id"), item.optString("author"), item.optString("role"),
                    item.optString("text"), item.optString("time"))
            }.ifEmpty { defaults.messages }
        }

        val namesJson = root.optJSONObject("names") ?: JSONObject()
        val names = mutableMapOf<String, String>()
        namesJson.keys().forEach { key -> namesJson.optString(key).takeIf { it.isNotBlank() }?.let { names[key] = it } }

        return PortalData(
            students = readStudents(),
            tasks = readTasks(),
            notices = readNotices(),
            messages = readMessages(),
            dark = root.optBoolean("dark"),
            accent = root.optString("accent", "sky"),
            names = names
        )
    }
}
