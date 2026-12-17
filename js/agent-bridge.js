// 같은 컴퓨터에서 실행한 연결 프로그램의 계획을 로그인 계정에 저장한다.
const AgentBridge = (() => {
  const ENDPOINT = 'http://127.0.0.1:41786';
  let busy = false, timer = null;
  const storageKey = () => `classhub:agent-bridge:${Cloud.user?.uid || ''}`;
  const token = () => Cloud.user ? sessionStorage.getItem(storageKey()) || '' : '';
  async function request(path, method = 'GET', value, auth = '') {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(ENDPOINT + path, {
        method, signal: controller.signal, credentials: 'omit',
        headers: { 'Content-Type': 'application/json', ...(auth ? { 'X-ClassHub-App': auth } : {}) },
        ...(value === undefined ? {} : { body: JSON.stringify(value) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || '연결 프로그램에서 요청을 처리하지 못했어요.');
      return result;
    } finally { clearTimeout(timeout); }
  }
  function save(job) {
    if (Settings.locked('notes') || Settings.locked('calendar')) throw new Error('메모 또는 일정 잠금을 먼저 해제해 주세요.');
    const plan = ClassHubAgentPlan.normalize(job.plan);
    const stamp = Date.now();
    const notes = Store.get('notes', []), events = Store.get('events', []);
    let noteCount = 0, eventCount = 0;
    plan.items.forEach((item, index) => {
      const id = `agent-${job.id}-${index}`;
      if (item.kind === 'note') {
        if (notes.some((row) => row.id === id)) return;
        notes.unshift({ id, title: item.title, body: item.body, subject: item.subject,
          date: item.date, dateEnd: '', dates: [], folderId: '', images: [],
          color: item.subject ? colorFor(item.subject) : '#fff4b8',
          subjectColorMode: item.subject ? 'subject' : 'custom',
          pinned: false, createdAt: stamp, updatedAt: stamp });
        noteCount++;
      } else {
        if (events.some((row) => row.id === id)) return;
        events.push({ id, title: item.title, memo: item.body, subject: item.subject,
          date: item.date, start: item.start, end: item.end,
          color: item.subject ? colorFor(item.subject) : '#ff9f2e',
          colorSource: item.subject ? 'subject' : 'custom',
          checkable: true, done: false });
        eventCount++;
      }
    });
    if (noteCount) Store.set('notes', notes);
    if (eventCount) Store.set('events', events);
    if (noteCount || eventCount) {
      App.toast(`AI 계획을 저장했어요: 메모 ${noteCount}개 · 일정 ${eventCount}개`);
      if (!document.body.classList.contains('modal-open') && ['home', 'notes', 'calendar'].includes(App.current)) App.refresh();
    }
  }
  async function poll() {
    if (busy || !Cloud.user || !Cloud.ready || !token()) return;
    busy = true;
    const uid = Cloud.user.uid, currentToken = token();
    try {
      const { job } = await request('/next', 'GET', undefined, currentToken);
      if (job && Cloud.user?.uid === uid && token() === currentToken) {
        try {
          save(job);
          await request('/ack', 'POST', { id: job.id, status: 'saved' }, currentToken);
        } catch (error) {
          await request('/ack', 'POST', { id: job.id, status: 'failed', error: error.message }, currentToken);
          App.toast('AI 계획을 저장하지 못했어요: ' + error.message);
        }
      }
    } catch (error) {
      if (error.message === '연결이 만료됐어요.') sessionStorage.removeItem(storageKey());
      // 연결 프로그램을 종료했을 수 있으므로 앱의 나머지 기능은 그대로 둔다.
    }
    finally { busy = false; }
  }
  function settingsSection() {
    const status = h('p', { class: 'muted' }, token() ? '이 컴퓨터의 연결 프로그램과 연결됨' : '연결되지 않음');
    const code = h('input', { type: 'text', inputMode: 'numeric', maxLength: 6, placeholder: '연결 번호 6자리', 'aria-label': '연결 번호' });
    const connect = h('button', { class: 'btn', type: 'button', onclick: async () => {
      if (!Cloud.user || !Cloud.ready) return App.toast('먼저 ClassHub에 로그인해 주세요.');
      if (!/^\d{6}$/.test(code.value.trim())) return App.toast('연결 번호 6자리를 입력해 주세요.');
      connect.disabled = true;
      try {
        const result = await request('/pair', 'POST', { code: code.value.trim(), uid: Cloud.user.uid });
        sessionStorage.setItem(storageKey(), result.token);
        code.value = '';
        status.textContent = '이 컴퓨터의 연결 프로그램과 연결됨';
        App.toast('연결됐어요. 요청한 계획을 메모와 일정에 저장할 수 있어요.');
        poll();
      } catch (error) { App.toast('연결 실패: ' + (error.name === 'AbortError' ? '연결 프로그램을 확인해 주세요.' : error.message)); }
      finally { connect.disabled = false; }
    } }, '연결');
    const disconnect = h('button', { class: 'btn ghost', type: 'button', onclick: () => {
      sessionStorage.removeItem(storageKey());
      status.textContent = '연결되지 않음';
      App.toast('이 브라우저의 연결을 끊었어요.');
    } }, '연결 끊기');
    return h('section', { class: 'set-sec' }, h('h4', null, 'AI 계획 연결'),
      h('p', { class: 'hint' }, '이 컴퓨터에서 연결 프로그램을 실행하고 번호를 입력하세요. 연결 중에는 요청한 메모·일정이 이 로그인 계정에 자동 저장됩니다.'),
      status, h('div', { class: 'set-row agent-bridge-controls' }, code, connect, disconnect));
  }
  function init() { if (!timer) timer = setInterval(poll, 2200); }
  return { init, settingsSection };
})();
