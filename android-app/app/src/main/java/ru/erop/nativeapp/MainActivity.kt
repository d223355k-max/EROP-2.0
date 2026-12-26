package ru.erop.nativeapp

import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.AssistChip
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.Divider
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

private const val APP_VERSION = "2.6.4.12-alpha"

private data class UserRole(val id: String, val title: String, val emoji: String, val hint: String)
private data class MenuEntry(val id: String, val title: String, val glyph: String)

private val roles = listOf(
    UserRole("student", "Ученик", "🎓", "Оценки, задания и расписание"),
    UserRole("parent", "Родитель", "👨‍👩‍👧", "Успеваемость и связь с учителями"),
    UserRole("classTeacher", "Классный учитель", "📚", "Классный журнал и общение"),
    UserRole("subjectTeacher", "Предметный учитель", "🧪", "Предметы и оценки"),
    UserRole("admin", "Администратор", "🛠️", "Управление школьными данными"),
    UserRole("director", "Директор", "🏫", "Обзор и аналитика школы")
)

private val schedule = listOf(
    "Понедельник" to listOf("08:30|Математика|201", "09:25|Русский язык|305", "10:20|История|102", "11:25|Физика|Лаборатория", "12:20|Английский язык|210"),
    "Вторник" to listOf("08:30|Литература|305", "09:25|Математика|201", "10:20|Химия|Лаборатория", "11:25|Физкультура|Спортзал", "12:20|Информатика|Комп. класс"),
    "Среда" to listOf("08:30|Русский язык|305", "09:25|Математика|201", "10:20|Физика|Лаборатория", "11:25|История|102", "12:20|Английский язык|210"),
    "Четверг" to listOf("08:30|Математика|201", "09:25|Литература|305", "10:20|Английский язык|210", "11:25|Химия|Лаборатория", "12:20|Физкультура|Спортзал"),
    "Пятница" to listOf("08:30|Информатика|Комп. класс", "09:25|Русский язык|305", "10:20|Математика|201", "11:25|Физика|Лаборатория", "12:20|Классный час|201")
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        Log.i("EROP_NATIVE", "EROP_NATIVE_READY " + APP_VERSION)
        setContent { EropNativeApp() }
    }
}

private fun menuFor(role: String): List<MenuEntry> {
    val common = listOf(
        MenuEntry("dashboard", "Обзор", "⌂"),
        MenuEntry("homework", "Домашние задания", "✓"),
        MenuEntry("schedule", "Расписание", "▦"),
        MenuEntry("announcements", "Объявления", "▤"),
        MenuEntry("chat", "Школьный чат", "✉"),
        MenuEntry("authors", "Авторы проекта", "✦"),
        MenuEntry("profile", "Профиль", "◎"),
        MenuEntry("settings", "Настройки", "⚙")
    )
    val additions = when (role) {
        "student" -> listOf(MenuEntry("journal", "Оценки и дневник", "▤"), MenuEntry("events", "Календарь", "◷"))
        "parent" -> listOf(MenuEntry("journal", "Оценки ребёнка", "▤"), MenuEntry("events", "Календарь", "◷"))
        "classTeacher" -> listOf(MenuEntry("journal", "Классный журнал", "▦"), MenuEntry("analytics", "Аналитика", "▥"), MenuEntry("gradeLog", "История оценок", "↻"))
        "subjectTeacher" -> listOf(MenuEntry("journal", "Журнал по предмету", "▦"), MenuEntry("analytics", "Аналитика", "▥"))
        else -> listOf(
            MenuEntry("journal", "Ученики и оценки", "▦"),
            MenuEntry("analytics", "Аналитика", "▥"),
            MenuEntry("gradeLog", "История оценок", "↻"),
            MenuEntry("attendance", "Посещаемость", "◷"),
            MenuEntry("classes", "Классы", "▧"),
            MenuEntry("library", "Библиотека", "▤"),
            MenuEntry("events", "Календарь", "◷")
        )
    }
    return if (role == "admin" || role == "director") additions + common else common.take(1) + additions + common.drop(1)
}

private fun pageTitle(page: String) = when (page) {
    "dashboard" -> "Обзор"
    "journal" -> "Журнал и оценки"
    "analytics" -> "Аналитика"
    "gradeLog" -> "История оценок"
    "homework" -> "Домашние задания"
    "schedule" -> "Расписание"
    "announcements" -> "Объявления"
    "chat" -> "Школьный чат"
    "events" -> "Календарь"
    "attendance" -> "Посещаемость"
    "classes" -> "Классы"
    "library" -> "Библиотека"
    "authors" -> "Авторы проекта"
    "profile" -> "Профиль"
    "settings" -> "Настройки"
    else -> "EROP"
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun EropNativeApp() {
    val context = androidx.compose.ui.platform.LocalContext.current
    val store = remember { PortalStore(context.applicationContext) }
    var data by remember { mutableStateOf(store.load()) }
    var role by remember { mutableStateOf<String?>(null) }
    var page by remember { mutableStateOf("dashboard") }
    var chatMode by remember { mutableStateOf("class") }
    val drawer = androidx.compose.material3.rememberDrawerState(androidx.compose.material3.DrawerValue.Closed)
    val scope = rememberCoroutineScope()

    fun persist(next: PortalData) {
        data = next
        store.save(next)
    }

    MaterialTheme(colorScheme = makeScheme(data.dark, data.accent)) {
        Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
            if (role == null) {
                RoleChooser { selected ->
                    role = selected
                    page = "dashboard"
                }
            } else {
                val activeRole = role ?: "student"
                ModalNavigationDrawer(
                    drawerState = drawer,
                    drawerContent = {
                        ModalDrawerSheet {
                            Column(Modifier.fillMaxWidth().padding(18.dp)) {
                                Text("EROP", fontSize = 26.sp, fontWeight = FontWeight.Black, color = MaterialTheme.colorScheme.primary)
                                Text("Единое школьное пространство", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Spacer(Modifier.height(16.dp))
                                Text(roles.first { it.id == activeRole }.title, fontWeight = FontWeight.Bold)
                                Text("Локальный профиль · офлайн", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Divider()
                            menuFor(activeRole).forEach { entry ->
                                NavigationDrawerItem(
                                    label = { Text(entry.title) },
                                    icon = { Text(entry.glyph, fontSize = 18.sp) },
                                    selected = page == entry.id,
                                    onClick = {
                                        page = entry.id
                                        scope.launch { drawer.close() }
                                    },
                                    modifier = Modifier.padding(horizontal = 10.dp)
                                )
                            }
                            Divider()
                            NavigationDrawerItem(
                                label = { Text("Сменить кабинет") },
                                icon = { Text("⇄", fontSize = 18.sp) },
                                selected = false,
                                onClick = {
                                    role = null
                                    page = "dashboard"
                                    scope.launch { drawer.close() }
                                },
                                modifier = Modifier.padding(10.dp)
                            )
                        }
                    }
                ) {
                    Scaffold(
                        topBar = {
                            TopAppBar(
                                title = {
                                    Column {
                                        Text(pageTitle(page), maxLines = 1, overflow = TextOverflow.Ellipsis)
                                        Text(roles.first { it.id == activeRole }.title, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                },
                                navigationIcon = {
                                    IconButton(onClick = { scope.launch { drawer.open() } }) { Text("☰", fontSize = 22.sp) }
                                },
                                actions = {
                                    IconButton(onClick = { persist(data.copy(dark = !data.dark)) }) {
                                        Text(if (data.dark) "☀" else "☾", fontSize = 19.sp)
                                    }
                                }
                            )
                        }
                    ) { insets ->
                        when (page) {
                            "dashboard" -> DashboardPage(data, activeRole, insets) { page = it }
                            "journal" -> JournalPage(data, activeRole, insets, ::persist)
                            "analytics" -> AnalyticsPage(data, insets)
                            "gradeLog" -> GradeLogPage(data, insets)
                            "homework" -> HomeworkPage(data, insets, ::persist)
                            "schedule" -> SchedulePage(insets)
                            "announcements" -> AnnouncementsPage(data, activeRole, insets, ::persist)
                            "chat" -> ChatPage(data, activeRole, chatMode, insets, { chatMode = it }, ::persist)
                            "events" -> EventsPage(insets)
                            "attendance" -> AttendancePage(data, insets)
                            "classes" -> ClassesPage(data, insets)
                            "library" -> LibraryPage(insets)
                            "authors" -> AuthorsPage(insets)
                            "profile" -> ProfilePage(data, activeRole, insets, ::persist)
                            "settings" -> SettingsPage(data, insets, ::persist)
                            else -> DashboardPage(data, activeRole, insets) { page = it }
                        }
                    }
                }
            }
        }
    }
}

private fun makeScheme(dark: Boolean, accent: String) = run {
    val primary = when (accent) {
        "orange" -> Color(0xFFB45B00)
        "red" -> Color(0xFFB3261E)
        "mono" -> Color(0xFF555961)
        "blue" -> Color(0xFF315DA8)
        "purple" -> Color(0xFF6650A4)
        else -> Color(0xFF3978D5)
    }
    if (dark) darkColorScheme(
        primary = primary, secondary = Color(0xFFB9D8FF),
        background = Color(0xFF090B0F), surface = Color(0xFF151A21),
        surfaceVariant = Color(0xFF252D38), onSurface = Color(0xFFE5EAF2)
    ) else lightColorScheme(
        primary = primary, secondary = Color(0xFF49688D),
        background = Color(0xFFF4F8FD), surface = Color.White,
        surfaceVariant = Color(0xFFEAF1FA), onSurface = Color(0xFF1A1D23)
    )
}

@Composable
private fun RoleChooser(onChoose: (String) -> Unit) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(22.dp, 38.dp, 22.dp, 28.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("EROP", color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
            Spacer(Modifier.height(8.dp))
            Text("Школа. Учёба. Общение.", fontSize = 30.sp, lineHeight = 35.sp, fontWeight = FontWeight.Bold)
            Text("Единое школьное пространство", color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.height(18.dp))
            Text("Выберите кабинет", fontSize = 21.sp, fontWeight = FontWeight.Bold)
            Text("Все данные сохраняются на этом устройстве.", color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 12.sp)
        }
        items(roles) { item ->
            ElevatedCard(Modifier.fillMaxWidth().clickable { onChoose(item.id) }) {
                Row(Modifier.fillMaxWidth().padding(17.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(item.emoji, fontSize = 27.sp)
                    Spacer(Modifier.width(14.dp))
                    Column(Modifier.weight(1f)) {
                        Text(item.title, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                        Text(item.hint, color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 12.sp)
                    }
                    Text("›", color = MaterialTheme.colorScheme.primary, fontSize = 27.sp)
                }
            }
        }
        item { Text("EROP Native · " + APP_VERSION, color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 11.sp) }
    }
}

@Composable
private fun PageList(padding: PaddingValues, content: androidx.compose.foundation.lazy.LazyListScope.() -> Unit) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp, padding.calculateTopPadding() + 12.dp, 16.dp, padding.calculateBottomPadding() + 24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        content = content
    )
}

@Composable
private fun NativeCard(content: @Composable ColumnScope.() -> Unit) {
    ElevatedCard(colors = androidx.compose.material3.CardDefaults.elevatedCardColors(containerColor = MaterialTheme.colorScheme.surface)) {
        Column(Modifier.fillMaxWidth().padding(17.dp), content = content)
    }
}

@Composable
private fun SectionTitle(title: String, subtitle: String? = null) {
    Column {
        Text(title, fontSize = 18.sp, fontWeight = FontWeight.Bold)
        if (subtitle != null) Text(subtitle, color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 12.sp)
    }
}

@Composable
private fun SummaryTile(label: String, value: String, modifier: Modifier = Modifier) {
    Card(modifier, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
        Column(Modifier.padding(13.dp)) {
            Text(label, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, fontSize = 23.sp, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun DashboardPage(data: PortalData, role: String, padding: PaddingValues, navigate: (String) -> Unit) {
    PageList(padding) {
        item {
            NativeCard {
                Text("ВАШ ШКОЛЬНЫЙ ДЕНЬ", color = MaterialTheme.colorScheme.primary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(8.dp))
                Text(data.names[role]?.let { "Здравствуйте, " + it + "!" } ?: "Рады видеть вас!", fontSize = 25.sp, fontWeight = FontWeight.Bold)
                Text("Теперь это настоящее Android-приложение. Данные остаются на устройстве.", color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 13.sp)
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SummaryTile("Учеников", data.students.size.toString(), Modifier.weight(1f))
                SummaryTile("Заданий", data.tasks.count { !it.done }.toString(), Modifier.weight(1f))
                SummaryTile("Объявлений", data.notices.size.toString(), Modifier.weight(1f))
            }
        }
        item {
            NativeCard {
                SectionTitle("Быстрый доступ")
                Spacer(Modifier.height(10.dp))
                listOf(
                    MenuEntry("journal", "Журнал и оценки", "▤"),
                    MenuEntry("homework", "Домашние задания", "✓"),
                    MenuEntry("schedule", "Расписание", "▦"),
                    MenuEntry("announcements", "Объявления", "▧"),
                    MenuEntry("chat", "Школьный чат", "✉"),
                    MenuEntry("settings", "Настройки", "⚙")
                ).chunked(2).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        row.forEach { entry ->
                            FilledTonalButton(onClick = { navigate(entry.id) }, modifier = Modifier.weight(1f)) {
                                Text(entry.glyph + "  " + entry.title, fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                        if (row.size == 1) Spacer(Modifier.weight(1f))
                    }
                    Spacer(Modifier.height(6.dp))
                }
            }
        }
        item {
            NativeCard {
                SectionTitle("Коротко о главном")
                Spacer(Modifier.height(7.dp))
                Text(data.notices.lastOrNull()?.text ?: "Новых объявлений пока нет.", fontSize = 13.sp)
            }
        }
    }
}

@Composable
private fun JournalPage(data: PortalData, role: String, padding: PaddingValues, update: (PortalData) -> Unit) {
    var addingStudent by remember { mutableStateOf(false) }
    var targetStudent by remember { mutableStateOf<Student?>(null) }
    var newName by remember { mutableStateOf("") }
    var subject by remember { mutableStateOf("Математика") }
    var score by remember { mutableStateOf(5) }

    PageList(padding) {
        item {
            SectionTitle("Журнал и оценки", "Отметки сохраняются в локальной базе")
            if (role == "classTeacher" || role == "admin") {
                OutlinedButton(onClick = { addingStudent = true }, modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) { Text("＋ Добавить ученика") }
            }
        }
        items(data.students, key = { it.id }) { student ->
            NativeCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(student.name, fontWeight = FontWeight.Bold)
                        Text("Класс " + student.className, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    if (role != "student" && role != "parent") TextButton(onClick = { targetStudent = student }) { Text("＋ Оценка") }
                }
                Spacer(Modifier.height(8.dp))
                student.marks.takeLast(8).reversed().forEach { mark ->
                    Row(Modifier.fillMaxWidth().padding(vertical = 3.dp), verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(30.dp).clip(CircleShape).background(MaterialTheme.colorScheme.primaryContainer), contentAlignment = Alignment.Center) {
                            Text(mark.value.toString(), fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onPrimaryContainer)
                        }
                        Spacer(Modifier.width(10.dp))
                        Column {
                            Text(mark.subject, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            Text(mark.date, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
                if (student.marks.isEmpty()) Text("Оценок пока нет", color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 12.sp)
            }
        }
    }
    if (addingStudent) {
        AlertDialog(
            onDismissRequest = { addingStudent = false },
            title = { Text("Новый ученик") },
            text = { OutlinedTextField(newName, { newName = it.take(120) }, label = { Text("ФИО ученика") }, singleLine = true) },
            confirmButton = {
                TextButton(onClick = {
                    if (newName.isNotBlank()) update(data.copy(students = data.students + Student(UUID.randomUUID().toString(), newName.trim(), "10А", emptyList())))
                    newName = ""; addingStudent = false
                }) { Text("Добавить") }
            },
            dismissButton = { TextButton(onClick = { addingStudent = false }) { Text("Отмена") } }
        )
    }
    targetStudent?.let { student ->
        AlertDialog(
            onDismissRequest = { targetStudent = null },
            title = { Text("Новая отметка") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(student.name, fontSize = 12.sp)
                    OutlinedTextField(subject, { subject = it.take(80) }, label = { Text("Предмет") }, singleLine = true)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        (2..5).forEach { value ->
                            FilterChip(selected = score == value, onClick = { score = value }, label = { Text(value.toString()) })
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    val changed = data.students.map { item ->
                        if (item.id == student.id) item.copy(marks = item.marks + Mark(score, subject.ifBlank { "Без предмета" }, today())) else item
                    }
                    update(data.copy(students = changed))
                    targetStudent = null
                }) { Text("Сохранить") }
            },
            dismissButton = { TextButton(onClick = { targetStudent = null }) { Text("Отмена") } }
        )
    }
}

@Composable
private fun AnalyticsPage(data: PortalData, padding: PaddingValues) {
    PageList(padding) {
        item { SectionTitle("Аналитика", "Средний балл по локальному журналу") }
        items(data.students, key = { it.id }) { student ->
            val marks = student.marks
            val average = if (marks.isEmpty()) 0.0 else marks.map { it.value }.average()
            NativeCard {
                Text(student.name, fontWeight = FontWeight.Bold)
                Text("Класс " + student.className, color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 11.sp)
                Text(if (marks.isEmpty()) "Нет оценок" else "Средний балл: " + String.format(Locale("ru", "RU"), "%.2f", average),
                    color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold, fontSize = 16.sp)
            }
        }
    }
}

@Composable
private fun GradeLogPage(data: PortalData, padding: PaddingValues) {
    PageList(padding) {
        item { SectionTitle("История оценок", "Последние отметки в журнале") }
        items(data.students.flatMap { student -> student.marks.map { Pair(student.name, it) } }.reversed()) { row ->
            NativeCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(row.second.value.toString(), color = MaterialTheme.colorScheme.primary, fontSize = 24.sp, fontWeight = FontWeight.Black)
                    Spacer(Modifier.width(12.dp))
                    Column {
                        Text(row.first, fontWeight = FontWeight.Bold)
                        Text(row.second.subject + " · " + row.second.date, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }
}

@Composable
private fun HomeworkPage(data: PortalData, padding: PaddingValues, update: (PortalData) -> Unit) {
    var adding by remember { mutableStateOf(false) }
    var subject by remember { mutableStateOf("Математика") }
    var taskText by remember { mutableStateOf("") }
    var due by remember { mutableStateOf("") }
    PageList(padding) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                SectionTitle("Домашние задания", data.tasks.count { !it.done }.toString() + " ожидают выполнения")
                Spacer(Modifier.weight(1f))
                IconButton(onClick = { adding = true }) { Text("＋", fontSize = 22.sp) }
            }
        }
        items(data.tasks, key = { it.id }) { task ->
            NativeCard {
                Row(verticalAlignment = Alignment.Top) {
                    Checkbox(task.done, onCheckedChange = { checked ->
                        update(data.copy(tasks = data.tasks.map { if (it.id == task.id) it.copy(done = checked) else it }))
                    })
                    Column(Modifier.weight(1f)) {
                        Text(task.subject, fontWeight = FontWeight.Bold)
                        Text(task.text, fontSize = 13.sp)
                        Text("Срок: " + task.due, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        AssistChip(onClick = {
                            update(data.copy(tasks = data.tasks.map { if (it.id == task.id) it.copy(done = !it.done) else it }))
                        }, label = { Text(if (task.done) "Выполнено" else "Отметить выполненным") })
                    }
                }
            }
        }
    }
    if (adding) {
        AlertDialog(
            onDismissRequest = { adding = false },
            title = { Text("Добавить задание") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(subject, { subject = it.take(80) }, label = { Text("Предмет") }, singleLine = true)
                    OutlinedTextField(taskText, { taskText = it.take(500) }, label = { Text("Описание") }, minLines = 2)
                    OutlinedTextField(due, { due = it.take(20) }, label = { Text("Срок, например 15.01.2027") }, singleLine = true)
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    if (taskText.isNotBlank()) update(data.copy(tasks = data.tasks + Task(UUID.randomUUID().toString(), subject, taskText.trim(), due.ifBlank { "Без срока" }, false)))
                    taskText = ""; due = ""; adding = false
                }) { Text("Сохранить") }
            },
            dismissButton = { TextButton(onClick = { adding = false }) { Text("Отмена") } }
        )
    }
}

@Composable
private fun SchedulePage(padding: PaddingValues) {
    var day by remember { mutableStateOf("Понедельник") }
    val days = listOf("Понедельник", "Вторник", "Среда", "Четверг", "Пятница")
    PageList(padding) {
        item { SectionTitle("Расписание", "Учебная неделя") }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                days.forEach { name ->
                    FilterChip(selected = day == name, onClick = { day = name }, label = { Text(name.take(2), fontSize = 10.sp) })
                }
            }
        }
        items(schedule.first { it.first == day }.second) { lesson ->
            val parts = lesson.split("|")
            NativeCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(parts[0], fontSize = 18.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                    Spacer(Modifier.width(14.dp))
                    Column {
                        Text(parts[1], fontWeight = FontWeight.Bold)
                        Text("Кабинет " + parts[2], fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }
}

@Composable
private fun AnnouncementsPage(data: PortalData, role: String, padding: PaddingValues, update: (PortalData) -> Unit) {
    var adding by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }
    PageList(padding) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                SectionTitle("Объявления", "Школьная лента")
                Spacer(Modifier.weight(1f))
                if (role in listOf("classTeacher", "subjectTeacher", "admin", "director")) {
                    IconButton(onClick = { adding = true }) { Text("＋", fontSize = 22.sp) }
                }
            }
        }
        items(data.notices.reversed(), key = { it.id }) { notice ->
            NativeCard {
                Text(notice.text, fontSize = 14.sp)
                Spacer(Modifier.height(8.dp))
                Text(notice.author + " · " + notice.date, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
    if (adding) {
        AlertDialog(
            onDismissRequest = { adding = false },
            title = { Text("Новое объявление") },
            text = { OutlinedTextField(message, { message = it.take(1200) }, label = { Text("Текст") }, minLines = 3) },
            confirmButton = {
                TextButton(onClick = {
                    if (message.isNotBlank()) update(data.copy(notices = data.notices + Notice(UUID.randomUUID().toString(), message.trim(), roles.first { it.id == role }.title, stamp())))
                    message = ""; adding = false
                }) { Text("Опубликовать") }
            },
            dismissButton = { TextButton(onClick = { adding = false }) { Text("Отмена") } }
        )
    }
}

@Composable
private fun ChatPage(data: PortalData, role: String, mode: String, padding: PaddingValues, select: (String) -> Unit, update: (PortalData) -> Unit) {
    var draft by remember { mutableStateOf("") }
    PageList(padding) {
        item { SectionTitle("Школьный чат", "Демонстрационные сообщения хранятся локально") }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                listOf("class" to "Класс", "parents" to "Родители", "staff" to "Персонал").forEach { pair ->
                    FilterChip(selected = mode == pair.first, onClick = { select(pair.first) }, label = { Text(pair.second, fontSize = 11.sp) })
                }
            }
        }
        items(data.messages.filter { mode == "class" || it.role == "admin" || it.role == "director" || it.role == role }, key = { it.id }) { message ->
            NativeCard {
                Text(message.author, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary, fontSize = 11.sp)
                Text(message.text, fontSize = 13.sp)
                Text(message.time, color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 10.sp)
            }
        }
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                OutlinedTextField(draft, { draft = it.take(1000) }, modifier = Modifier.weight(1f), placeholder = { Text("Сообщение…") }, maxLines = 3)
                IconButton(onClick = {
                    if (draft.isNotBlank()) {
                        val author = data.names[role] ?: roles.first { it.id == role }.title
                        val newMessage = ChatLine(UUID.randomUUID().toString(), author, role, draft.trim(), nowTime())
                        update(data.copy(messages = data.messages + newMessage))
                        draft = ""
                    }
                }) { Text("➤", fontSize = 21.sp) }
            }
        }
    }
}

@Composable
private fun EventsPage(padding: PaddingValues) {
    PageList(padding) {
        item { SectionTitle("Календарь событий", "Учебные события и напоминания") }
        items(listOf(
            "09.12.2026|Проверочная работа по математике|Контрольная",
            "11.12.2026|Родительское собрание|Событие",
            "16.12.2026|Школьная олимпиада|Олимпиада"
        )) { row ->
            val p = row.split("|")
            NativeCard {
                Text(p[1], fontWeight = FontWeight.Bold)
                Text(p[0] + " · " + p[2], fontSize = 11.sp, color = MaterialTheme.colorScheme.primary)
            }
        }
    }
}

@Composable
private fun AttendancePage(data: PortalData, padding: PaddingValues) {
    PageList(padding) {
        item { SectionTitle("Посещаемость", "Демо-статусы класса") }
        items(data.students, key = { it.id }) { student ->
            NativeCard {
                Text(student.name, fontWeight = FontWeight.Bold)
                Text("Класс " + student.className, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

@Composable
private fun ClassesPage(data: PortalData, padding: PaddingValues) {
    val classes = data.students.map { it.className }.distinct()
    PageList(padding) {
        item { SectionTitle("Классы", "Состав по ученикам из локального журнала") }
        items(classes) { className ->
            NativeCard {
                Text(className, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                Text("Учеников: " + data.students.count { it.className == className }, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

@Composable
private fun LibraryPage(padding: PaddingValues) {
    PageList(padding) {
        item { SectionTitle("Учебная библиотека", "Материалы для занятий") }
        item {
            NativeCard {
                Text("Памятка по оформлению лабораторной работы", fontWeight = FontWeight.Bold)
                Text("Физика · Цель, оборудование, ход работы, таблица измерений и вывод.", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        item {
            NativeCard {
                Text("Правила пунктуации: краткое повторение", fontWeight = FontWeight.Bold)
                Text("Русский язык · Материал для подготовки к самостоятельной работе.", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

@Composable
private fun AuthorsPage(padding: PaddingValues) {
    PageList(padding) {
        item {
            NativeCard {
                SectionTitle("Авторы проекта")
                Spacer(Modifier.height(10.dp))
                Text("Кузнецов Даниил Александрович", fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                Text("Владелец проекта · защитник проекта")
                Spacer(Modifier.height(7.dp))
                Text("Илюшин Фёдор Алексеевич", fontWeight = FontWeight.Bold)
                Text("Защитник проекта")
            }
        }
        item {
            NativeCard {
                Text("В проекте участвовали", fontWeight = FontWeight.Bold)
                Text("Горбушина Александра Павловна")
                Text("Илюшина Варвара Матвеевна")
                Text("Бернштейн Лилия Андреевна")
            }
        }
        item { Text("EROP Native · " + APP_VERSION, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant) }
    }
}

@Composable
private fun ProfilePage(data: PortalData, role: String, padding: PaddingValues, update: (PortalData) -> Unit) {
    var name by remember(role) { mutableStateOf(data.names[role].orEmpty()) }
    PageList(padding) {
        item {
            NativeCard {
                SectionTitle("Профиль", roles.first { it.id == role }.title)
                Spacer(Modifier.height(10.dp))
                OutlinedTextField(name, { name = it.take(80) }, modifier = Modifier.fillMaxWidth(), label = { Text("Отображаемое имя") }, singleLine = true)
                Spacer(Modifier.height(8.dp))
                OutlinedButton(onClick = { update(data.copy(names = data.names + (role to name.trim()))) }, modifier = Modifier.fillMaxWidth()) {
                    Text("Сохранить")
                }
            }
        }
    }
}

@Composable
private fun SettingsPage(data: PortalData, padding: PaddingValues, update: (PortalData) -> Unit) {
    val accents = listOf("sky" to "Небесная", "orange" to "Оранжевая", "red" to "Красная", "mono" to "Монохромная", "blue" to "Синяя", "purple" to "Фиолетовая")
    PageList(padding) {
        item {
            NativeCard {
                SectionTitle("Оформление", "Настройки сохраняются локально")
                Spacer(Modifier.height(8.dp))
                OutlinedButton(onClick = { update(data.copy(dark = !data.dark)) }, modifier = Modifier.fillMaxWidth()) {
                    Text(if (data.dark) "Включить светлую тему" else "Включить AMOLED-тёмную тему")
                }
            }
        }
        item {
            NativeCard {
                SectionTitle("Цветовая система")
                Spacer(Modifier.height(8.dp))
                accents.forEach { accent ->
                    FilterChip(selected = data.accent == accent.first, onClick = { update(data.copy(accent = accent.first)) }, label = { Text(accent.second) })
                    Spacer(Modifier.height(5.dp))
                }
            }
        }
        item {
            NativeCard {
                Text("Локальная база SQLite", fontWeight = FontWeight.Bold)
                Text("Приложение не загружает сайт, не использует WebView и не требует интернета. Данные хранятся внутри приложения.", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Spacer(Modifier.height(8.dp))
                Text("Версия " + APP_VERSION, fontSize = 11.sp, color = MaterialTheme.colorScheme.primary)
            }
        }
    }
}

private fun today(): String = SimpleDateFormat("dd.MM.yyyy", Locale("ru", "RU")).format(Date())
private fun stamp(): String = SimpleDateFormat("dd.MM.yyyy, HH:mm", Locale("ru", "RU")).format(Date())
private fun nowTime(): String = SimpleDateFormat("HH:mm", Locale("ru", "RU")).format(Date())
