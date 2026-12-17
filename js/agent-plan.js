// ClassHub와 로컬 연결 프로그램이 함께 쓰는 메모·일정 입력 형식.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ClassHubAgentPlan = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const text = (value, limit) => String(value ?? '').trim().slice(0, limit);
  const validDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  };
  const validTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value || '');
  function normalize(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('계획은 객체여야 해요.');
    if (!Array.isArray(input.items) || !input.items.length || input.items.length > 50) throw new Error('한 번에 1~50개 항목을 보내 주세요.');
    const items = input.items.map((source, index) => {
      if (!source || typeof source !== 'object' || Array.isArray(source)) throw new Error(`${index + 1}번째 항목을 확인해 주세요.`);
      const kind = source.kind;
      if (kind !== 'note' && kind !== 'event') throw new Error(`${index + 1}번째 항목의 종류는 note 또는 event여야 해요.`);
      const title = text(source.title, 80), body = text(source.body, 5000);
      const subject = text(source.subject, 80), date = text(source.date, 32);
      if (source.date && !validDate(date)) throw new Error(`${index + 1}번째 날짜를 확인해 주세요.`);
      if (kind === 'note') {
        if (!title && !body) throw new Error(`${index + 1}번째 메모의 제목이나 내용이 필요해요.`);
        return { kind, title, body, subject, date };
      }
      const start = text(source.start, 16), end = text(source.end, 16);
      if (!title || !validDate(date) || !validTime(start) || !validTime(end) || end <= start)
        throw new Error(`${index + 1}번째 일정의 제목·날짜·시작·종료 시각을 확인해 주세요.`);
      return { kind, title, body, subject, date, start, end };
    });
    return { version: 1, items };
  }
  return { normalize };
});
