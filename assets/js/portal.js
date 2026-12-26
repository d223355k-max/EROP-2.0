    'use strict';

    const ROLE_NAMES = {
      classTeacher: 'Классный учитель', subjectTeacher: 'Предметный учитель',
      student: 'Ученик', parent: 'Родитель', admin: 'Администратор', director: 'Директор'
    };
    const ROLE_GREETINGS = {
      student: 'Здравствуйте, ученик!',
      parent: 'Здравствуйте! Рады видеть вас в родительском кабинете.',
      classTeacher: 'Здравствуйте, классный руководитель!',
      subjectTeacher: 'Здравствуйте, предметный учитель!',
      admin: 'Здравствуйте, администратор!',
      director: 'Здравствуйте, директор!'
    };
    const DEFAULT_CHAT_BY_ROLE = {
      student: 'class', parent: 'teacher', classTeacher: 'teacher',
      subjectTeacher: 'class', admin: 'staff', director: 'staff'
    };
    const ROLE_ICONS = { classTeacher: '📚', subjectTeacher: '🧪', student: '🎓', parent: '👨‍👩‍👧', admin: '🛠️', director: '🏫' };
    const SUBJECTS = ['Математика', 'Русский язык', 'Литература', 'Физика', 'Химия', 'История', 'Английский язык', 'Информатика', 'Физкультура'];
    const TIMETABLE = [
      { day: 'Понедельник', lessons: [{t:'08:30',s:'Математика',r:'201'},{t:'09:25',s:'Русский язык',r:'305'},{t:'10:20',s:'История',r:'102'},{t:'11:25',s:'Физика',r:'физ. лаб'},{t:'12:20',s:'Английский язык',r:'210'}] },
      { day: 'Вторник', lessons: [{t:'08:30',s:'Литература',r:'305'},{t:'09:25',s:'Математика',r:'201'},{t:'10:20',s:'Химия',r:'хим. лаб'},{t:'11:25',s:'Физкультура',r:'спортзал'},{t:'12:20',s:'Информатика',r:'комп. класс'}] },
      { day: 'Среда', lessons: [{t:'08:30',s:'Русский язык',r:'305'},{t:'09:25',s:'Математика',r:'201'},{t:'10:20',s:'Физика',r:'физ. лаб'},{t:'11:25',s:'История',r:'102'},{t:'12:20',s:'Английский язык',r:'210'}] },
      { day: 'Четверг', lessons: [{t:'08:30',s:'Математика',r:'201'},{t:'09:25',s:'Литература',r:'305'},{t:'10:20',s:'Английский язык',r:'210'},{t:'11:25',s:'Химия',r:'хим. лаб'},{t:'12:20',s:'Физкультура',r:'спортзал'}] },
      { day: 'Пятница', lessons: [{t:'08:30',s:'Информатика',r:'комп. класс'},{t:'09:25',s:'Русский язык',r:'305'},{t:'10:20',s:'Математика',r:'201'},{t:'11:25',s:'Физика',r:'физ. лаб'},{t:'12:20',s:'Классный час',r:'201'}] }
    ];
    const DEFAULT_DATA = {
      students: [
        { id: 1, name: 'Иванов Пётр Алексеевич', className:'9А', grades: [{v:5,subject:'Математика',date:'2026-11-25'},{v:4,subject:'Русский язык',date:'2026-11-26'},{v:4,subject:'Математика',date:'2026-11-28'},{v:5,subject:'Физика',date:'2026-11-30'}] },
        { id: 2, name: 'Смирнова Мария Владимировна', className:'9А', grades: [{v:4,subject:'Математика',date:'2026-11-25'},{v:5,subject:'Русский язык',date:'2026-11-26'},{v:5,subject:'Математика',date:'2026-11-28'},{v:5,subject:'Физика',date:'2026-11-30'}] },
        { id: 3, name: 'Кузнецов Дмитрий Игоревич', className:'9Б', grades: [{v:3,subject:'Математика',date:'2026-11-25'},{v:4,subject:'Русский язык',date:'2026-11-26'},{v:2,subject:'Математика',date:'2026-11-28'},{v:3,subject:'Физика',date:'2026-11-30'}] }
      ],
      gradeLog: [],
      announcements: [{id:1,role:'director',name:'Директор',date:'01.12.2026, 09:00',text:'Добро пожаловать в новый учебный год! Желаю всем успешной учёбы.'}],
      homework: [
        {id:1,subject:'Математика',text:'№ 432 и № 434 — решить алгебраические уравнения.',due:'2026-12-18',author:'Предметный учитель',done:false},
        {id:2,subject:'Русский язык',text:'Упражнение 124. Повторить правила постановки запятых.',due:'2026-12-19',author:'Предметный учитель',done:false},
        {id:3,subject:'Физика',text:'Повторить тему «Электрический ток», подготовиться к опросу.',due:'2026-12-21',author:'Предметный учитель',done:true}
      ],
      chatHistory: {
        teacher: [{role:'parent',text:'Здравствуйте! Каковы успехи Дмитрия на этой неделе?',time:'09:12'},{role:'classTeacher',text:'Мы подтянули уравнения, но нужно обратить внимание на домашние работы.',time:'09:14'}],
        class: [{role:'classTeacher',text:'Ребята, напоминаю: завтра контрольная работа по геометрии!',time:'08:40'},{role:'student',text:'А формулы площади круга будут включены?',time:'08:42'}],
        parent: [{role:'parent',text:'Родительское собрание состоится в пятницу в 18:00.',time:'10:05'}],
        staff: [{role:'admin',text:'Планёрка в понедельник в 9:00, кабинет директора.',time:'08:00'},{role:'director',text:'Жду отчёты по успеваемости к среде.',time:'08:05'}]
      },
      settings: { theme: 'light', accent: 'sky', profileName:'', profileNamesByRole:{}, fontScale:'normal', density:'comfortable', reduceMotion:false },
      classes: ['9А','9Б','10А'],
      attendance: [],
      events: [
        {id:1,title:'Проверочная работа по математике',date:'2026-12-09',category:'Контрольная',description:'Повторить темы текущего раздела.'},
        {id:2,title:'Родительское собрание',date:'2026-12-11',category:'Событие',description:'Обсуждение итогов учебной четверти.'},
        {id:3,title:'Школьная олимпиада',date:'2026-12-16',category:'Олимпиада',description:'Регистрация участников у классного руководителя.'}
      ],
      library: [
        {id:1,title:'Памятка по оформлению лабораторной работы',subject:'Физика',description:'Цель, оборудование, ход работы, таблица измерений и вывод.',url:''},
        {id:2,title:'Правила пунктуации: краткое повторение',subject:'Русский язык',description:'Материал для подготовки к самостоятельной работе.',url:''}
      ],
      notifications: [],
      timetable: null
    };

    const MENU = {
      classTeacher: [
        ['dashboard','⌂','Обзор'],['teacher-students','▦','Журнал и ученики'],['teacher-analytics','▤','Аналитика'],
        ['student-homework','✓','Домашние задания'],['schedule','▦','Расписание'],['announcements','▤','Объявления'],
        ['chat-teacher','✉','Чат с родителями','teacher'],['chat-class','☏','Чат класса','class'],
        ['gradelog','↻','История оценок'],['authors','✦','Авторы проекта'],['profile','◎','Профиль'],['settings','⚙','Настройки']
      ],
      subjectTeacher: [
        ['dashboard','⌂','Обзор'],['teacher-students','▦','Журнал по предмету'],['teacher-analytics','▤','Аналитика'],
        ['student-homework','✓','Домашние задания'],['schedule','▦','Расписание'],['announcements','▤','Объявления'],
        ['chat-class','☏','Чат класса','class'],['authors','✦','Авторы проекта'],['profile','◎','Профиль'],['settings','⚙','Настройки']
      ],
      student: [
        ['dashboard','⌂','Обзор'],['student-diary','▤','Оценки и дневник'],['student-homework','✓','Домашние задания'],
        ['schedule','▦','Расписание'],['announcements','▤','Объявления'],['chat-class','☏','Чат класса','class'],
        ['calendar','▦','Календарь'],['authors','✦','Авторы проекта'],['profile','◎','Профиль'],['settings','⚙','Настройки']
      ],
      parent: [
        ['dashboard','⌂','Обзор'],['parent-control','◉','Оценки ребёнка'],['student-homework','✓','Домашние задания'],
        ['schedule','▦','Расписание'],['announcements','▤','Объявления'],['chat-teacher','✉','Чат с учителем','teacher'],
        ['chat-parent','☏','Чат родителей','parent'],['calendar','▦','Календарь'],
        ['authors','✦','Авторы проекта'],['profile','◎','Профиль'],['settings','⚙','Настройки']
      ],
      admin: [
        ['dashboard','⌂','Обзор'],['teacher-students','▦','Ученики и оценки'],['teacher-analytics','▤','Аналитика'],
        ['gradelog','↻','История оценок'],['student-homework','✓','Домашние задания'],['schedule','▦','Расписание'],
        ['announcements','▤','Объявления'],['chat-staff','✉','Чат персонала','staff'],['attendance','◷','Посещаемость'],
        ['calendar','▦','Календарь'],['classes','▧','Классы'],['library','▤','Библиотека'],
        ['authors','✦','Авторы проекта'],['profile','◎','Профиль'],['settings','⚙','Настройки']
      ],
      director: [
        ['dashboard','⌂','Обзор'],['teacher-analytics','▤','Отчёты успеваемости'],['teacher-students','▦','Список учеников'],
        ['gradelog','↻','История оценок'],['schedule','▦','Расписание'],['student-homework','✓','Домашние задания'],
        ['announcements','▤','Объявления'],['chat-staff','✉','Чат персонала','staff'],['attendance','◷','Посещаемость'],
        ['calendar','▦','Календарь'],['classes','▧','Классы'],['library','▤','Библиотека'],
        ['authors','✦','Авторы проекта'],['profile','◎','Профиль'],['settings','⚙','Настройки']
      ]
    };
    const VIEW_TITLES = {
      dashboard:'Обзор', 'teacher-students':'Журнал и ученики', 'teacher-analytics':'Аналитика и отчёты',
      schedule:'Расписание', gradelog:'История оценок', announcements:'Объявления школы',
      'student-homework':'Домашние задания', 'student-diary':'Электронный дневник',
      'parent-control':'Оценки ребёнка', authors:'Авторы проекта', 'common-chat':'Школьный чат', attendance:'Посещаемость', calendar:'Календарь событий', classes:'Управление классами', library:'Учебная библиотека', notifications:'Центр уведомлений', profile:'Мой профиль', settings:'Настройки'
    };
    const ROLE_VIEW_TITLES = {
      classTeacher: { 'teacher-students':'Журнал и ученики', 'teacher-analytics':'Аналитика' },
      subjectTeacher: { 'teacher-students':'Журнал по предмету', 'teacher-analytics':'Аналитика по предмету' },
      admin: { 'teacher-students':'Ученики и оценки', 'teacher-analytics':'Аналитика и отчёты' },
      director: { 'teacher-students':'Список учеников', 'teacher-analytics':'Отчёты успеваемости' }
    };
    const CHAT_TITLES = { teacher:'Чат с учителем', class:'Общий чат класса', parent:'Чат родителей', staff:'Чат персонала' };

    const data = loadData();
    const state = { ...data, currentRole:null, currentSubject:'Математика', currentView:'dashboard', currentChatType:'class', selectedStudentId:1 };
    state.settings.profileNamesByRole = state.settings.profileNamesByRole && typeof state.settings.profileNamesByRole === 'object' && !Array.isArray(state.settings.profileNamesByRole)
      ? state.settings.profileNamesByRole
      : {};
    function roleDisplayName(role=state.currentRole) {
      return state.settings.profileNamesByRole[role] || ROLE_NAMES[role] || 'Пользователь портала';
    }
    function roleGreeting(role) {
      const customName = state.settings.profileNamesByRole[role];
      return customName ? `Здравствуйте, ${customName}!` : (ROLE_GREETINGS[role] || 'Здравствуйте!');
    }

    // One-time migration from the former default Orange palette to the new Sky default.
    const ACCENT_DEFAULT_MIGRATION_KEY = 'eropAccentDefaultMigration.v1';
    try {
      if (localStorage.getItem(ACCENT_DEFAULT_MIGRATION_KEY) !== 'done') {
        if (state.settings.accent === 'orange') state.settings.accent = 'sky';
        localStorage.setItem(ACCENT_DEFAULT_MIGRATION_KEY, 'done');
        persist();
      }
    } catch (error) {
      // Keep the interface usable if browser storage is disabled.
    }
    state.timetable ||= clone(TIMETABLE);
    state.students.forEach(student => { student.className ||= state.classes[0] || '9А'; });

    let toastTimer;
    function showToast(message, type='info') {
      const toast = $('#toast');
      toast.textContent = message;
      toast.style.background = type === 'error' ? 'var(--danger)' : type === 'success' ? '#286446' : '#472719';
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
    }

    // Инициализация справочников и сохранённой темы
    function fillSubjects() {
      const homeworkSelect = $('#homeworkSubject');
      const materialSelect = $('#materialSubject');
      const lessonSubjectSelect = $('#lessonSubject');
      [homeworkSelect, materialSelect, lessonSubjectSelect].forEach(select => {
        select.innerHTML = SUBJECTS.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
      });
    }
    const ACCENT_THEME_NAMES = { sky:'Небесная', red:'Красная', mono:'Монохромная', blue:'Синяя', purple:'Фиолетовая', orange:'Оранжевая' };
    function applyTheme() {
      const mode = state.settings.theme === 'dark' ? 'dark' : 'light';
      const accent = Object.prototype.hasOwnProperty.call(ACCENT_THEME_NAMES, state.settings.accent) ? state.settings.accent : 'sky';
      state.settings.theme = mode;
      state.settings.accent = accent;
      document.documentElement.dataset.theme = mode;
      document.documentElement.dataset.accent = accent;
      const fontScale = state.settings.fontScale === 'large' ? 'large' : 'normal';
      const density = state.settings.density === 'compact' ? 'compact' : 'comfortable';
      const reduceMotion = state.settings.reduceMotion === true;
      state.settings.fontScale = fontScale;
      state.settings.density = density;
      state.settings.reduceMotion = reduceMotion;
      document.documentElement.dataset.fontScale = fontScale;
      document.documentElement.dataset.density = density;
      document.documentElement.dataset.motion = reduceMotion ? 'reduced' : 'full';
      const fontScaleSelect = $('#fontScaleSelect');
      const densitySelect = $('#densitySelect');
      const reduceMotionToggle = $('#reduceMotionToggle');
      if (fontScaleSelect) fontScaleSelect.value = fontScale;
      if (densitySelect) densitySelect.value = density;
      if (reduceMotionToggle) reduceMotionToggle.checked = reduceMotion;
      const icon = mode === 'dark' ? '☀' : '☾';
      const themeAction = mode === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';
      $('#themeBtn').textContent = icon;
      $('#themeBtn').setAttribute('aria-label', themeAction);
      $('#themeBtn').title = themeAction;
      const authThemeBtn = $('#authThemeBtn');
      if (authThemeBtn) {
        authThemeBtn.textContent = icon;
        authThemeBtn.setAttribute('aria-label', themeAction);
        authThemeBtn.title = themeAction;
      }
      $('#settingsThemeBtn').textContent = mode === 'dark' ? 'Включить светлую' : 'Включить тёмную';
      const label = $('#accentCurrentLabel');
      if (label) label.textContent = ACCENT_THEME_NAMES[accent];
      const picker = $('#accentThemePicker');
      if (picker) picker.querySelectorAll('[data-accent-choice]').forEach(button => {
        const selected = button.dataset.accentChoice === accent;
        button.setAttribute('aria-pressed', String(selected));
        button.classList.toggle('selected', selected);
      });
      const browserColor = document.querySelector('meta[name="theme-color"]');
      if (browserColor) browserColor.setAttribute('content', mode === 'dark' ? '#000000' : '#eaf4ff');
    }
    function setAccentTheme(accent) {
      if (!Object.prototype.hasOwnProperty.call(ACCENT_THEME_NAMES, accent)) return;
      if (state.settings.accent === accent) return;
      state.settings.accent = accent;
      applyTheme();
      persist();
      showToast('Цветовая система изменена: ' + ACCENT_THEME_NAMES[accent], 'success');
    }
    function setDisplayPreference(key, value) {
      const allowedValues = {
        fontScale: ['normal', 'large'],
        density: ['comfortable', 'compact'],
        reduceMotion: [true, false]
      };
      if (!Object.prototype.hasOwnProperty.call(allowedValues, key)) return;
      if (!allowedValues[key].includes(value)) return;
      if (state.settings[key] === value) return;
      state.settings[key] = value;
      applyTheme();
      persist();
      const labels = {
        fontScale: value === 'large' ? 'Крупный текст' : 'Обычный текст',
        density: value === 'compact' ? 'Компактный интерфейс' : 'Комфортный интерфейс',
        reduceMotion: value ? 'Анимации уменьшены' : 'Анимации включены'
      };
      showToast(labels[key], 'success');
    }

    function toggleTheme() {
      state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
      applyTheme(); persist();
    }

    // Демонстрационный вход: выбор роли сразу открывает соответствующий кабинет.
    function enterSystem(role) {
      if (!Object.prototype.hasOwnProperty.call(MENU, role)) return;
      // Clear any stale mobile drawer lock and scroll position before role entry.
      closeSidebar(true);
      $('#sidebar').scrollTop = 0;
      $('#sidebarMenu').scrollTop = 0;
      state.currentRole = role;
      state.currentSubject = 'Математика';
      state.currentChatType = DEFAULT_CHAT_BY_ROLE[role] || 'class';
      state.selectedStudentId = state.students[0]?.id ?? null;
      $('#authScreen').classList.add('hidden');
      $('#app').classList.remove('hidden');
      document.activeElement?.blur();
      window.scrollTo({top:0, left:0, behavior:'instant'});
      requestAnimationFrame(() => window.scrollTo({top:0, left:0, behavior:'instant'}));
      $('#sidebarUser').textContent = roleDisplayName(role);
      $('#sidebarSubject').textContent = role === 'subjectTeacher' ? `Предмет: ${state.currentSubject}` : '';
      $('#dateLabel').textContent = new Date().toLocaleDateString('ru-RU', {weekday:'long',day:'numeric',month:'long'});
      buildSidebar();
      switchView('dashboard', false);
      showToast(`Добро пожаловать! Кабинет: ${ROLE_NAMES[role]}`, 'success');
    }
    $('#roleGrid').addEventListener('click', event => {
      const button = event.target.closest('[data-role]');
      if (button) enterSystem(button.dataset.role);
    });
    const codesInfoDialog = $('#codesInfoDialog');
    $('#codesHelpBtn').addEventListener('click', () => codesInfoDialog.showModal());
    $('#closeCodesInfo').addEventListener('click', () => codesInfoDialog.close());
    $('#closeCodesInfoOk').addEventListener('click', () => codesInfoDialog.close());
    codesInfoDialog.addEventListener('click', event => {
      if (event.target === codesInfoDialog) codesInfoDialog.close();
    });
    // Навигация
    const SIDEBAR_GROUPS = [
      { id:'main', label:'Главное' },
      { id:'learning', label:'Учебный процесс' },
      { id:'communication', label:'Общение' },
      { id:'system', label:'Система' }
    ];
    const SIDEBAR_SYSTEM_VIEWS = new Set(['authors','profile','settings']);
    function sidebarGroupFor(view) {
      if (view === 'dashboard') return 'main';
      if (view.startsWith('chat-') || view === 'announcements') return 'communication';
      if (SIDEBAR_SYSTEM_VIEWS.has(view)) return 'system';
      return 'learning';
    }
    function buildSidebar() {
      const menu = MENU[state.currentRole] || [];
      const markup = SIDEBAR_GROUPS.map(group => {
        const entries = menu.filter(([view]) => sidebarGroupFor(view) === group.id);
        if (!entries.length) return '';
        const links = entries.map(([view, icon, label, chatType]) => {
          const target = view.startsWith('chat-') ? 'common-chat' : view;
          return `<li class="sidebar-menu-item" data-sidebar-item data-sidebar-group="${group.id}">
            <button type="button" class="nav-link" data-view="${target}" data-menu-id="${view}" ${chatType ? `data-chat="${chatType}"` : ''}>
              <span class="nav-icon" aria-hidden="true">${icon}</span><span class="nav-label">${label}</span>
            </button>
          </li>`;
        }).join('');
        return `<li class="sidebar-group-label" data-sidebar-group-label="${group.id}" aria-hidden="true">${group.label}</li>${links}`;
      }).join('');
      $('#sidebarMenu').innerHTML = markup;
      $('#sidebar').scrollTop = 0;
      $('#sidebarMenu').scrollTop = 0;
      $('#sidebarRoleBadge').textContent = ROLE_NAMES[state.currentRole] || 'Кабинет';
      markActiveMenu('dashboard');
    }
    function getSidebarMenuButton(event) {
      const selector = '#sidebarMenu [data-view]';
      const path = event?.composedPath?.();
      if (Array.isArray(path)) {
        for (const node of path) {
          if (node?.matches?.(selector)) return node;
        }
      }
      const target = event?.target?.nodeType === 1 ? event.target : event?.target?.parentElement;
      return target?.closest?.(selector) || null;
    }
    function onMenuClick(event) {
      const button = getSidebarMenuButton(event);
      if (!button || button.disabled) return;
      event.preventDefault?.();
      event.stopPropagation?.();

      const previousView = state.currentView;
      const previousChatType = state.currentChatType;
      if (button.dataset.chat) state.currentChatType = button.dataset.chat;

      try {
        const destination = switchView(button.dataset.view);
        markActiveMenu(destination === button.dataset.view ? button.dataset.menuId : 'dashboard');
      } finally {
        // Always release the drawer, even if a section renderer throws.
        closeSidebar(state.currentView !== previousView || state.currentChatType !== previousChatType);
      }
    }
    $('#sidebarMenu').addEventListener('click', onMenuClick, true);
    function markActiveMenu(id) {
      $$('.nav-link').forEach(button => {
        const active = button.dataset.menuId === id || (id === 'dashboard' && button.dataset.view === 'dashboard');
        button.classList.toggle('active', active);
        if (active) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
      });
    }
    function canAccessView(role, view) {
      if (!role) return view === 'dashboard';
      if (view === 'notifications') return true;
      return (MENU[role] || []).some(([menuView, icon, label, chatType]) => {
        if (menuView.startsWith('chat-')) return view === 'common-chat' && chatType === state.currentChatType;
        return menuView === view;
      });
    }
    function switchView(view, updateMenu=true) {
      const requestedView = view;
      if (!canAccessView(state.currentRole, view)) {
        view = 'dashboard';
        state.currentChatType = DEFAULT_CHAT_BY_ROLE[state.currentRole] || 'class';
        if (requestedView !== 'dashboard') showToast('Этот раздел недоступен для выбранной роли', 'error');
      }
      const previousView = state.currentView;
      state.currentView = view;
      $$('.view-panel').forEach(panel => panel.classList.toggle('active', panel.id === `view-${view}`));
      if (previousView !== view && !document.body.classList.contains('drawer-open')) window.scrollTo({top:0, left:0, behavior:'smooth'});
      const roleTitle = (ROLE_VIEW_TITLES[state.currentRole] || {})[view];
      $('#viewTitle').textContent = view === 'common-chat'
        ? (CHAT_TITLES[state.currentChatType] || 'Школьный чат')
        : (roleTitle || VIEW_TITLES[view] || 'Школьный портал');
      renderCurrentView();
      if (updateMenu) {
        const link = $$('.nav-link').find(button => button.dataset.view === view && (!button.dataset.chat || button.dataset.chat === state.currentChatType));
        if (link) markActiveMenu(link.dataset.menuId);
      }
      return view;
    }
    let drawerScrollY = 0;

    // Either half of the DOM state counts as open so stale flags can be repaired.
    function isSidebarOpen() {
      return $('#sidebar').classList.contains('open') || document.body.classList.contains('drawer-open');
    }

    function openSidebar() {
      const sidebar = $('#sidebar');
      const body = document.body;
      const wasOpen = sidebar.classList.contains('open');

      // Capture the page position once; repeated opens must not overwrite it.
      if (!body.classList.contains('drawer-open')) {
        drawerScrollY = window.scrollY || document.documentElement.scrollTop || 0;
      }
      body.style.top = '-' + drawerScrollY + 'px';
      body.classList.add('drawer-open');
      sidebar.classList.add('open');
      sidebar.setAttribute('aria-hidden', 'false');
      $('#scrim').classList.add('show');
      $('#menuBtn').setAttribute('aria-expanded', 'true');
      $('#menuBtn').setAttribute('aria-label', 'Закрыть боковую панель');

      // A queued focus frame must not focus the drawer after a fast close.
      if (!wasOpen) {
        requestAnimationFrame(() => {
          if (!sidebar.classList.contains('open') || !body.classList.contains('drawer-open')) return;
          $('#sidebarMenu .nav-link.active')?.focus({ preventScroll:true });
        });
      }
    }

    // Release the page lock synchronously; CSS is responsible only for the slide.
    function closeSidebar(resetToTop=false) {
      const sidebar = $('#sidebar');
      const body = document.body;
      const wasOpen = sidebar.classList.contains('open') || body.classList.contains('drawer-open');
      const wasLocked = body.classList.contains('drawer-open');

      sidebar.classList.remove('open');
      sidebar.setAttribute('aria-hidden', 'true');
      $('#scrim').classList.remove('show');
      $('#menuBtn').setAttribute('aria-expanded', 'false');
      $('#menuBtn').setAttribute('aria-label', 'Открыть боковую панель');
      body.classList.remove('drawer-open');
      body.style.top = '';

      if (wasLocked || resetToTop) {
        window.scrollTo({
          top: resetToTop ? 0 : drawerScrollY,
          left: 0,
          behavior: 'instant'
        });
      }
      if (wasOpen) $('#menuBtn').focus({ preventScroll:true });
      return wasOpen;
    }

    // One direct handler owns the hamburger. Stop bubbling so document-level
    // click delegates cannot reinterpret the same tap as an outside interaction.
    $('#menuBtn').addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      if (isSidebarOpen()) closeSidebar();
      else openSidebar();
    });
    $('#scrim').addEventListener('click', () => closeSidebar());

    // One synchronous action returns the visitor to role selection.
    let roleSwitchPending = false;
    function switchToRolePicker() {
      if (roleSwitchPending) return;
      roleSwitchPending = true;
      const button = $('#logoutBtn');
      button.disabled = true;

      try {
        closeSidebar(true);
        state.currentRole = null;
        state.currentView = 'dashboard';
        state.currentChatType = 'class';
        $('#sidebarRoleBadge').textContent = 'Кабинет';
        $('#sidebarUser').textContent = 'Пользователь';
        $('#sidebarSubject').textContent = '';

        $('#app').classList.add('hidden');
        $('#authScreen').classList.remove('hidden');
        window.scrollTo({top:0, left:0, behavior:'instant'});
        requestAnimationFrame(() => $('#roleGrid [data-role]')?.focus({preventScroll:true}));
      } finally {
        button.disabled = false;
        button.removeAttribute('aria-busy');
        roleSwitchPending = false;
      }
    }

    // Direct listener on the actual control; no Promise or transition event is involved.
    $('#logoutBtn').addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      switchToRolePicker();
    });

    // Переходы с кнопок быстрого доступа
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-go]');
      if (!button) return;
      if (button.dataset.quickChat) state.currentChatType = button.dataset.quickChat;
      switchView(button.dataset.go);
      const matching = $$$('.nav-link').find(link => link.dataset.view === button.dataset.go && (!link.dataset.chat || link.dataset.chat === state.currentChatType));
      if (matching) markActiveMenu(matching.dataset.menuId);
    });

    // Расчёты и выбор профиля
    function getStudent(id=state.selectedStudentId) { return state.students.find(student => Number(student?.id) === Number(id)) || state.students[0] || null; }
    function average(grades) { return grades.length ? grades.reduce((sum, grade) => sum + Number(grade.v), 0) / grades.length : 0; }
    function averageText(grades) { return grades.length ? average(grades).toFixed(2) : '—'; }
    function gradeClass(value) { return `grade-${Math.max(2, Math.min(5, Math.round(Number(value) || 2)))}`; }
    function renderStudentSelect(selectId) {
      const select = $(selectId);
      if (!select) return;
      const previous = String(state.selectedStudentId);
      select.innerHTML = state.students.map(student => `<option value="${student.id}">${escapeHtml(student.name)}</option>`).join('');
      if (state.students.some(student => String(student.id) === previous)) select.value = previous;
      else if (state.students.length) { state.selectedStudentId = state.students[0].id; select.value = String(state.selectedStudentId); }
      else select.innerHTML = '<option value="">Нет учеников</option>';
    }
    function updateStudentSelection(event) { state.selectedStudentId = Number(event.target.value); renderCurrentView(); }
    $('#diaryStudentSelect').addEventListener('change', updateStudentSelection);
    $('#parentStudentSelect').addEventListener('change', updateStudentSelection);

    // Рендеринг разделов
    function renderCurrentView() {
      renderDashboard(); renderJournal(); renderAnalytics(); renderSchedule(); renderGradeLog();
      renderAnnouncements(); renderHomework(); renderDiary(); renderParentControl(); renderChat(); renderBell();
      renderAttendance(); renderCalendar(); renderClasses(); renderLibrary(); renderNotifications(); renderProfile(); renderSettings(); renderTimetableEditor();
    }
    function renderDashboard() {
      const hasActiveRole = Boolean(state.currentRole);
      const role = state.currentRole || 'student';
      const student = getStudent();
      const today = new Date().toLocaleDateString('ru-RU', {weekday:'long'});
      $('#dashboardGreeting').textContent = hasActiveRole ? roleGreeting(role) : 'Рады видеть вас!';
      $('#dashboardSubtitle').textContent = !hasActiveRole
        ? 'Демонстрационные данные портала собраны на одной странице.'
        : role === 'student' ? 'Посмотрите оценки, задания и расписание на ближайшие дни.'
        : role === 'parent' ? 'Следите за школьными новостями и успехами ребёнка.'
        : 'Здесь собраны основные инструменты для вашей работы.';
      let statCards;
      if (!hasActiveRole) {
        statCards = [
          ['Учеников', state.students.length, '🎓', 'В демонстрационном журнале'],
          ['Заданий', state.homework.filter(item => !item.done).length, '✓', 'Осталось выполнить'],
          ['Объявлений', state.announcements.length, '▤', 'В школьной ленте'],
          ['Событий', state.events.filter(item => item.date >= todayISO()).length, '▦', 'В календаре']
        ];
      } else if (role === 'student' || role === 'parent') {
        statCards = [
          ['Средний балл', student ? averageText(student.grades) : '—', '✦', 'По всем выставленным отметкам'],
          ['Оценок', student ? student.grades.length : 0, '▦', 'В электронном дневнике'],
          ['Заданий', state.homework.filter(item => !item.done).length, '✓', 'Осталось выполнить'],
          ['Объявлений', state.announcements.length, '▤', 'В школьной ленте']
        ];
      } else {
        const all = state.students.flatMap(s => s.grades.filter(grade => role !== 'subjectTeacher' || grade.subject === state.currentSubject));
        const totalGrades = all.length;
        statCards = [
          ['Учеников', state.students.length, '🎓', 'В локальном журнале'],
          ['Средний балл', averageText(all), '✦', role === 'subjectTeacher' ? `По предмету ${state.currentSubject}` : 'По всем отметкам'],
          ['Оценок', totalGrades, '▦', role === 'subjectTeacher' ? 'По вашему предмету' : 'В журнале успеваемости'],
          ['Заданий', state.homework.length, '✓', 'Опубликовано всего']
        ];
      }
      $('#dashboardStats').innerHTML = statCards.map(([label,value,icon,hint]) => `<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><strong class="stat-value">${value}</strong><div class="stat-hint">${hint}</div></div>`).join('');
      const allowed = (MENU[role] || MENU.student).filter(item => item[0] !== 'dashboard' && item[0] !== 'settings').slice(0,4);
      $('#quickActions').innerHTML = allowed.map(([view,icon,label,chat]) => `<button type="button" class="quick-action" data-go="${view.startsWith('chat-')?'common-chat':view}" ${chat?`data-quick-chat="${chat}"`:''}><span>${icon}</span><span>${label}</span></button>`).join('');
      $('#quickActions').onclick = event => {
        const button = event.target.closest('[data-quick-chat]');
        if (button) state.currentChatType = button.dataset.quickChat;
      };
      const announcementHighlights = state.announcements.slice(-2).reverse().map(item => ({
        kind:'Объявление', title:item.name, detail:item.text,
        meta:'Школьная лента', view:'announcements', search:item.name+' '+item.text
      }));
      const homeworkHighlights = state.homework.filter(item => !item.done)
        .slice().sort((a,b) => a.due.localeCompare(b.due)).slice(0,2).map(item => ({
          kind:'Задание', title:item.subject, detail:item.text,
          meta:homeworkDeadlineLabel(item.due), view:'student-homework', search:item.subject+' '+item.text
        }));
      const eventHighlights = canAccessView(role, 'calendar') ? state.events.filter(item => item.date >= todayISO())
        .slice().sort((a,b) => a.date.localeCompare(b.date)).slice(0,2).map(item => ({
          kind:'Событие', title:item.title, detail:item.description || item.category,
          meta:formatDate(item.date), view:'calendar', search:item.title+' '+item.category+' '+(item.description || '')
        })) : [];
      // До четырёх карточек: раундовая выборка сохраняет баланс объявлений, заданий и событий.
      const highlights = [];
      const highlightGroups = [announcementHighlights, homeworkHighlights, eventHighlights];
      for (let round = 0; round < 2 && highlights.length < 4; round += 1) {
        for (const group of highlightGroups) {
          if (group[round] && highlights.length < 4) highlights.push(group[round]);
        }
      }
      $('#dashboardHighlights').innerHTML = highlights.length
        ? highlights.map(item => `<button type="button" class="dashboard-highlight" data-go="${item.view}">
            <span class="dashboard-highlight-kind">${escapeHtml(item.kind)}</span>
            <span class="dashboard-highlight-copy"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml((item.detail || '').slice(0,105))}${(item.detail || '').length>105?'…':''} · ${escapeHtml(item.meta)}</small></span>
            <span class="dashboard-highlight-arrow" aria-hidden="true">↗</span>
          </button>`).join('')
        : '<div class="dashboard-highlights-empty">Пока всё спокойно. Новые объявления, задания и события появятся здесь.</div>';
    }

    function canEditGrades() { return ['classTeacher','subjectTeacher','admin'].includes(state.currentRole); }
    function canExportJournal() { return ['classTeacher','subjectTeacher','admin','director'].includes(state.currentRole); }
    function canExportPortalBackup() { return ['admin','director'].includes(state.currentRole); }
    function canImportPortalBackup() { return state.currentRole === 'admin'; }
    function canEditTimetable() { return ['classTeacher','subjectTeacher','admin','director'].includes(state.currentRole); }
    function canManageAttendance() { return ['admin','director'].includes(state.currentRole); }
    function canManageCalendar() { return ['admin','director'].includes(state.currentRole); }
    function canManageClasses() { return ['admin','director'].includes(state.currentRole); }
    function canManageLibrary() { return ['admin','director'].includes(state.currentRole); }
    function renderJournal() {
      const tbody = $('#teacherTableBody');
      if (!tbody) return;
      const editable = canEditGrades();
      const classTeacher = state.currentRole === 'classTeacher';
      const canAddStudents = ['classTeacher','admin'].includes(state.currentRole);
      const journalCopy = {
        classTeacher: { pageTitle:'Журнал и ученики', pageDescription:'Ведите журнал и отслеживайте выставленные отметки.', title:'Классный журнал', description:'Выставляйте оценки и проверяйте отметки в журнале.' },
        subjectTeacher: { pageTitle:'Журнал по предмету', pageDescription:`Оценки учеников только по предмету «${state.currentSubject}».`, title:`Журнал по предмету: ${state.currentSubject}`, description:'Выставляйте отметки только по своему предмету.' },
        admin: { pageTitle:'Ученики и оценки', pageDescription:'Управляйте списком учеников и данными электронного журнала.', title:'Журнал учеников', description:'Администрирование списка учеников и выставленных отметок.' },
        director: { pageTitle:'Список учеников', pageDescription:'Просмотр состава учеников и текущей успеваемости без редактирования.', title:'Список учеников', description:'Режим просмотра: изменения оценок и состава учеников недоступны.' }
      };
      const copy = journalCopy[state.currentRole] || journalCopy.director;
      $('#journalPageTitle').textContent = copy.pageTitle;
      $('#journalPageDescription').textContent = copy.pageDescription;
      $('#addStudentCard').classList.toggle('hidden', !canAddStudents);
      $('#exportCsvBtn').classList.toggle('hidden', !canExportJournal());
      $('#journalTitle').textContent = copy.title;
      $('#journalCardDescription').textContent = copy.description;
      $('#journalActionsHeading').textContent = editable ? 'Действия' : 'Просмотр';
      $('#journalDeleteHint').classList.toggle('hidden', !editable);
      const classFilter = $('#journalClassFilter');
      const previousClass = classFilter.value || 'all';
      classFilter.innerHTML = '<option value="all">Все классы</option>' + state.classes.map(name => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');
      classFilter.value = state.classes.includes(previousClass) ? previousClass : 'all';
      const visibleStudents = state.students.filter(student => classFilter.value === 'all' || (student.className || state.classes[0]) === classFilter.value);
      $('#journalCountLabel').textContent = `${visibleStudents.length} ${visibleStudents.length === 1 ? 'ученик' : 'учеников'}`;
      $('#journalEmpty').classList.toggle('hidden', visibleStudents.length > 0);
      tbody.innerHTML = visibleStudents.map(student => {
        const grades = student.grades.map((grade,index) => ({...grade,index})).filter(grade => state.currentRole !== 'subjectTeacher' || grade.subject === state.currentSubject);
        const gradesHtml = grades.length ? grades.map(grade => editable
          ? `<span class="grade-entry"><span class="grade-chip ${gradeClass(grade.v)}" title="${escapeHtml(grade.subject)} · ${formatDate(grade.date)}">${grade.v}</span><button type="button" class="grade-delete-btn" data-action="remove-grade" data-student="${student.id}" data-index="${grade.index}" aria-label="Удалить оценку ${grade.v} по предмету ${escapeHtml(grade.subject)}" title="Удалить эту оценку">×</button></span>`
          : `<span class="grade-chip ${gradeClass(grade.v)}" title="${escapeHtml(grade.subject)} · ${formatDate(grade.date)}">${grade.v}</span>`).join('') : '<span class="muted">Нет оценок</span>';
        const canChooseSubject = state.currentRole !== 'subjectTeacher';
        const controls = editable ? `<div class="inline-controls"><select class="small-select" id="grade-sel-${student.id}" aria-label="Выбрать оценку"><option>5</option><option>4</option><option>3</option><option>2</option></select>${canChooseSubject ? `<select class="small-select" id="subject-sel-${student.id}" aria-label="Выбрать предмет">${SUBJECTS.map(subject=>`<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join('')}</select>`:''}<button type="button" class="small-btn" data-action="add-grade" data-student="${student.id}">＋ Оценка</button></div>` : '<span class="muted">Только просмотр</span>';
        const meta = `${grades.length} отметок · средний ${averageText(grades)}`;
        return `<tr><td><span class="student-name">${escapeHtml(student.name)}</span><span class="student-meta">${meta}</span></td><td><div class="grade-list">${gradesHtml}</div></td><td>${controls}</td></tr>`;
      }).join('');
    }
    $('#journalClassFilter').addEventListener('change', renderJournal);
    $('#teacherTableBody').addEventListener('click', event => {
      const button = event.target.closest('[data-action]');
      if (!button) return;
      const studentId = Number(button.dataset.student);
      if (button.dataset.action === 'add-grade') addGrade(studentId);
      if (button.dataset.action === 'remove-grade') removeGrade(studentId, Number(button.dataset.index));
    });
    function addGrade(studentId) {
      if (!canEditGrades()) return;
      const student = getStudent(studentId);
      const gradeSelect = $(`#grade-sel-${studentId}`);
      if (!student || !gradeSelect) return;
      const value = Number(gradeSelect.value);
      const subjectSelect = $(`#subject-sel-${studentId}`);
      const subject = state.currentRole === 'subjectTeacher' ? state.currentSubject : subjectSelect?.value;
      if (!subject || !SUBJECTS.includes(subject)) { showToast('Выберите учебный предмет', 'error'); return; }
      student.grades.push({v:value,subject,date:todayISO()});
      logGrade('add', student, subject, value);
      persist(); renderCurrentView(); showToast(`Оценка ${value} добавлена · ${student.name}`, 'success');
    }
    function removeGrade(studentId, index) {
      if (!canEditGrades() || !Number.isInteger(index) || index < 0) return;
      const student = getStudent(studentId);
      if (!student || !Array.isArray(student.grades) || !student.grades[index]) return;
      const grade = student.grades[index];
      if (state.currentRole === 'subjectTeacher' && grade.subject !== state.currentSubject) {
        showToast('Можно удалять только отметки своего предмета', 'error');
        return;
      }
      const when = grade.date ? ` · ${formatDate(grade.date)}` : '';
      if (!confirm(`Удалить оценку ${grade.v} по предмету «${grade.subject}» у ученика ${student.name}${when}?

Это действие будет записано в историю изменений.`)) return;
      student.grades.splice(index,1);
      logGrade('remove', student, grade.subject, grade.v);
      persist(); renderCurrentView(); showToast(`Оценка ${grade.v} удалена`, 'success');
    }
    function logGrade(action, student, subject, value) {
      state.gradeLog.unshift({time:nowStamp(),actor:state.currentRole,action,studentName:student.name,subject,value});
    }

    function renderAnalytics() {
      const scopedGrades = student => student.grades.filter(grade => state.currentRole !== 'subjectTeacher' || grade.subject === state.currentSubject);
      const allGrades = state.students.flatMap(scopedGrades);
      const avg = averageText(allGrades);
      const above = state.students.filter(student => scopedGrades(student).length && average(scopedGrades(student)) >= 4).length;
      const copy = state.currentRole === 'subjectTeacher'
        ? { title:'Аналитика по предмету', description:`Показатели рассчитаны только по предмету «${state.currentSubject}».`, studentsTitle:`Успеваемость по предмету «${state.currentSubject}»`, studentsDescription:'Средний балл каждого ученика по вашему предмету.', subjectsTitle:'Показатели по предмету', subjectsDescription:'Средний балл по доступным отметкам вашего предмета.' }
        : state.currentRole === 'director'
          ? { title:'Отчёты успеваемости', description:'Общешкольные показатели для просмотра и анализа.', studentsTitle:'Успеваемость по ученикам', studentsDescription:'Сводная картина успеваемости по ученикам школы.', subjectsTitle:'Средний балл по предметам', subjectsDescription:'Сравнение средних показателей по учебным предметам.' }
          : state.currentRole === 'classTeacher'
            ? { title:'Аналитика', description:'Показатели успеваемости и выставленных отметок.', studentsTitle:'Успеваемость по ученикам', studentsDescription:'Средний балл и отметки в демонстрационном журнале.', subjectsTitle:'Средний балл по предметам', subjectsDescription:'Показатели рассчитываются по доступным отметкам.' }
            : { title:'Аналитика и отчёты', description:'Сводные показатели рассчитываются на основе оценок в журнале.', studentsTitle:'Успеваемость по ученикам', studentsDescription:'Средний балл и визуальное сравнение без сложных графиков.', subjectsTitle:'Средний балл по предметам', subjectsDescription:'Агрегированные данные по всем ученикам.' };
      $('#analyticsPageTitle').textContent = copy.title;
      $('#analyticsPageDescription').textContent = copy.description;
      $('#analyticsStudentsTitle').textContent = copy.studentsTitle;
      $('#analyticsStudentsDescription').textContent = copy.studentsDescription;
      $('#analyticsSubjectsTitle').textContent = copy.subjectsTitle;
      $('#analyticsSubjectsDescription').textContent = copy.subjectsDescription;
      $('#analyticsStats').innerHTML = [
        ['Ученики',state.students.length,'🎓'],['Средний балл',avg,'✦'],['Всего отметок',allGrades.length,'▦'],['Средний балл 4+',above,'↗']
      ].map(([label,value,icon])=>`<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><strong class="stat-value">${value}</strong></div>`).join('');
      $('#analyticsReportList').innerHTML = state.students.length ? state.students.map(student => {
        const visibleGrades = scopedGrades(student);
        const value = average(visibleGrades);
        const percentage = value ? Math.round((value/5)*100) : 0;
        return `<div class="report-row"><strong>${escapeHtml(student.name)}</strong><div class="progress-track"><div class="progress-fill" style="width:${percentage}%"></div></div><span class="report-value">${averageText(visibleGrades)}</span></div>`;
      }).join('') : '<div class="empty-state">Нет учеников для анализа.</div>';
      const subjectGrades = {};
      state.students.forEach(student => scopedGrades(student).forEach(grade => (subjectGrades[grade.subject] ||= []).push(grade.v)));
      $('#subjectAveragesList').innerHTML = Object.keys(subjectGrades).length ? Object.entries(subjectGrades).map(([subject,grades]) => `<span class="subject-pill">${escapeHtml(subject)} · ${averageText(grades)}</span>`).join('') : '<span class="muted">Нет оценок.</span>';
    }

    function renderSchedule() {
      const today = new Date();
      const weekday = today.getDay();
      const todayIndex = weekday >= 1 && weekday <= 5 ? weekday - 1 : -1;
      const nowMinutes = today.getHours()*60 + today.getMinutes();
      $('#scheduleContent').innerHTML = state.timetable.map((day,index) => {
        const isToday = index === todayIndex;
        const lessons = day.lessons.map((lesson,lessonIndex) => {
          const [hour,minute] = lesson.t.split(':').map(Number);
          const start = hour*60+minute;
          const next = day.lessons[lessonIndex+1];
          const end = next ? Number(next.t.slice(0,2))*60+Number(next.t.slice(3,5)) : start+45;
          const current = isToday && nowMinutes >= start && nowMinutes < end;
          return `<div class="lesson-row ${current?'current':''}"><span class="lesson-time">${lesson.t}</span><span class="lesson-subject">${escapeHtml(lesson.s)}${current?' · Сейчас':''}</span><span class="lesson-room">${escapeHtml(lesson.r)}</span></div>`;
        }).join('');
        return `<div class="day-card ${isToday?'today':''}"><div class="day-head"><strong>${day.day}</strong>${isToday?'<span class="today-tag">Сегодня</span>':''}</div>${lessons}</div>`;
      }).join('');
    }

    function renderGradeLog() {
      const filter = $('#logStudentFilter');
      if (!filter) return;
      const current = filter.value || 'all';
      const names = [...new Set(state.students.map(student=>student.name))];
      filter.innerHTML = '<option value="all">Все ученики</option>' + names.map(name=>`<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');
      filter.value = names.includes(current) || current === 'all' ? current : 'all';
      const logs = filter.value === 'all' ? state.gradeLog : state.gradeLog.filter(log=>log.studentName===filter.value);
      $('#gradeLogList').innerHTML = logs.length ? logs.map(log => `<div class="log-entry"><span class="log-icon">${log.action==='add'?'＋':'−'}</span><span><strong>${log.action==='add'?'Выставлена оценка':'Удалена оценка'} ${log.value} · ${escapeHtml(log.studentName)}</strong><small>${escapeHtml(log.subject)} · ${ROLE_NAMES[log.actor] || 'Пользователь'}</small></span><span class="log-time">${escapeHtml(log.time)}</span></div>`).join('') : '<div class="empty-state">Изменений пока нет. История будет пополняться после работы с журналом.</div>';
    }
    $('#logStudentFilter').addEventListener('change', renderGradeLog);

    function canPostAnnouncements() { return ['classTeacher','subjectTeacher','admin','director'].includes(state.currentRole); }
    function renderAnnouncements() {
      $('#announceComposer').classList.toggle('hidden', !canPostAnnouncements());
      $('#announcementsList').innerHTML = state.announcements.length ? state.announcements.slice().reverse().map(item => `<article class="announcement"><div class="announcement-head"><strong>${escapeHtml(item.name)}</strong><span class="announcement-role">${ROLE_NAMES[item.role] || 'Школа'}</span><time class="announcement-date">${escapeHtml(item.date)}</time></div><div class="announcement-text">${escapeHtml(item.text)}</div></article>`).join('') : '<div class="empty-state">Объявлений пока нет.</div>';
    }
    $('#announceForm').addEventListener('submit', event => {
      event.preventDefault();
      if (!canPostAnnouncements()) return;
      const text = $('#announceText').value.trim();
      if (!text) return;
      state.announcements.push({id:Date.now(),role:state.currentRole,name:ROLE_NAMES[state.currentRole],date:nowStamp(),text});
      addNotification('Новое объявление', text.slice(0,130), 'announcements');
      $('#announceText').value = '';
      persist(); renderCurrentView(); showToast('Объявление опубликовано', 'success');
    });

    function canManageHomework() { return ['classTeacher','subjectTeacher','admin','director'].includes(state.currentRole); }
    function homeworkDeadlineLabel(due) {
      if (!due) return 'Без срока';
      const today = new Date(todayISO()+'T12:00:00').getTime();
      const target = new Date(due+'T12:00:00').getTime();
      const days = Math.round((target-today)/86400000);
      if (days < 0) return `Просрочено на ${Math.abs(days)} дн.`;
      if (days === 0) return 'Сдать сегодня';
      if (days === 1) return 'Сдать завтра';
      return `До ${formatDate(due)}`;
    }
    function renderHomework() {
      $('#homeworkComposer').classList.toggle('hidden', !canManageHomework());
      const filter = $('#homeworkFilter').value;
      const list = state.homework.filter(item => filter==='all' || (filter==='done' ? item.done : !item.done)).slice().sort((a,b)=>a.due.localeCompare(b.due));
      const openCount = state.homework.filter(item=>!item.done).length;
      const overdueCount = state.homework.filter(item=>!item.done && item.due && item.due<todayISO()).length;
      $('#homeworkSummary').textContent = `${state.homework.length} всего · ${openCount} не выполнено · ${overdueCount} просрочено`;
      $('#homeworkList').innerHTML = list.length ? list.map(item => `<article class="task-card ${item.done?'completed':''}"><div><span class="task-title">${escapeHtml(item.subject)}</span><div class="task-meta"><span class="task-deadline ${!item.done&&item.due<todayISO()?'overdue':!item.done&&item.due===todayISO()?'due-today':''}">${homeworkDeadlineLabel(item.due)}</span><span>Автор: ${escapeHtml(item.author || 'Учитель')}</span></div><div style="font-size:11px;margin-top:8px">${escapeHtml(item.text)}</div><div style="margin-top:8px"><span class="task-status ${item.done?'done':''}">${item.done?'✓ Выполнено':'Нужно выполнить'}</span></div></div><div class="inline-controls">${state.currentRole==='student'?`<button class="small-btn" data-action="toggle-homework" data-id="${item.id}">${item.done?'Вернуть':'Готово ✓'}</button>`:''}${canManageHomework()?`<button class="small-btn danger" data-action="delete-homework" data-id="${item.id}" title="Удалить задание">Удалить</button>`:''}</div></article>`).join('') : '<div class="empty-state">В этом фильтре заданий нет.</div>';
    }
    $('#homeworkFilter').addEventListener('change', renderHomework);
    $('#homeworkList').addEventListener('click', event => {
      const button = event.target.closest('[data-action]');
      if (!button) return;
      const id = Number(button.dataset.id);
      const item = state.homework.find(task=>task.id===id);
      if (!item) return;
      if (button.dataset.action === 'toggle-homework' && state.currentRole === 'student') {
        item.done = !item.done; persist(); renderCurrentView(); showToast(item.done?'Задание отмечено выполненным':'Задание возвращено в список');
      }
      if (button.dataset.action === 'delete-homework' && canManageHomework() && confirm('Удалить это домашнее задание?')) {
        state.homework = state.homework.filter(task=>task.id!==id); persist(); renderCurrentView(); showToast('Задание удалено');
      }
    });
    $('#homeworkForm').addEventListener('submit', event => {
      event.preventDefault();
      if (!canManageHomework()) return;
      const subject = $('#homeworkSubject').value;
      const due = $('#homeworkDue').value;
      const text = $('#homeworkText').value.trim();
      if (!subject || !due || !text) return;
      if (due < todayISO()) { showToast('Срок сдачи не может быть в прошлом', 'error'); return; }
      state.homework.push({id:Date.now(),subject,text,due,author:ROLE_NAMES[state.currentRole],done:false});
      addNotification('Новое домашнее задание', `${subject}: ${text.slice(0,110)}`, 'student-homework');
      $('#homeworkText').value = ''; $('#homeworkDue').value = '';
      persist(); renderCurrentView(); showToast('Домашнее задание опубликовано', 'success');
    });

    function renderDiary() {
      renderStudentSelect('#diaryStudentSelect');
      const student = getStudent();
      if (!student) { $('#studentDiaryContent').innerHTML='<div class="empty-state">Список учеников пуст.</div>'; return; }
      const bySubject = {};
      student.grades.forEach(grade => (bySubject[grade.subject] ||= []).push(grade));
      const subjects = Object.entries(bySubject);
      $('#studentDiaryContent').innerHTML = `<div class="stats-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="stat-card"><div class="stat-top">Средний балл</div><strong class="stat-value">${averageText(student.grades)}</strong></div><div class="stat-card"><div class="stat-top">Всего оценок</div><strong class="stat-value">${student.grades.length}</strong></div></div><div class="card-head" style="margin-top:18px"><div><h3>${escapeHtml(student.name)}</h3><p>Отметки распределены по учебным предметам.</p></div></div>${subjects.length?subjects.map(([subject,grades])=>`<div class="mini-item" style="margin-bottom:9px"><strong>${escapeHtml(subject)} · средний ${averageText(grades)}</strong><div class="grade-list" style="margin-top:9px">${grades.map(grade=>`<span class="grade-chip ${gradeClass(grade.v)}" title="${formatDate(grade.date)}">${grade.v}</span>`).join('')}</div></div>`).join(''):'<div class="empty-state">Оценок пока нет.</div>'}`;
    }
    function renderParentControl() {
      renderStudentSelect('#parentStudentSelect');
      const student = getStudent();
      if (!student) { $('#parentControlContent').innerHTML='<div class="empty-state">Список учеников пуст.</div>'; return; }
      $('#parentControlContent').innerHTML = `<div class="stats-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="stat-card"><div class="stat-top">Средний балл</div><strong class="stat-value">${averageText(student.grades)}</strong></div><div class="stat-card"><div class="stat-top">Количество отметок</div><strong class="stat-value">${student.grades.length}</strong></div></div><h3 style="font-size:13px;margin:18px 0 10px">Последние оценки · ${escapeHtml(student.name)}</h3><div class="grade-list">${student.grades.slice().reverse().map(grade=>`<span class="grade-chip ${gradeClass(grade.v)}" title="${escapeHtml(grade.subject)} · ${formatDate(grade.date)}">${grade.v}</span>`).join('') || '<span class="muted">Оценок пока нет</span>'}</div><div class="subject-pills" style="margin-top:15px">${[...new Set(student.grades.map(g=>g.subject))].map(subject=>`<span class="subject-pill">${escapeHtml(subject)} · ${averageText(student.grades.filter(g=>g.subject===subject))}</span>`).join('')}</div>`;
    }

    function chatAccessTypes(role) { return (MENU[role] || []).map(item=>item[3]).filter(Boolean); }
    function renderChat() {
      $('#chatViewHeader').textContent = CHAT_TITLES[state.currentChatType] || 'Школьный чат';
      $('#chatOnlineInfo').textContent = 'Локальная демо-переписка · другие пользователи не подключены';
      const history = state.chatHistory[state.currentChatType] || [];
      $('#chatMessages').innerHTML = history.map(message => {
        const mine = message.role === state.currentRole;
        const author = ROLE_NAMES[message.role] || 'Система';
        return `<div class="message ${mine?'mine':''}"><span class="message-author">${escapeHtml(author)}</span>${escapeHtml(message.text)}<time class="message-time">${escapeHtml(message.time || '')}${mine?' · сохранено локально':''}</time></div>`;
      }).join('') || '<div class="empty-state">Пока сообщений нет. Начните обсуждение.</div>';
      const container = $('#chatMessages'); container.scrollTop = container.scrollHeight;
    }
    $('#chatForm').addEventListener('submit', event => {
      event.preventDefault();
      const input = $('#chatInputField');
      const text = input.value.trim();
      if (!text || !state.currentRole) return;
      if (!chatAccessTypes(state.currentRole).includes(state.currentChatType)) {
        showToast('Этот чат недоступен для выбранной роли', 'error');
        return;
      }
      state.chatHistory[state.currentChatType] ||= [];
      state.chatHistory[state.currentChatType].push({role:state.currentRole,text,time:nowTime()});
      state.chatHistory[state.currentChatType] = state.chatHistory[state.currentChatType].slice(-250);
      input.value = ''; persist(); renderChat(); showToast('Сообщение сохранено в локальной переписке', 'success');
    });

    // Счётчик отражает реальные записи локального центра уведомлений.
    function renderBell() {
      const count = state.notifications.filter(item=>!item.read).length;
      $('#bellCount').textContent = count > 99 ? '99+' : String(count);
      $('#bellCount').classList.toggle('hidden', !count);
      $('#bellBtn').setAttribute('aria-label', count
        ? `Уведомления. Непрочитанных: ${count}`
        : 'Уведомления. Новых уведомлений нет');
    }
    $('#bellBtn').addEventListener('click', () => switchView('notifications'));

    // Ученики
    $('#addStudentForm').addEventListener('submit', event => {
      event.preventDefault();
      if (!['classTeacher','admin'].includes(state.currentRole)) return;
      const input = $('#newStudentName');
      const name = input.value.trim().replace(/\s+/g,' ');
      if (name.length < 5) { showToast('Введите полное имя ученика', 'error'); return; }
      if (state.students.some(student=>normalized(student.name)===normalized(name))) { showToast('Такой ученик уже есть в журнале', 'error'); return; }
      const id = state.students.reduce((max,student)=>Math.max(max,student.id),0)+1;
      state.students.push({id,name,className:state.classes[0] || '9А',grades:[]});
      state.selectedStudentId = id; input.value=''; persist(); renderCurrentView(); showToast('Ученик добавлен', 'success');
    });

    document.addEventListener('keydown', event => {
      const drawerIsOpen = isSidebarOpen();
      if (event.key === 'Escape' && drawerIsOpen) {
        event.preventDefault();
        closeSidebar();
        $('#menuBtn').focus({ preventScroll: true });
        return;
      }

      if (event.key === 'Tab' && drawerIsOpen) {
        const drawer = $('#sidebar');
        const focusable = Array.from(drawer.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )).filter(element => element.getClientRects().length > 0);
        if (!focusable.length) {
          event.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || !drawer.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !drawer.contains(active))) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    // При изменении размера окна сохраняем фиксацию прокрутки, пока панель открыта.
    // Теперь боковая панель работает одинаково на компьютерах и мобильных устройствах.
    window.addEventListener('resize', () => {
      if (isSidebarOpen()) openSidebar();
      else {
        document.body.classList.remove('drawer-open');
        document.body.style.top = '';
        $('#sidebar').classList.remove('open');
        $('#sidebar').setAttribute('aria-hidden', 'true');
        $('#scrim').classList.remove('show');
        $('#menuBtn').setAttribute('aria-expanded', 'false');
        $('#menuBtn').setAttribute('aria-label', 'Открыть боковую панель');
      }
    }, { passive: true });



    // Общие инструменты расширенной демо-версии.
    const ATTENDANCE_STATUSES = [
      ['present','Присутствует'],['late','Опоздал'],['absent','Отсутствует'],['excused','Уважительная']
    ];

    const todayISO = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
    const dateLong = value => value ? new Date(value+'T12:00:00').toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long',year:'numeric'}) : 'Дата не указана';
    function addNotification(title, body, view='dashboard') {
      state.notifications.unshift({id:Date.now()+Math.floor(Math.random()*1000),title,body,view,time:nowStamp(),read:false});
      state.notifications = state.notifications.slice(0,80);
    }
    function openNotification(id) {
      const item=state.notifications.find(x=>x.id===Number(id));
      if (!item) return;
      item.read=true; persist(); renderBell();
      const target = VIEW_TITLES[item.view] ? item.view : 'dashboard';
      switchView(target);
    }

    // Посещаемость.
    function attendanceClassStudents() {
      const date=$('#attendanceDate').value || todayISO();
      const selectedClass=$('#attendanceClass').value || 'all';
      let list=state.students.slice();
      if (state.currentRole==='student' || state.currentRole==='parent') list=list.filter(student=>student.id===Number($('#attendanceStudent').value || state.selectedStudentId));
      else if (selectedClass!=='all') list=list.filter(student=>(student.className||state.classes[0])===selectedClass);
      return list.map(student=>({student,record:state.attendance.find(x=>x.date===date && x.studentId===student.id)}));
    }
    function renderAttendance() {
      const dateInput=$('#attendanceDate'); if (!dateInput) return;
      if (!dateInput.value) dateInput.value=todayISO();
      const studentOnly=['student','parent'].includes(state.currentRole);
      $('#attendanceClassWrap').classList.toggle('hidden',studentOnly);
      $('#attendanceStudentWrap').classList.toggle('hidden',!studentOnly);
      const classSelect=$('#attendanceClass');
      const keepClass=classSelect.value;
      classSelect.innerHTML='<option value="all">Все классы</option>'+state.classes.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
      if (state.classes.includes(keepClass)) classSelect.value=keepClass;
      const studentSelect=$('#attendanceStudent');
      if (studentSelect) {
        const old=studentSelect.value;
        studentSelect.innerHTML=state.students.map(student=>`<option value="${student.id}">${escapeHtml(student.name)}</option>`).join('') || '<option value="">Нет учеников</option>';
        if (state.students.some(student=>String(student.id)===old)) studentSelect.value=old;
        else if (state.students.length) studentSelect.value=String(state.selectedStudentId || state.students[0].id);
      }
      const rows=attendanceClassStudents();
      const counts={present:0,late:0,absent:0,excused:0,unset:0};
      rows.forEach(({record})=>counts[record?.status || 'unset']++);
      $('#attendanceSummary').innerHTML=[['Присутствуют',counts.present,'✓'],['Опоздали',counts.late,'◷'],['Отсутствуют',counts.absent,'−'],['По уважительной',counts.excused,'↗'],['Не отмечено',counts.unset,'·']].map(([label,value,icon])=>`<div class="summary-tile"><span>${label}</span><strong>${value}</strong></div>`).join('');
      const editable=canManageAttendance();
      $('#attendanceList').innerHTML=rows.length?rows.map(({student,record})=>{
        const selected=record?.status || '';
        return `<div class="attendance-row"><div><strong>${escapeHtml(student.name)}</strong><small>${escapeHtml(student.className || state.classes[0] || 'Класс не назначен')} · ${selected ? `Отметка: ${ATTENDANCE_STATUSES.find(x=>x[0]===selected)?.[1] || selected}` : 'Отметка ещё не поставлена'}</small></div><div class="attendance-actions">${ATTENDANCE_STATUSES.map(([key,label])=>editable?`<button class="status-btn ${key==='present'?'status-present':key==='late'?'status-late':key==='absent'?'status-absent':''}" type="button" data-attendance="${key}" data-student-id="${student.id}" aria-pressed="${selected===key}">${label}</button>`:`<span class="subject-pill">${selected ? ATTENDANCE_STATUSES.find(x=>x[0]===selected)?.[1] || selected : 'Не отмечено'}</span>`).join('')}</div></div>`;
      }).join(''):'<div class="empty-state">В выбранном классе пока нет учеников.</div>';
    }
    function setAttendance(studentId,status) {
      if (!canManageAttendance()) return;
      const date=$('#attendanceDate').value || todayISO();
      let record=state.attendance.find(x=>x.date===date && x.studentId===Number(studentId));
      if (record) { record.status=status; record.updatedAt=nowStamp(); }
      else state.attendance.push({date,studentId:Number(studentId),status,updatedAt:nowStamp()});
      const student=getStudent(studentId);
      addNotification('Посещаемость обновлена', `${student?.name || 'Ученик'} · ${ATTENDANCE_STATUSES.find(x=>x[0]===status)?.[1]} · ${formatDate(date)}`,'attendance');
      persist(); renderAttendance(); renderBell(); showToast('Отметка посещаемости сохранена','success');
    }
    $('#attendanceDate').addEventListener('change',renderAttendance);
    $('#attendanceClass').addEventListener('change',renderAttendance);
    $('#attendanceStudent').addEventListener('change',event=>{state.selectedStudentId=Number(event.target.value);renderAttendance();});
    $('#attendanceTodayBtn').addEventListener('click',()=>{$('#attendanceDate').value=todayISO();renderAttendance();});
    $('#attendanceList').addEventListener('click',event=>{const btn=event.target.closest('[data-attendance]');if(btn)setAttendance(btn.dataset.studentId,btn.dataset.attendance);});

    // Календарь школьных событий.
    function renderCalendar() {
      if (!$('#eventList')) return;
      $('#eventComposer').classList.toggle('hidden',!canManageCalendar());
      const list=state.events.slice().sort((a,b)=>a.date.localeCompare(b.date));
      $('#eventCount').textContent=`${list.length} ${list.length===1?'событие':'событий'}`;
      $('#eventList').innerHTML=list.length?list.map(item=>`<article class="event-item"><div class="event-top"><strong>${escapeHtml(item.title)}</strong><span class="subject-pill">${escapeHtml(item.category || 'Событие')}</span><span class="event-date">${formatDate(item.date)}</span></div><p>${escapeHtml(item.description || 'Описание не добавлено.')}</p>${canManageCalendar()?`<div class="action-row no-print" style="margin-top:10px"><button class="small-btn danger" type="button" data-delete-event="${item.id}">Удалить событие</button></div>`:''}</article>`).join(''):'<div class="empty-state">Событий пока нет. Добавьте первое событие в календарь.</div>';
    }
    $('#eventForm').addEventListener('submit',event=>{
      event.preventDefault(); if(!canManageCalendar())return;
      const title=$('#eventTitle').value.trim(),date=$('#eventDate').value;
      if(!title||!date)return;
      const item={id:Date.now(),title,date,category:$('#eventCategory').value,description:$('#eventDescription').value.trim()};
      state.events.push(item); addNotification('Новое событие в календаре',`${title} · ${formatDate(date)}`,'calendar');
      $('#eventForm').reset(); $('#eventDate').min=todayISO(); $('#eventDate').value=todayISO(); persist(); renderCalendar(); renderDashboard(); renderBell(); showToast('Событие добавлено в календарь','success');
    });
    $('#eventList').addEventListener('click',event=>{const btn=event.target.closest('[data-delete-event]');if(!btn||!canManageCalendar())return;const id=Number(btn.dataset.deleteEvent);if(!confirm('Удалить событие из календаря?'))return;state.events=state.events.filter(x=>x.id!==id);persist();renderCalendar();renderDashboard();showToast('Событие удалено');});

    // Классы и распределение учеников.
    function renderClasses() {
      if (!$('#classList')) return;
      $('#classComposer').classList.toggle('hidden',!canManageClasses());
      $('#classList').innerHTML=state.classes.length?state.classes.map(className=>{
        const students=state.students.filter(student=>(student.className||state.classes[0])===className);
        return `<div class="class-item"><div class="class-top"><strong>${escapeHtml(className)}</strong><span class="subject-pill">${students.length} учен.</span>${canManageClasses()?`<button class="small-btn danger" style="margin-left:auto" type="button" data-delete-class="${escapeHtml(className)}">Удалить класс</button>`:''}</div><div style="margin-top:8px">${students.length?students.map(student=>`<div class="class-assignment"><strong>${escapeHtml(student.name)}</strong>${canManageClasses()?`<select class="small-select" data-assign-student="${student.id}" aria-label="Класс для ${escapeHtml(student.name)}">${state.classes.map(c=>`<option value="${escapeHtml(c)}" ${c===className?'selected':''}>${escapeHtml(c)}</option>`).join('')}</select>`:`<span class="muted">${escapeHtml(className)}</span>`}</div>`).join(''):'<div class="empty-state">В этом классе пока нет учеников.</div>'}</div></div>`;
      }).join(''):'<div class="empty-state">Список классов пуст.</div>';
    }
    $('#classForm').addEventListener('submit',event=>{
      event.preventDefault();if(!canManageClasses())return;
      const name=$('#newClassName').value.trim().toUpperCase().replace(/\s+/g,'');
      if(!name)return;if(state.classes.some(c=>normalized(c)===normalized(name))){showToast('Такой класс уже существует','error');return;}
      state.classes.push(name);$('#newClassName').value='';persist();renderClasses();renderAttendance();showToast(`Класс ${name} создан`,'success');
    });
    $('#classList').addEventListener('change',event=>{
      const select=event.target.closest('[data-assign-student]');if(!select||!canManageClasses())return;
      const student=getStudent(select.dataset.assignStudent);if(!student)return;
      student.className=select.value;persist();renderClasses();renderAttendance();showToast('Класс ученика обновлён','success');
    });
    $('#classList').addEventListener('click',event=>{
      const btn=event.target.closest('[data-delete-class]');if(!btn||!canManageClasses())return;
      const name=btn.dataset.deleteClass;if(state.classes.length<=1){showToast('Нельзя удалить последний класс','error');return;}
      if(!confirm(`Удалить класс ${name}? Ученики будут перемещены в другой класс.`))return;
      const fallback=state.classes.find(c=>c!==name);state.students.forEach(student=>{if(student.className===name)student.className=fallback;});
      state.classes=state.classes.filter(c=>c!==name);persist();renderClasses();renderAttendance();showToast('Класс удалён');
    });

    // Учебная библиотека.
    function renderLibrary() {
      if (!$('#materialList')) return;
      $('#materialComposer').classList.toggle('hidden',!canManageLibrary());
      const filter=$('#libraryFilter');const old=filter.value;
      const subjects=[...new Set(state.library.map(x=>x.subject).filter(Boolean))];
      filter.innerHTML='<option value="all">Все предметы</option>'+subjects.map(x=>`<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('');
      if(subjects.includes(old))filter.value=old;
      const items=state.library.filter(x=>filter.value==='all'||x.subject===filter.value);
      $('#materialList').innerHTML=items.length?items.map(item=>`<article class="material-item"><div class="material-top"><strong>${escapeHtml(item.title)}</strong><span class="subject-pill">${escapeHtml(item.subject||'Без предмета')}</span></div><p>${escapeHtml(item.description||'Описание не добавлено.')}</p>${item.url?`<div style="margin-top:9px"><a class="pill-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Открыть материал ↗</a></div>`:''}${canManageLibrary()?`<div class="action-row no-print" style="margin-top:10px"><button class="small-btn danger" data-delete-material="${item.id}" type="button">Удалить</button></div>`:''}</article>`).join(''):'<div class="empty-state">Материалов по этому фильтру пока нет.</div>';
    }
    $('#libraryFilter').addEventListener('change',renderLibrary);
    $('#materialForm').addEventListener('submit',event=>{
      event.preventDefault();if(!canManageLibrary())return;
      const title=$('#materialTitle').value.trim(),url=$('#materialUrl').value.trim();
      if(!title)return;
      if(url&&!/^https?:\/\//i.test(url)){showToast('Ссылка должна начинаться с http:// или https://','error');return;}
      state.library.unshift({id:Date.now(),title,subject:$('#materialSubject').value,description:$('#materialDescription').value.trim(),url});
      addNotification('Новый материал в библиотеке',title,'library');
      $('#materialForm').reset();persist();renderLibrary();renderBell();showToast('Материал сохранён','success');
    });
    $('#materialList').addEventListener('click',event=>{const btn=event.target.closest('[data-delete-material]');if(!btn||!canManageLibrary())return;const id=Number(btn.dataset.deleteMaterial);if(!confirm('Удалить материал из библиотеки?'))return;state.library=state.library.filter(x=>x.id!==id);persist();renderLibrary();showToast('Материал удалён');});

    // Центр уведомлений.
    function renderNotifications() {
      if (!$('#notificationList')) return;
      const unread=state.notifications.filter(x=>!x.read).length;
      $('#notificationSummary').textContent=`${unread} непрочитанных · ${state.notifications.length} всего`;
      $('#markAllReadBtn').disabled = unread === 0;
      $('#notificationList').innerHTML=state.notifications.length?state.notifications.map(item=>`<article class="notification-item ${item.read?'':'unread'}"><span class="notification-symbol">${item.view==='calendar'?'▦':item.view==='student-homework'?'✓':item.view==='attendance'?'◷':item.view==='library'?'▤':'✦'}</span><div><div class="notification-top"><strong>${escapeHtml(item.title)}</strong>${item.read?'':'<span class="task-status">Новое</span>'}</div><p>${escapeHtml(item.body)}</p><div class="action-row" style="margin-top:7px"><button class="text-button" type="button" data-open-notification="${item.id}">Открыть →</button></div></div><time>${escapeHtml(item.time||'')}</time></article>`).join(''):'<div class="empty-state">Пока тихо. Новые объявления, задания и события появятся здесь.</div>';
      renderBell();
    }
    $('#notificationList').addEventListener('click',event=>{const btn=event.target.closest('[data-open-notification]');if(btn)openNotification(btn.dataset.openNotification);});
    $('#markAllReadBtn').addEventListener('click',()=>{state.notifications.forEach(x=>x.read=true);persist();renderNotifications();showToast('Все уведомления отмечены прочитанными','success');});

    function renderSettings() {
      const isAdmin = state.currentRole === 'admin';
      const canBackup = canExportPortalBackup();
      $('#settingsPageTitle').textContent = canBackup ? 'Настройки и данные' : 'Настройки интерфейса';
      $('#settingsPageDescription').textContent = canBackup
        ? 'Внешний вид и резервные копии демонстрационной базы.'
        : 'Внешний вид и параметры интерфейса сохраняются на этом устройстве.';
      $('#settingsDataCard').classList.toggle('hidden', !canBackup);
      $('#importJsonBtn').classList.toggle('hidden', !isAdmin);
      $('#resetDataBtn').classList.toggle('hidden', !isAdmin);
      $('#settingsCsvBtn').classList.toggle('hidden', !canBackup);
    }

    // Профиль.
    function initials(name){return String(name||'ШП').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toLocaleUpperCase('ru-RU')||'ШП';}
    function renderProfile(){
      if(!$('#profileRoleName'))return;
      const display=roleDisplayName(state.currentRole);
      $('#profileDisplayName').textContent=display;$('#profileAvatar').textContent=initials(display);
      $('#profileRoleName').textContent=`${ROLE_NAMES[state.currentRole]||'Демо-пользователь'} · локальный профиль`;
      $('#profileRoleDetail').textContent=ROLE_NAMES[state.currentRole]||'—';
      if(document.activeElement!==$('#profileNameInput'))$('#profileNameInput').value=state.settings.profileNamesByRole[state.currentRole] || '';
    }
    $('#profileForm').addEventListener('submit',event=>{
      event.preventDefault();
      if(!state.currentRole)return;
      const value=$('#profileNameInput').value.trim();
      state.settings.profileNamesByRole[state.currentRole]=value;
      $('#sidebarUser').textContent=roleDisplayName(state.currentRole);
      persist();renderProfile();renderDashboard();showToast('Профиль сохранён','success');
    });

    // Конструктор расписания с поддержкой drag & drop.
    function renderTimetableEditor(){
      const root=$('#timetableEditor');if(!root)return;
      const canEdit=canEditTimetable();
      $('#timetableEditorCard').classList.toggle('hidden',!canEdit);
      if(!canEdit){root.innerHTML='';return;}
      $('#lessonForm').classList.remove('hidden');$('#resetTimetableBtn').classList.remove('hidden');
      $('#lessonDay').innerHTML=state.timetable.map((day,index)=>`<option value="${index}">${escapeHtml(day.day)}</option>`).join('');
      $('#lessonSubject').innerHTML=SUBJECTS.map(subject=>`<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join('');
      root.innerHTML=state.timetable.map((day,dayIndex)=>`<div class="lesson-editor-day" data-editor-day="${dayIndex}"><div class="lesson-editor-head"><strong>${escapeHtml(day.day)}</strong><span class="muted">${day.lessons.length} урок.</span></div>${day.lessons.length?day.lessons.map((lesson,index)=>`<div class="lesson-edit-row" draggable="${canEdit}" data-day="${dayIndex}" data-index="${index}"><span class="drag-handle">⠿</span><strong>${escapeHtml(lesson.t)}</strong><span>${escapeHtml(lesson.s)}</span><span class="lesson-room-edit muted">${escapeHtml(lesson.r||'—')}</span>${canEdit?`<div class="lesson-edit-actions"><button class="small-btn icon-small" type="button" data-move-lesson="${dayIndex}:${index}:up" aria-label="Поменять предмет с предыдущим уроком" title="Поменять с предыдущим" ${index===0?'disabled':''}>↑</button><button class="small-btn icon-small" type="button" data-move-lesson="${dayIndex}:${index}:down" aria-label="Поменять предмет со следующим уроком" title="Поменять со следующим" ${index===day.lessons.length-1?'disabled':''}>↓</button><button class="small-btn danger icon-small" type="button" data-delete-lesson="${dayIndex}:${index}" aria-label="Удалить урок" title="Удалить">×</button></div>`:''}</div>`).join(''):'<div class="empty-state">Уроков пока нет.</div>'}</div>`).join('');
    }
    $('#lessonForm').addEventListener('submit',event=>{
      event.preventDefault();if(!canEditTimetable())return;
      const dayIndex=Number($('#lessonDay').value),time=$('#lessonTime').value,subject=$('#lessonSubject').value,room=$('#lessonRoom').value.trim();
      if(!time||!state.timetable[dayIndex])return;
      if(state.timetable[dayIndex].lessons.some(lesson=>lesson.t===time)) { showToast('На это время уже назначен урок','error'); return; }
      state.timetable[dayIndex].lessons.push({t:time,s:subject,r:room||'—'});
      state.timetable[dayIndex].lessons.sort((a,b)=>a.t.localeCompare(b.t));persist();renderSchedule();renderTimetableEditor();showToast('Урок добавлен в расписание','success');
    });
    $('#timetableEditor').addEventListener('click',event=>{
      if(!canEditTimetable())return;
      const move=event.target.closest('[data-move-lesson]');
      if(move){
        const [dayIndex,index,direction]=move.dataset.moveLesson.split(':');
        const day=state.timetable[Number(dayIndex)];const current=Number(index);const next=current+(direction==='up'?-1:1);
        if(!day?.lessons[current]||next<0||next>=day.lessons.length)return;
        const first = day.lessons[current], second = day.lessons[next];
        [first.s, second.s] = [second.s, first.s];
        [first.r, second.r] = [second.r, first.r];
        persist();renderSchedule();renderTimetableEditor();showToast('Предметы поменяны местами','success');return;
      }
      const btn=event.target.closest('[data-delete-lesson]');if(!btn)return;
      const [dayIndex,index]=btn.dataset.deleteLesson.split(':').map(Number);
      if(!state.timetable[dayIndex]?.lessons[index])return;
      if(!confirm('Удалить этот урок из расписания?'))return;
      state.timetable[dayIndex].lessons.splice(index,1);persist();renderSchedule();renderTimetableEditor();showToast('Урок удалён');
    });
    let draggedLesson=null;
    $('#timetableEditor').addEventListener('dragstart',event=>{
      const row=event.target.closest('.lesson-edit-row');if(!row||!canEditTimetable())return;
      draggedLesson={day:Number(row.dataset.day),index:Number(row.dataset.index)};row.classList.add('dragging');
      event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',`${draggedLesson.day}:${draggedLesson.index}`);
    });
    $('#timetableEditor').addEventListener('dragend',event=>{event.target.closest('.lesson-edit-row')?.classList.remove('dragging');draggedLesson=null;});
    $('#timetableEditor').addEventListener('dragover',event=>{if(event.target.closest('.lesson-edit-row')&&draggedLesson)event.preventDefault();});
    $('#timetableEditor').addEventListener('drop',event=>{
      const target=event.target.closest('.lesson-edit-row');if(!target||!draggedLesson||!canEditTimetable())return;event.preventDefault();
      const toDay=Number(target.dataset.day),toIndex=Number(target.dataset.index);
      const fromDay=draggedLesson.day,fromIndex=draggedLesson.index;
      if(fromDay===toDay&&fromIndex===toIndex){draggedLesson=null;return;}
      const sourceLesson=state.timetable[fromDay].lessons[fromIndex];
      const targetLesson=state.timetable[toDay].lessons[toIndex];
      if (!sourceLesson || !targetLesson) { draggedLesson=null; return; }
      [sourceLesson.s,targetLesson.s]=[targetLesson.s,sourceLesson.s];
      [sourceLesson.r,targetLesson.r]=[targetLesson.r,sourceLesson.r];
      draggedLesson=null;persist();renderSchedule();renderTimetableEditor();showToast('Предметы поменяны местами','success');
    });
    $('#resetTimetableBtn').addEventListener('click',()=>{if(!canEditTimetable()||!confirm('Вернуть исходное демонстрационное расписание?'))return;state.timetable=clone(TIMETABLE);persist();renderSchedule();renderTimetableEditor();showToast('Исходное расписание восстановлено');});

    // Печать активной страницы — в диалоге браузера можно выбрать «Сохранить как PDF».
    document.addEventListener('click',event=>{if(event.target.closest('[data-print]'))window.print();});

    // Экспорт CSV с корректным экранированием
    function csvCell(value) { let text=String(value ?? ''); if(/^[\s]*[=+@\-]/.test(text)) text="'"+text; return `"${text.replace(/"/g,'""')}"`; }
    function downloadBlob(blob, filename) {
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = filename; anchor.rel='noopener';
      document.body.appendChild(anchor); anchor.click(); anchor.remove(); setTimeout(() => URL.revokeObjectURL(url), 1200);
    }
    function exportCsv() {
      if (!canExportJournal()) {
        showToast('Экспорт журнала недоступен для выбранной роли', 'error');
        return;
      }
      const rows = [['Ученик','Предмет','Оценка','Дата']];
      state.students.forEach(student => student.grades
        .filter(grade => state.currentRole !== 'subjectTeacher' || grade.subject === state.currentSubject)
        .forEach(grade=>rows.push([student.name,grade.subject,grade.v,grade.date || ''])));
      const csv = '\uFEFF' + rows.map(row=>row.map(csvCell).join(';')).join('\r\n');
      downloadBlob(new Blob([csv],{type:'text/csv;charset=utf-8'}), 'school-journal.csv');
      showToast('CSV-файл подготовлен', 'success');
    }
    $('#exportCsvBtn').addEventListener('click', exportCsv);
    $('#settingsCsvBtn').addEventListener('click', exportCsv);
    function exportJson() {
      if (!canExportPortalBackup()) {
        showToast('Резервное копирование недоступно для выбранной роли', 'error');
        return;
      }
      const payload = {format:'school-portal-backup',version:BACKUP_SCHEMA_VERSION,schemaVersion:BACKUP_SCHEMA_VERSION,exportedAt:new Date().toISOString(),data:{
        students:state.students,gradeLog:state.gradeLog,announcements:state.announcements,
        homework:state.homework,chatHistory:state.chatHistory,settings:state.settings,classes:state.classes,
        attendance:state.attendance,events:state.events,library:state.library,notifications:state.notifications,timetable:state.timetable
      }};
      downloadBlob(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}), 'school-portal-backup.json');
      showToast('Резервная копия создана', 'success');
    }
    $('#exportJsonBtn').addEventListener('click', exportJson);
    $('#importJsonBtn').addEventListener('click', ()=>{
      if (!canImportPortalBackup()) {
        showToast('Импорт доступен только администратору', 'error');
        return;
      }
      $('#importFile').click();
    });
    $('#importFile').addEventListener('change', async event => {
      const file = event.target.files[0]; if (!file) return;
      if (!canImportPortalBackup()) {
        event.target.value = '';
        showToast('Импорт доступен только администратору', 'error');
        return;
      }
      try {
        const backup = JSON.parse(await file.text());
        if (!backup || typeof backup !== 'object' || Array.isArray(backup)) {
          throw new Error('Файл не похож на резервную копию портала.');
        }
        const source = backup.data && typeof backup.data === 'object' ? backup.data : backup;
        const backupVersion = Number(backup.schemaVersion ?? backup.version ?? 0);
        if (Number.isFinite(backupVersion) && backupVersion > BACKUP_SCHEMA_VERSION) {
          throw new Error('Эта резервная копия создана более новой версией портала.');
        }
        if (!Array.isArray(source.students) || !Array.isArray(source.announcements) || !Array.isArray(source.homework)) {
          throw new Error('В резервной копии отсутствуют обязательные разделы.');
        }
        const restoredData = normalizePortalData(source);
        if (!confirm('Заменить текущие данные содержимым резервной копии? Перед импортом рекомендуется скачать текущую копию.')) return;
        // Все данные сначала проверяются, затем применяются одной операцией.
        Object.assign(state, restoredData);
        state.settings.profileNamesByRole = state.settings.profileNamesByRole && typeof state.settings.profileNamesByRole === 'object'
          ? state.settings.profileNamesByRole
          : {};
        state.selectedStudentId = state.students[0]?.id ?? null;
        persist();
        applyTheme();
        renderCurrentView();
        showToast('Данные восстановлены', 'success');
      } catch (error) { showToast(error.message || 'Не удалось прочитать файл', 'error'); }
      finally { event.target.value=''; }
    });
    $('#resetDataBtn').addEventListener('click', () => {
      if (state.currentRole !== 'admin') {
        showToast('Сброс демонстрационной базы доступен только администратору', 'error');
        return;
      }
      if (!confirm('Сбросить оценки, учеников, задания, объявления и переписки к исходным демо-данным?')) return;
      const fresh = clone(DEFAULT_DATA);
      Object.assign(state,fresh); state.timetable = clone(TIMETABLE);
      state.students.forEach(student=>{student.className ||= state.classes[0] || '9А';});
      state.selectedStudentId = state.students[0]?.id || null;
      persist(); applyTheme(); renderCurrentView(); showToast('Демо-данные восстановлены', 'success');
    });

    $('#themeBtn').addEventListener('click', toggleTheme);
    $('#authThemeBtn').addEventListener('click', toggleTheme);
    $('#settingsThemeBtn').addEventListener('click', toggleTheme);
    $('#accentThemePicker').addEventListener('click', event => {
      const button = event.target.closest('[data-accent-choice]');
      if (button) setAccentTheme(button.dataset.accentChoice);
    });
    $('#fontScaleSelect').addEventListener('change', event => setDisplayPreference('fontScale', event.target.value));
    $('#densitySelect').addEventListener('change', event => setDisplayPreference('density', event.target.value));
    $('#reduceMotionToggle').addEventListener('change', event => setDisplayPreference('reduceMotion', event.target.checked));
    $('#clockBtn').addEventListener('click', () => showToast(`Сейчас ${nowTime()}`));

    // Синхронизация вкладок одного браузера. Между устройствами данных по-прежнему нет.
    window.addEventListener('storage', event => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      const latest = loadData();
      Object.assign(state, latest);
      applyTheme();
      if (state.currentRole) renderCurrentView();
      showToast('Данные обновлены из другой вкладки', 'info');
    });

    // Старт приложения
    fillSubjects();
    applyTheme();
    $('#homeworkDue').min = todayISO();
    $('#attendanceDate').value = todayISO();
    $('#eventDate').min = todayISO();
    $('#eventDate').value = todayISO();
    // Время обновляется без отдельного секундного таймера: часы нужны только по нажатию.
