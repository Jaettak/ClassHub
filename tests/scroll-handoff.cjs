const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
const start = source.indexOf('// 안쪽 목록에서 시작한 관성은');
const end = source.indexOf('// 주요 선택 동작마다', start);
assert(start >= 0 && end > start);

const handlers = {};
let clock = 0;
let nextFrame = 1;
const frames = new Map();
class Scroller {
  constructor(limit, parentElement = null) {
    this.limit = limit;
    this.parentElement = parentElement;
    this.clientHeight = 100;
    this.scrollHeight = limit + 100;
    this._scrollTop = 0;
    this.isConnected = true;
  }
  get scrollTop() { return this._scrollTop; }
  set scrollTop(value) { this._scrollTop = Math.max(0, Math.min(this.limit, value)); }
  closest() { return null; }
}
const body = { classList: { contains: () => false } };
const page = new Scroller(3000);
const document = {
  body, scrollingElement: page, hidden: false,
  addEventListener(name, callback) { handlers[name] = callback; },
};
vm.runInNewContext(source.slice(start, end), {
  document, Element: Scroller, performance: { now: () => clock },
  getComputedStyle: () => ({ overflowY: 'auto' }),
  requestAnimationFrame(callback) { const id = nextFrame++; frames.set(id, callback); return id; },
  cancelAnimationFrame(id) { frames.delete(id); },
  window: { scrollBy: (_, distance) => { page.scrollTop += distance; } },
});
const inner = new Scroller(100, body);
inner.scrollTop = 80;
let prevented = false;
handlers.wheel({ target: inner, deltaY: 40, deltaX: 0, deltaMode: 0, ctrlKey: false,
  cancelable: true, defaultPrevented: false, preventDefault() { prevented = true; } });
assert.equal(prevented, true);
assert.equal(inner.scrollTop, 100);
assert.equal(page.scrollTop, 20);

inner.scrollTop = 10;
page.scrollTop = 0;
clock = 100;
handlers.touchstart({ target: inner, touches: [{ clientX: 0, clientY: 100 }] });
clock = 116;
handlers.touchmove({ target: inner, touches: [{ clientX: 0, clientY: 50 }], cancelable: true,
  defaultPrevented: false, preventDefault() {} });
clock = 132;
handlers.touchmove({ target: inner, touches: [{ clientX: 0, clientY: 0 }], cancelable: true,
  defaultPrevented: false, preventDefault() {} });
assert.equal(inner.scrollTop, 100);
assert.equal(page.scrollTop, 10);
clock = 140;
handlers.touchend({ touches: [] });
assert.equal(frames.size, 1, 'a fast swipe should continue after release');
for (let i = 0; i < 200 && frames.size; i++) {
  clock += 16;
  const pending = [...frames.values()];
  frames.clear();
  pending.forEach((callback) => callback(clock));
}
assert.equal(page.scrollTop, 10, 'released-finger momentum must not reach the outer page');
assert.equal(inner.scrollTop, 100, 'momentum should stop at the inner edge');
assert.equal(frames.size, 0, 'momentum should eventually stop');
inner.scrollTop = 100;
page.scrollTop = 10;
clock += 100;
handlers.touchstart({ target: inner, touches: [{ clientX: 0, clientY: 100 }] });
clock += 16;
handlers.touchmove({ target: inner, touches: [{ clientX: 0, clientY: 50 }], cancelable: true,
  defaultPrevented: false, preventDefault() {} });
const pageAtRelease = page.scrollTop;
clock += 8;
handlers.touchend({ touches: [] });
for (let i = 0; i < 200 && frames.size; i++) {
  clock += 16;
  const pending = [...frames.values()];
  frames.clear();
  pending.forEach((callback) => callback(clock));
}
assert(page.scrollTop > pageAtRelease, 'a swipe that starts at the inner edge should keep outer-page momentum');
assert.equal(inner.scrollTop, 100);
const pageAfterForward = page.scrollTop;
handlers.wheel({ target: inner, deltaY: -150, deltaX: 0, deltaMode: 0, ctrlKey: false,
  cancelable: true, defaultPrevented: false, preventDefault() {} });
assert.equal(inner.scrollTop, 0);
assert(page.scrollTop < pageAfterForward, 'reverse wheel scroll should hand back to the page');
const pageAfterReverse = page.scrollTop;
handlers.wheel({ target: inner, deltaY: 160, deltaX: 0, deltaMode: 0, ctrlKey: false,
  cancelable: true, defaultPrevented: false, preventDefault() {} });
assert.equal(inner.scrollTop, 100);
assert(page.scrollTop > pageAfterReverse, 'the next forward wheel scroll should hand off again');
clock += 100;
handlers.touchstart({ target: inner, touches: [{ clientX: 0, clientY: 20 }] });
clock += 16;
handlers.touchmove({ target: inner, touches: [{ clientX: 0, clientY: 220 }], cancelable: true,
  defaultPrevented: false, preventDefault() {} });
assert.equal(inner.scrollTop, 0);
assert(page.scrollTop < pageAfterReverse + 60, 'a reverse touch gesture should hand off without lifting a finger');
console.log('scroll-handoff: ok');
