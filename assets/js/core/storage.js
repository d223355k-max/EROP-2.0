'use strict';

// Версионированное локальное хранилище.
// Это клиентская демо-база: она не заменяет серверную БД и авторизацию.

const STORAGE_KEY = 'schoolPortalExpressive.v3';
const LEGACY_STORAGE_KEY = 'schoolPortalExpressive.v2';
const BACKUP_SCHEMA_VERSION = 4;

const isPlainRecord = value =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const safeRecordArray = (value, fallback = []) => {
  if (!Array.isArray(value)) return clone(fallback);
  return value.filter(isPlainRecord);
};

function normalizePortalData(input) {
  const saved = isPlainRecord(input) ? input : {};
  const defaults = clone(DEFAULT_DATA);
  const settingsInput = isPlainRecord(saved.settings) ? saved.settings : {};
  const profileNamesInput = isPlainRecord(settingsInput.profileNamesByRole) ? settingsInput.profileNamesByRole : {};
  const allowedProfileRoles = ['student','parent','classTeacher','subjectTeacher','admin','director'];
  const profileNamesByRole = Object.fromEntries(
    allowedProfileRoles
      .filter(role => typeof profileNamesInput[role] === 'string' && profileNamesInput[role].trim())
      .map(role => [role, profileNamesInput[role].trim().slice(0, 80)])
  );
  const allowedAccents = ['orange', 'red', 'mono', 'blue', 'purple', 'sky'];

  const classes = Array.isArray(saved.classes)
    ? saved.classes
        .filter(value => typeof value === 'string')
        .map(value => value.trim())
        .filter(Boolean)
        .slice(0, 100)
    : defaults.classes;

  const sourceStudents = Array.isArray(saved.students)
    ? saved.students.filter(isPlainRecord)
    : defaults.students;

  const usedStudentIds = new Set();
  let generatedStudentId = sourceStudents.reduce((maximum, student) => {
    const value = Number(student.id);
    return Number.isFinite(value) ? Math.max(maximum, value) : maximum;
  }, 0) + 1;

  const students = sourceStudents.map((student, index) => {
    let id = Number(student.id);
    if (!Number.isFinite(id) || id <= 0 || usedStudentIds.has(id)) {
      id = generatedStudentId++;
    }
    usedStudentIds.add(id);

    const grades = Array.isArray(student.grades)
      ? student.grades
          .filter(isPlainRecord)
          .map(grade => ({
            ...grade,
            subject: String(grade.subject || 'Без предмета').slice(0, 80),
            v: Number(grade.v),
            date: String(grade.date || '')
          }))
          .filter(grade => Number.isFinite(grade.v) && grade.v >= 2 && grade.v <= 5)
      : [];

    return {
      ...student,
      id,
      name: String(student.name || `Ученик ${index + 1}`).trim().slice(0, 120),
      className: String(student.className || classes[0] || '9А').slice(0, 30),
      grades
    };
  });

  const chatInput = isPlainRecord(saved.chatHistory) ? saved.chatHistory : {};
  const chatHistory = {};
  for (const [key, messages] of Object.entries({
    ...clone(defaults.chatHistory),
    ...chatInput
  })) {
    chatHistory[key] = Array.isArray(messages)
      ? messages.filter(isPlainRecord).slice(-500)
      : [];
  }

  const timetableInput = Array.isArray(saved.timetable) ? saved.timetable : clone(TIMETABLE);
  const timetable = timetableInput
    .filter(isPlainRecord)
    .slice(0, 14)
    .map(day => ({
      ...day,
      day: String(day.day || 'День').slice(0, 30),
      lessons: Array.isArray(day.lessons)
        ? day.lessons.filter(isPlainRecord).slice(0, 20).map(lesson => ({
            ...lesson,
            t: String(lesson.t || '').slice(0, 10),
            s: String(lesson.s || 'Предмет').slice(0, 80),
            r: String(lesson.r || '').slice(0, 30)
          }))
        : []
    }));

  const settings = {
    ...defaults.settings,
    theme: settingsInput.theme === 'dark' ? 'dark' : 'light',
    accent: allowedAccents.includes(settingsInput.accent) ? settingsInput.accent : 'sky',
    profileName: String(settingsInput.profileName || '').slice(0, 80),
    profileNamesByRole,
    fontScale: settingsInput.fontScale === 'large' ? 'large' : 'normal',
    density: settingsInput.density === 'compact' ? 'compact' : 'comfortable',
    reduceMotion: settingsInput.reduceMotion === true
  };

  return {
    ...defaults,
    ...saved,
    students,
    gradeLog: safeRecordArray(saved.gradeLog, defaults.gradeLog),
    announcements: safeRecordArray(saved.announcements, defaults.announcements),
    homework: safeRecordArray(saved.homework, defaults.homework),
    chatHistory,
    settings,
    classes,
    attendance: safeRecordArray(saved.attendance, defaults.attendance),
    events: safeRecordArray(saved.events, defaults.events),
    library: safeRecordArray(saved.library, defaults.library),
    notifications: safeRecordArray(saved.notifications, defaults.notifications),
    timetable
  };
}

function loadData() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        // Миграция выполняется отдельно: запрет записи не должен блокировать чтение.
        try {
          localStorage.setItem(STORAGE_KEY, raw);
          localStorage.removeItem(LEGACY_STORAGE_KEY);
        } catch (migrationError) {
          console.warn('Не удалось завершить миграцию локальных данных:', migrationError);
        }
      }
    }

    if (!raw) return normalizePortalData(DEFAULT_DATA);
    return normalizePortalData(JSON.parse(raw));
  } catch (error) {
    console.warn('Не удалось прочитать локальные данные:', error);
    return normalizePortalData(DEFAULT_DATA);
  }
}

function persist() {
  try {
    const payload = {
      schemaVersion: BACKUP_SCHEMA_VERSION,
      students: state.students,
      gradeLog: state.gradeLog,
      announcements: state.announcements,
      homework: state.homework,
      chatHistory: state.chatHistory,
      settings: state.settings,
      classes: state.classes,
      attendance: state.attendance,
      events: state.events,
      library: state.library,
      notifications: state.notifications,
      timetable: state.timetable
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch (error) {
    console.warn('Не удалось сохранить данные:', error);
    showToast('Не удалось сохранить данные в браузере', 'error');
    return false;
  }
}
