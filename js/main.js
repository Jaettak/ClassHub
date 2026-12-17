// 홈 화면과 앱 시작
const Home = (() => {
  let selectedDate = new Date();
  let followToday = true;
  let clockTimer, sideObserver, dateListeners;
  const logoAudio = new Audio('assets/logo-tap.wav');
  logoAudio.preload = 'auto';
  const easterAudio = new Audio('assets/easter-fall.wav');
  easterAudio.preload = 'auto';
  function playLogoSound() {
    const settings = Settings.get(), volume = Number(settings.soundVolume ?? 50);
    if (settings.uiSound === false || volume <= 0) return;
    try {
      logoAudio.pause();
      logoAudio.currentTime = 0;
      logoAudio.volume = Math.min(1, volume / 50);
      logoAudio.play().catch(() => {});
    } catch (_) { /* 소리를 낼 수 없어도 로고 동작은 계속한다. */ }
  }
  function playEasterSound() {
    const settings = Settings.get(), volume = Number(settings.soundVolume ?? 50);
    if (settings.uiSound === false || volume <= 0) return;
    try {
      easterAudio.pause();
      easterAudio.currentTime = 0;
      easterAudio.volume = Math.min(1, volume / 50);
      easterAudio.play().catch(() => {});
    } catch (_) { /* 오디오를 지원하지 않아도 효과는 계속 표시한다. */ }
  }
  const CARDS = [
    { to: 'grades', cls: 'pink', icon: 'grades', title: '성적 관리', desc: '시험 점수를 기록하고 추이를 봐요.' },
    { to: 'calendar', cls: 'orange', icon: 'calendar', title: '일정 관리', desc: '날짜 별로 자신의 학업 일정을 관리해요.' },
    { to: 'notes', cls: 'amber', icon: 'notes', title: '메모', desc: '필요한 내용을 자유롭게 적어 둬요.' },
    { to: 'timetable', cls: 'green', icon: 'timetable', title: '시간표', desc: '나의 시간표를 입력하고 관리해요.' },
    { to: 'meals', cls: 'teal', icon: 'meals', title: '급식', desc: '우리 학교 급식을 날짜별로 봐요.' },
    { to: 'timer', cls: 'slate', icon: 'timer', title: '타이머', desc: '공부 시간을 재고 기록해요.' },
    { to: 'wrong', cls: 'blue', icon: 'wrong', title: '오답노트', desc: 'pdf파일을 잘라내고 오답정리를 해요.' },
    { to: 'study', cls: 'indigo', icon: 'study', title: '필기 공간', desc: '과목과 단원별로 필기를 정리해요.' },
    { to: 'activities', cls: 'purple', icon: 'activities', title: '활동 관리', desc: '현재까지의 학업 활동을 관리해요.' },
    { to: 'subjects', cls: 'orchid', icon: 'subjects', title: '과목 관리', desc: '과목 색과 기본 교실을 정해요.' },
    { to: 'whiteboard', cls: 'coral', icon: 'whiteboard', title: '화이트보드', desc: '그리고 저장해요.' },
    { to: 'schoolmap', cls: 'mint', icon: 'schoolmap', title: '학교 지도', desc: '층별 장소와 마커를 확인해요.' },
  ];

  function render(root) {
    clearInterval(clockTimer);
    sideObserver?.disconnect();
    dateListeners?.abort();
    const now = new Date();
    const renderedToday = dateStr(now);
    if (followToday && dateStr(selectedDate) !== renderedToday) selectedDate = now;
    Holidays.ensureYear(now.getFullYear(), () => App.refresh());
    if (selectedDate.getFullYear() !== now.getFullYear()) Holidays.ensureYear(selectedDate.getFullYear(), () => App.refresh());
    const st = Settings.protectedTab('activities') ? null : Activities.stats();
    let sideMode = Store.get('homeSideMode', 'list');

    const order = Settings.get().homeCardOrder || [];
    const enabled = Settings.get().enabledTabs;
    const sortedCards = CARDS.filter((c) => !Array.isArray(enabled) || enabled.includes(c.to)).sort((a, b) => (order.indexOf(a.to) < 0 ? 999 : order.indexOf(a.to)) - (order.indexOf(b.to) < 0 ? 999 : order.indexOf(b.to)));
    const cards = h('div', { class: 'home-cards' }, sortedCards.map((c) => h(c.to ? 'a' : 'button', c.to ? { class: 'home-card ' + c.cls, href: '#' + c.to } : { class: 'home-card ' + c.cls, type: 'button', onclick: App.openSettings },
      h('span', { class: 'hc-ico' }, icon(c.icon)),
      h('span', { class: 'hc-text' }, h('b', null, c.title), h('small', null, c.desc)),
      h('span', { class: 'hc-go', 'aria-hidden': 'true' }, '→'))));
    const cardFrame = h('div', { class: 'home-card-frame' }, cards);

    // 상자 크기는 고정하고, 내용이 많아지면 안에서 스크롤한다
    const todayBox = h('div', { class: 'side-box' },
      h('div', { class: 'side-date-nav' },
        h('button', { class: 'btn ghost', type: 'button', onclick: () => { selectedDate = new Date(); followToday = true; drawSide(); } }, '오늘'),
        h('div', { class: 'side-date-controls' },
          h('button', { class: 'btn ghost', type: 'button', 'aria-label': '이전 날짜', onclick: () => changeDate(-1) },
            sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, sv('path', { d: 'M14.5 5 7.5 12l7 7', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }))),
          h('h3', null),
          h('button', { class: 'btn ghost', type: 'button', 'aria-label': '다음 날짜', onclick: () => changeDate(1) },
            sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, sv('path', { d: 'm9.5 5 7 7-7 7', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }))))),
      h('div', { class: 'side-bookmarks' },
        h('button', { type: 'button', class: 'bm r', title: '오늘 일정 목록', 'aria-label': '오늘 일정 목록으로 보기', onclick: () => selectSide('list') }),
        h('button', { type: 'button', class: 'bm b', title: '오늘 일정 원 그래프', 'aria-label': '오늘 일정 원 그래프로 보기', onclick: () => selectSide('pie') })),
      h('div', { class: 'side-scroll' }),
      st?.todo ? h('p', { class: 'note' }, `생기부 미기록 활동 ${st.todo}개`) : null);

    const sideScroll = todayBox.querySelector('.side-scroll');
    function changeDate(n) { selectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate() + n); followToday = dateStr(selectedDate) === todayStr(); Holidays.ensureYear(selectedDate.getFullYear(), drawSide); drawSide(); }
    function openDayNotes(ds) {
      const body = h('div', { class: 'nt-completed home-note-modal' });
      const refreshNotes = () => {
        const notes = Notes.forDate(ds);
        body.replaceChildren(...(notes.length
          ? notes.map((n) => h('button', { class: 'btn ghost', style: { '--c': Notes.noteColor(n) || '#fff4b8', '--note-ink': Notes.textColor(n) }, type: 'button', onclick: () => Notes.show(n, () => { refreshNotes(); drawSide(); }) }, n.title || n.body))
          : [h('p', { class: 'muted' }, '이 날의 메모가 없어요.')]));
      };
      refreshNotes();
      App.modal({ title: `${ds} 메모`, body });
    }
    function drawSide() {
      const ds = dateStr(selectedDate), lessons = Settings.protectedTab('timetable') ? [] : Timetable.lessonsFor(selectedDate), dayEvents = Calendar.byDate(ds).filter((e) => !e.schoolLesson && !e.sourceBreak);
      const academic = Settings.protectedTab('calendar') ? [] : Calendar.academicForDate(ds);
      todayBox.querySelector('h3').replaceChildren(
        h('span', { class: 'date-long' }, `${selectedDate.getMonth() + 1}월 ${selectedDate.getDate()}일 (${WEEK[selectedDate.getDay()]})`),
        h('span', { class: 'date-short' }, `${selectedDate.getMonth() + 1}/${selectedDate.getDate()} (${WEEK[selectedDate.getDay()]})`));
      if (sideMode === 'pie') return sideScroll.replaceChildren(
        h('div', { class: 'home-pie-view' },
          todayBox.classList.contains('wide-pie')
            ? h('div', { class: 'home-pie-half' }, Calendar.homeSemi(selectedDate))
            : h('div', { class: 'home-pie-full' }, Calendar.homePie(selectedDate))),
        h('div', { class: 'home-pie-actions' },
          Settings.protectedTab('notes') ? null : h('button', { class: 'btn ghost', type: 'button', onclick: () => openDayNotes(ds) }, '메모 보기'),
          h('button', { class: 'btn ghost home-pie-enlarge', type: 'button', onclick: () => App.modal({ title: `${ds} 전체 일정`, body: h('div', { class: 'home-pie-large' }, Calendar.homePie(selectedDate)), wide: true }) }, '크게 보기'),
          academic.length ? h('button', { class: 'btn ghost', type: 'button', onclick: () => Calendar.showAcademicForDate(ds, drawSide) }, '학사일정') : null));
      sideScroll.replaceChildren(...[
        Settings.protectedTab('timetable') ? null : lessons.length ? h('div', { class: 'chips side-lessons' }, lessons.map((l) => h('button', { class: 'chip', type: 'button', style: { '--c': l.color || colorFor(l.subject) }, title: l.teacher, onclick: () => Calendar.showEvent(l, drawSide) }, `${l.period} ${l.displayTitle}`)))
          : h('p', { class: 'muted' }, '입력된 수업이 없어요.'),
        !Settings.protectedTab('notes') && Notes.forDate(ds).length ? h('button', { class: 'home-day-notes-open btn ghost', type: 'button', onclick: () => openDayNotes(ds) }, `이 날의 메모 ${Notes.forDate(ds).length}개 보기`) : null,
        academic.length ? h('button', { class: 'home-day-notes-open btn ghost', type: 'button', onclick: () => Calendar.showAcademicForDate(ds, drawSide) }, '이 날의 학사일정 보기') : null,
        Settings.protectedTab('calendar') ? null : dayEvents.length ? h('ul', { class: 'mini-list' }, dayEvents.map((e) => h('li', { style: { '--c': e.color } },
          e.checkable !== false ? h('button', { type: 'button', class: 'ck sm' + (e.done ? ' on' : ''), role: 'checkbox', 'aria-checked': String(!!e.done), 'aria-label': `${e.title} 완료 표시`, title: e.done ? '완료 취소' : '완료로 표시', onclick: () => { Calendar.setDone(e.id, e.date, !e.done); drawSide(); } }) : null,
          h('button', { class: 'home-event-open', type: 'button', onclick: () => Calendar.showEvent(e, drawSide) }, h('span', null, `${e.start}~${e.end}`), h('b', null, e.title)))))
          : h('p', { class: 'muted' }, '등록된 일정이 없어요.')].filter(Boolean));
    }
    function selectSide(next) {
      sideMode = next; Store.set('homeSideMode', next);
      todayBox.classList.toggle('show-pie', next === 'pie');
      todayBox.querySelector('.bm.r').setAttribute('aria-pressed', String(next === 'list'));
      todayBox.querySelector('.bm.b').setAttribute('aria-pressed', String(next === 'pie'));
      drawSide();
    }
    selectSide(sideMode);

    // 마우스를 올리거나 누르면 책이 차례로 통통 튄다
    const logo = h('div', { class: 'home-logo' },
      icon('books', 'logo-books'),
      h('div', { class: 'logo-name', 'aria-label': 'ClassHub' },
        [...'Class'].map((letter, i) => h('span', { style: { '--i': i }, 'aria-hidden': 'true' }, letter)),
        [...'Hub'].map((letter, i) => h('b', { style: { '--i': i + 5 }, 'aria-hidden': 'true' }, letter))));
    const bounce = () => { logo.classList.remove('go'); void logo.offsetWidth; logo.classList.add('go'); };
    logo.addEventListener('mouseenter', bounce);
    logo.addEventListener('pointerdown', bounce);
    logo.addEventListener('focus', bounce);
    let logoPresses = 0;
    logo.addEventListener('click', () => {
      Cloud.refreshNow(true);
      if (++logoPresses < 50) { playLogoSound(); return; }
      logoPresses = 0; logo.classList.remove('go');
      playEasterSound();
      const original = logo.querySelector('.logo-books');
      const box = original.getBoundingClientRect();
      const falling = ['b1', 'b2', 'b3'].map((book, index) => {
        const wrapper = h('div', { class: `falling-book falling-${book}` }, icon('books'));
        wrapper.querySelectorAll('.bk').forEach((node) => { if (!node.classList.contains(book)) node.remove(); });
        wrapper.querySelectorAll('[id]').forEach((node) => { node.id = `fall-${index}-${node.id}`; });
        wrapper.querySelectorAll('[clip-path]').forEach((node) => { node.setAttribute('clip-path', node.getAttribute('clip-path').replace('url(#ci-', `url(#fall-${index}-ci-`)); });
        Object.assign(wrapper.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
        document.body.append(wrapper);
        return wrapper;
      });
      original.style.visibility = 'hidden';
      setTimeout(() => falling.forEach((book) => book.remove()), 1900);
    });
    root.addEventListener('click', (event) => { if (!logo.contains(event.target)) logoPresses = 0; });

    root.append(h('button', { class: 'home-settings-btn btn', type: 'button', onclick: App.openSettings, 'aria-label': '설정 열기', title: '설정' }, icon('settings')));
    root.append(h('div', { class: 'home' },
      cardFrame,
      h('aside', { class: 'home-side' },
        h('div', { class: 'home-topline' },
          !Settings.protectedTab('timetable') ? h('div', { class: 'home-schedule-preview' },
            h('h3', null, '오늘 시간표'),
            Timetable.lessonsFor(now).length ? h('div', { class: 'home-schedule-list' }, Timetable.lessonsFor(now).map((lesson) => h('button', { type: 'button', class: 'home-schedule-lesson', style: { '--c': lesson.color || colorFor(lesson.subject) }, onclick: () => Calendar.showEvent(lesson, () => App.refresh()) }, `${lesson.period}. ${lesson.displayTitle}`)))
              : h('p', { class: 'muted' }, '오늘 등록된 수업이 없어요.')) : null, logo),
        ...(!Settings.protectedTab('calendar') ? Calendar.visibleExams().slice(0, 3).map((exam) => {
          const today = todayStr(), offset = Math.round((parseDate(today) - parseDate(exam.start)) / 86400000);
          const label = offset < 0 ? `D-${-offset}` : offset === 0 ? 'D-Day' : `시험 ${offset + 1}일차`;
          return h('button', { class: 'home-exam-banner', type: 'button', onclick: () => Calendar.manageExams(() => App.refresh()) },
            h('span', { class: 'exam-name' }, exam.title), h('small', null, exam.start === exam.end ? exam.start : `${exam.start} ~ ${exam.end}`), h('strong', { class: 'exam-count' }, label));
        }) : []),
        Settings.protectedTab('calendar') ? null : todayBox)));
    sideObserver = new ResizeObserver(() => {
      const dateNav = todayBox.querySelector('.side-date-nav');
      // Compare the normal ribbon footprint with the fixed date controls.
      // The result does not depend on the active style, so resizing cannot oscillate.
      const phoneDateRow = matchMedia('(max-width: 640px)').matches;
      const ordinaryControlsWidth = phoneDateRow ? 146 : 196;
      const ordinaryRibbonWidth = phoneDateRow ? 56 : 64;
      todayBox.classList.toggle('bookmarks-stacked',
        dateNav.clientWidth / 2 + ordinaryControlsWidth / 2 + 8 > dateNav.clientWidth - ordinaryRibbonWidth);
      const frameRect = cardFrame.getBoundingClientRect();
      const bookmarkRect = todayBox.getBoundingClientRect();
      const sideBySide = frameRect.right < bookmarkRect.left;
      if (todayBox.isConnected && sideBySide) {
        const cardStyle = getComputedStyle(cards);
        const columns = Math.max(1, cardStyle.gridTemplateColumns.split(' ').filter(Boolean).length);
        const rows = Math.ceil(sortedCards.length / columns);
        const rowGap = parseFloat(cardStyle.rowGap) || 0;
        const availableHeight = (cardFrame.closest('.home')?.clientHeight || innerHeight) - 56;
        const sparse = rows * 96 + Math.max(0, rows - 1) * rowGap + 28 < availableHeight;
        if (sparse) {
          todayBox.style.maxHeight = '';
          cardFrame.style.height = `${Math.max(200, todayBox.getBoundingClientRect().bottom - frameRect.top)}px`;
        } else {
        // At low browser zoom the viewport is very tall in CSS pixels. End both
        // panels near the last tab instead of stretching empty space to 100vh.
        const lastCard = cards.lastElementChild;
        const cardsBottom = lastCard
          ? lastCard.getBoundingClientRect().bottom + cards.scrollTop - frameRect.top + 14
          : 300;
        const bookmarkOffset = bookmarkRect.top - frameRect.top;
        todayBox.style.maxHeight = `${Math.max(300, cardsBottom - bookmarkOffset)}px`;
        cardFrame.style.height = `${Math.max(200, todayBox.getBoundingClientRect().bottom - frameRect.top)}px`;
        }
      } else if (todayBox.isConnected && matchMedia('(max-width: 260px)').matches) {
        todayBox.style.maxHeight = '';
        cardFrame.style.height = '';
      } else if (todayBox.isConnected && matchMedia('(max-width: 640px)').matches) {
        todayBox.style.maxHeight = '';
        const gap = parseFloat(getComputedStyle(cards).rowGap) || 10;
        const rowHeight = Math.min(180, Math.max(110, cards.clientWidth * .48));
        const count = sortedCards.length;
        const filledHeight = count * rowHeight + Math.max(0, count - 1) * gap + 20;
        const availableHeight = Math.max(360, todayBox.parentElement.getBoundingClientRect().height);
        cardFrame.style.height = `${Math.min(availableHeight, Math.max(200, filledHeight))}px`;
      } else {
        todayBox.style.maxHeight = '';
        cardFrame.style.height = '';
      }
      const width = todayBox.clientWidth, height = todayBox.clientHeight;
      const wide = todayBox.classList.contains('wide-pie');
      // 카드 자체의 크기를 사용한다. 그래프 모양이 바뀌어도 기준 크기는 흔들리지 않는다.
      const ratio = width / Math.max(1, height);
      const diameter = Math.min(width - 32, height - 140);
      const next = diameter < (wide ? 290 : 260) || ratio > (wide ? 1.55 : 1.7);
      if (next !== wide) {
        todayBox.classList.toggle('wide-pie', next);
        if (sideMode === 'pie') drawSide();
      }
    });
    sideObserver.observe(todayBox);
    const checkDayChange = () => {
      if (!root.isConnected || todayStr() === renderedToday) return false;
      if (followToday) selectedDate = new Date();
      App.refresh();
      return true;
    };
    dateListeners = new AbortController();
    window.addEventListener('focus', checkDayChange, { signal: dateListeners.signal });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkDayChange(); }, { signal: dateListeners.signal });
    clockTimer = setInterval(() => {
      if (!root.isConnected) { clearInterval(clockTimer); sideObserver?.disconnect(); return; }
      if (checkDayChange()) return;
      if (sideMode === 'pie' && dateStr(selectedDate) === todayStr()) drawSide();
    }, 60000);
  }
  return { render };
})();

App.registerView('home', { label: '홈', icon: 'home', render: Home.render });

(async function start() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost'))
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  await Store.init();
  await Cloud.init();
  AgentBridge.init();
  Settings.apply();
  if (!Cloud.configured) Timer.init();
  window.addEventListener('hashchange', App.route);
  if (Cloud.ready && !App.current) App.route();
})();
