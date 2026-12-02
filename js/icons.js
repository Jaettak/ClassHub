// 로고와 같은 둥글고 납작한 스타일의 아이콘 (직접 그린 SVG)
const ICONS = {
  study: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="9" y="8" width="46" height="49" rx="11" fill="#6555ca"/><path d="M19 8v49" stroke="#4432a5" stroke-width="6"/><path d="M28 20h18M28 30h14M28 40h18" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="m41 50 10-16 6 4-10 16-7 3z" fill="#ffd675"/></svg>',
  whiteboard: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="8" width="54" height="43" rx="10" fill="#b6c1cd"/><rect x="11" y="14" width="42" height="31" rx="5" fill="#fff"/><path d="M17 36 29 23l9 8 8-7" fill="none" stroke="#92a0ae" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 52h16M32 51v7" stroke="#8593a3" stroke-width="4" stroke-linecap="round"/></svg>',
  school: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M23 5h18v17h16v37H7V22h16Z" fill="#3e91d1"/><path d="M23 5h18v17H23Z" fill="#2873b4"/><path d="M7 22h50" stroke="#1d679f" stroke-width="4"/><circle cx="32" cy="14" r="6" fill="#fff"/><path d="M32 10v4l3 2" fill="none" stroke="#246399" stroke-width="1.7" stroke-linecap="round"/><path d="M26 59V43a6 6 0 0 1 12 0v16" fill="#fff"/><g fill="#dff5ff"><rect x="12" y="29" width="8" height="9" rx="1"/><rect x="44" y="29" width="8" height="9" rx="1"/><rect x="12" y="44" width="8" height="9" rx="1"/><rect x="44" y="44" width="8" height="9" rx="1"/></g></svg>',
  schoolmap: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M5 14q0-5 5-6l14-4 17 6 13-4q5-1 5 5v39q0 4-5 6l-14 4-17-6-13 4q-5 1-5-5Z" fill="#dcb381"/><path d="M23 5v48M41 10v49" fill="none" stroke="#f6e3c8" stroke-width="4"/><path d="M39 32a8 8 0 1 1 16 0c0 6-8 14-8 14s-8-8-8-14Z" fill="#d94745"/><circle cx="47" cy="32" r="2.7" fill="#fff"/></svg>',
  subjects: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="9" y="7" width="46" height="50" rx="11" fill="#b376c6"/><rect x="16" y="16" width="32" height="9" rx="4" fill="#fff"/><rect x="16" y="29" width="32" height="9" rx="4" fill="#f9d4ff"/><rect x="16" y="42" width="23" height="9" rx="4" fill="#fff"/><circle cx="48" cy="47" r="6" fill="#ffd778"/></svg>',
  wrong: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="9" y="5" width="46" height="54" rx="12" fill="#2f6bff"/><path d="M23 5H21A12 12 0 0 0 9 17V47A12 12 0 0 0 21 59H23Z" fill="#1d4fd8"/><rect x="21" y="11" width="29" height="42" rx="8" fill="#fff"/><circle cx="35.5" cy="25" r="6.5" fill="none" stroke="#2eb86a" stroke-width="4.5"/><path d="M29.5 36.5 41.5 48.5M41.5 36.5 29.5 48.5" stroke="#ff7a1a" stroke-width="4.5" stroke-linecap="round"/></svg>',
  timetable: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="9" width="52" height="46" rx="12" fill="#2eb86a"/><path d="M6 21A12 12 0 0 1 18 9H46A12 12 0 0 1 58 21V24H6Z" fill="#1c9a54"/><rect x="12" y="29" width="11" height="10" rx="3.5" fill="#fff"/><rect x="26.5" y="29" width="11" height="10" rx="3.5" fill="#ffd36b"/><rect x="41" y="29" width="11" height="10" rx="3.5" fill="#fff"/><rect x="12" y="42" width="11" height="8" rx="3.5" fill="#fff"/><rect x="26.5" y="42" width="11" height="8" rx="3.5" fill="#fff"/><rect x="41" y="42" width="11" height="8" rx="3.5" fill="#9fd3ff"/></svg>',
  calendar: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="7" y="11" width="50" height="46" rx="12" fill="#ff9a1f"/><path d="M11 24H53V45A8 8 0 0 1 45 53H19A8 8 0 0 1 11 45Z" fill="#fff"/><rect x="18" y="4" width="7" height="14" rx="3.5" fill="#c4600b"/><rect x="39" y="4" width="7" height="14" rx="3.5" fill="#c4600b"/><g fill="#cfd7ea"><circle cx="20" cy="33" r="2.8"/><circle cx="32" cy="33" r="2.8"/><circle cx="44" cy="33" r="2.8"/><circle cx="20" cy="44" r="2.8"/><circle cx="32" cy="44" r="2.8"/></g><circle cx="44" cy="44" r="4.2" fill="#ff9a1f"/></svg>',
  activities: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="8" width="44" height="52" rx="12" fill="#a17bdd"/><rect x="16" y="16" width="32" height="38" rx="7" fill="#fff"/><rect x="22" y="3" width="20" height="12" rx="6" fill="#815db7"/><path d="M21 27 27 33 39 20" fill="none" stroke="#2eb86a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="21" y="39" width="22" height="4" rx="2" fill="#d8dde8"/><rect x="21" y="46" width="15" height="4" rx="2" fill="#d8dde8"/></svg>',
  home: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="13" y="28" width="38" height="31" rx="7" fill="#2f6bff"/><rect x="26" y="40" width="12" height="19" rx="4" fill="#fff"/><path d="M32 5 4.5 28.5A3 3 0 0 0 6.5 34H57.5A3 3 0 0 0 59.5 28.5Z" fill="#ff9a1f"/></svg>',
  grades: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="7" y="7" width="50" height="50" rx="14" fill="#ff6f91"/><rect x="14" y="14" width="36" height="36" rx="9" fill="#fff"/><rect x="19" y="33" width="8" height="12" rx="3" fill="#ffb22e"/><rect x="30" y="26" width="8" height="19" rx="3" fill="#2eb86a"/><rect x="41" y="19" width="6" height="26" rx="3" fill="#2f6bff"/></svg>',
  meals: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="10" width="52" height="46" rx="13" fill="#18bfd1"/><path d="M6 23A13 13 0 0 1 19 10H45A13 13 0 0 1 58 23V25H6Z" fill="#0e9db0"/><rect x="12" y="30" width="18" height="21" rx="6" fill="#fff"/><rect x="34" y="30" width="18" height="10" rx="5" fill="#ffd36b"/><rect x="34" y="42" width="18" height="9" rx="4.5" fill="#8fe3ae"/></svg>',
  notes: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="6" width="48" height="52" rx="13" fill="#ffc93c"/><path d="M36 58V49A9 9 0 0 1 45 40H56Z" fill="#e0a500"/><rect x="16" y="17" width="32" height="5" rx="2.5" fill="#fff"/><rect x="16" y="27" width="32" height="5" rx="2.5" fill="#fff"/><rect x="16" y="37" width="16" height="5" rx="2.5" fill="#fff"/></svg>',
  timer: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="11" y="12" width="42" height="46" rx="14" fill="#64b9eb"/><circle cx="32" cy="35" r="17" fill="#fff"/><path d="M32 23V35L40 40" fill="none" stroke="#307fba" stroke-width="4.5" stroke-linecap="round"/><rect x="25" y="5" width="14" height="9" rx="4" fill="#ffd25b"/><circle cx="32" cy="35" r="3" fill="#388fd0"/></svg>',
  trash: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="17" width="36" height="40" rx="8" fill="#9ca4b0"/><path d="M11 15h42" stroke="#727d8b" stroke-width="6" stroke-linecap="round"/><rect x="24" y="7" width="16" height="8" rx="4" fill="#727d8b"/><path d="M26 27v20M38 27v20" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>',
  settings: '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#8a97b8"><rect x="27.5" y="4" width="9" height="16" rx="3.5"/><rect x="27.5" y="4" width="9" height="16" rx="3.5" transform="rotate(45 32 32)"/><rect x="27.5" y="4" width="9" height="16" rx="3.5" transform="rotate(90 32 32)"/><rect x="27.5" y="4" width="9" height="16" rx="3.5" transform="rotate(135 32 32)"/><rect x="27.5" y="4" width="9" height="16" rx="3.5" transform="rotate(180 32 32)"/><rect x="27.5" y="4" width="9" height="16" rx="3.5" transform="rotate(225 32 32)"/><rect x="27.5" y="4" width="9" height="16" rx="3.5" transform="rotate(270 32 32)"/><rect x="27.5" y="4" width="9" height="16" rx="3.5" transform="rotate(315 32 32)"/><circle cx="32" cy="32" r="21"/></g><circle cx="32" cy="32" r="9" fill="#fff"/></svg>',
  books: '<svg viewBox="200 235 850 610" aria-hidden="true"><defs><clipPath id="ci-b"><rect x="295" y="250" width="725" height="220" rx="62"/></clipPath><clipPath id="ci-g"><rect x="250" y="468" width="730" height="170" rx="52"/></clipPath><clipPath id="ci-o"><rect x="215" y="637" width="823" height="195" rx="62"/></clipPath></defs>' +
    '<g class="bk b3"><g clip-path="url(#ci-o)"><rect x="215" y="637" width="823" height="195" fill="#ff9a1f"/><ellipse cx="300" cy="735" rx="110" ry="110" fill="#ffae1a"/><rect x="318" y="637" width="62" height="195" fill="#ff7a1a"/></g><rect x="628" y="678" width="380" height="117" rx="40" fill="#fff"/><rect x="672" y="713" width="278" height="17" rx="8" fill="#d9dde3"/><rect x="672" y="750" width="278" height="17" rx="8" fill="#d9dde3"/></g>' +
    '<g class="bk b2"><g clip-path="url(#ci-g)"><rect x="250" y="468" width="730" height="170" fill="#27b560"/><ellipse cx="330" cy="553" rx="85" ry="86" fill="#43bf68"/><rect x="345" y="468" width="52" height="170" fill="#1c8a47"/></g><rect x="632" y="505" width="330" height="105" rx="36" fill="#fff"/><rect x="672" y="538" width="236" height="16" rx="8" fill="#d9dde3"/><rect x="672" y="570" width="236" height="16" rx="8" fill="#d9dde3"/></g>' +
    '<g class="bk b1"><g clip-path="url(#ci-b)"><rect x="295" y="250" width="725" height="220" fill="#0a56d6"/><ellipse cx="395" cy="360" rx="100" ry="112" fill="#0a72ff"/></g><rect x="567" y="296" width="440" height="136" rx="42" fill="#fff"/><rect x="612" y="338" width="184" height="20" rx="10" fill="#d9dde3"/><rect x="612" y="381" width="184" height="20" rx="10" fill="#d9dde3"/><path d="M815 343H915V470L865 450 815 470Z" fill="#e53935" stroke="#fff" stroke-width="14" stroke-linejoin="round" paint-order="stroke"/></g></svg>',
};

function icon(name, cls) {
  const s = document.createElement('span');
  s.className = 'ico' + (cls ? ' ' + cls : '');
  s.innerHTML = ICONS[name] || '';
  return s;
}

const DrawTools = (() => {
  const paths = {
    pen: '<path d="m6 24 3-7L23 3l5 5-14 14-8 2Z"/><path d="m19 7 5 5"/>',
    marker: '<path d="m8 21 4-8L22 3l7 7-10 10-8 4-3-3Z"/><path d="M4 28h20"/>',
    select: '<path d="M5 4v22l6-6 5 9 4-2-5-9 8-1Z"/>',
    line: '<path d="M4 27 28 5"/>',
    rect: '<rect x="5" y="7" width="22" height="18" rx="2"/>',
    triangle: '<path d="M16 5 29 26H3Z"/>',
    ellipse: '<ellipse cx="16" cy="16" rx="12" ry="9"/>',
    star: '<path d="m16 3 4 9 10 1-7.5 6.5 2.5 10-9-5.5-9 5.5 2.5-10L2 13l10-1Z"/>',
    text: '<path d="M5 7h22M16 7v19M11 26h10"/>',
    eraser: '<path d="m4 20 13-15 11 10-11 13H9l-5-8Z"/><path d="m11 12 11 11"/>',
    fill: '<path d="m6 13 10-10 12 12-10 10Z"/><path d="M20 25h9M5 27h12"/>',
    eyedropper: '<path d="m8 21 13-13 4 4-13 13H8Z"/><path d="m19 6 3-3 7 7-3 3"/>'
  };
  const labels = { select: '선택', pen: '펜', marker: '마커', line: '직선', rect: '사각형', triangle: '삼각형', ellipse: '타원', star: '별', text: '글자', eraser: '지우개', fill: '채우기', eyedropper: '스포이드' };
  function button(key, onclick) {
    const glyph = h('span', { class: 'draw-tool-icon', 'aria-hidden': 'true' });
    glyph.innerHTML = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;
    return h('button', { type: 'button', class: 'btn tool draw-tool', 'aria-label': labels[key], title: labels[key], onclick }, glyph, h('span', null, labels[key]));
  }
  function openSettings(title, nodes, saveRequired = false) {
    const places = nodes.map((node) => ({ node, parent: node.parentNode, next: node.nextSibling }));
    const inputs = nodes.flatMap((node) => [node, ...node.querySelectorAll('input, select')].filter((item) => item.matches?.('input, select')));
    const initial = inputs.map((input) => ({ input, value: input.value, checked: input.checked }));
    let saved = false;
    const dialog = App.modal({ title, body: h('div', { class: 'draw-settings-dialog' }, nodes),
      footer: saveRequired ? [h('button', { class: 'btn ghost', type: 'button', onclick: () => dialog.close() }, '취소'),
        h('button', { class: 'btn primary', type: 'button', onclick: () => { saved = true; dialog.close(); } }, '저장')] : null,
      onClose: () => {
      if (saveRequired && !saved) initial.forEach(({ input, value, checked }) => {
        input.value = value; if (input.type === 'checkbox') input.checked = checked;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      places.forEach(({ node, parent, next }) => { if (parent) parent.insertBefore(node, next?.parentNode === parent ? next : null); });
    } });
  }
  function actionIcon(name) {
    const paths = {
      trash: '<path d="M5 8h14M9 8V5h6v3M7 8l1 12h8l1-12M10 12v5M14 12v5"/>',
      folder: '<path d="M3 7h7l2 2h9v10H3zM12 11v6m-3-3 3 3 3-3"/>',
      save: '<path d="M4 4h14l3 3v13H4zM8 4v6h9V4M8 20v-7h9v7M14 5v4"/>',
      brush: '<path d="m4 19 11-11 3 3L7 22H4zM14 9l3-3 3 3-3 3M4 15h6"/>',
      canvas: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v4M3 10h4M16 20v-4m5-2h-4"/>',
      guides: '<path d="M3 17 17 3l4 4L7 21zM9 15l2 2m1-5 2 2m1-5 2 2M3 4v6m-2-3h4"/>',
      reset: '<path d="M20 10a8 8 0 1 0 1 5M20 4v6h-6"/>'
    };
    const glyph = sv('svg', { viewBox: '0 0 24 24', class: 'draw-action-icon', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    glyph.innerHTML = paths[name] || '';
    return glyph;
  }
  function rangeNumber(label, input) {
    const number = h('input', { type: 'number', min: input.min, max: input.max, step: input.step || 1, value: input.value, 'aria-label': `${label} 숫자 입력` });
    input.addEventListener('input', () => { number.value = input.value; });
    const update = () => {
      const value = Number(number.value);
      if (!Number.isFinite(value)) return;
      input.value = String(Math.max(Number(input.min), Math.min(Number(input.max), value)));
      number.value = input.value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    number.addEventListener('change', update);
    return h('label', { class: 'creative-color-label draw-range-number' }, label, h('span', { class: 'draw-range-pair' }, input, number));
  }
  function penPreview(colorInput, sizeInput, eraserInput, opacityInput) {
    const penCanvas = h('canvas', { width: 520, height: 90, 'aria-label': '펜 미리보기' });
    const eraserCanvas = h('canvas', { width: 520, height: 90, 'aria-label': '지우개 미리보기' });
    const draw = () => {
      for (const [canvas, size, eraser] of [[penCanvas, sizeInput, false], [eraserCanvas, eraserInput, true]]) {
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = eraser ? '#b8c4d7' : '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath(); ctx.moveTo(36, 45); ctx.lineTo(484, 45);
        ctx.lineCap = 'round'; ctx.lineWidth = Math.max(3, Math.min(52, Number(size.value) * .5));
        ctx.strokeStyle = eraser ? '#fff' : colorInput.value;
        ctx.globalAlpha = eraser ? 1 : Number(opacityInput.value) / 100; ctx.stroke(); ctx.globalAlpha = 1;
      }
    };
    [colorInput, sizeInput, eraserInput, opacityInput].forEach((input) => input.addEventListener('input', draw));
    draw();
    return { el: h('div', { class: 'draw-pen-preview' }, h('b', null, '미리보기'),
      h('span', null, '펜'), penCanvas, h('span', null, '지우개'), eraserCanvas), draw };
  }
  function penIcon(color) {
    const glyph = sv('svg', { viewBox: '0 0 24 24', class: 'draw-action-icon draw-pen-icon', 'aria-hidden': 'true' },
      sv('path', { d: 'm5 16 11-11 3 3L8 19l-4 1z', fill: 'none', stroke: '#23365e', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }),
      sv('path', { d: 'M4 22h16', fill: 'none', stroke: color, 'stroke-width': 2.8, 'stroke-linecap': 'round', 'data-pen-line': '' }));
    return glyph;
  }
  function canvasSettings(width, height, background, apply) {
    const copy = (source) => h('input', { type: source.type, min: source.min, max: source.max, step: source.step, value: source.value });
    const nextWidth = copy(width), nextHeight = copy(height);
    const widthSlider = h('input', { type: 'range', min: width.min || 400, max: width.max || 4000, step: width.step || 100, value: width.value, 'aria-label': '캔버스 너비 조절' });
    const heightSlider = h('input', { type: 'range', min: height.min || 300, max: height.max || 4000, step: height.step || 100, value: height.value, 'aria-label': '캔버스 높이 조절' });
    // Color inputs are enhanced to text controls by h(); cloning their current type loses the picker.
    const nextBackground = h('input', { type: 'color', value: background.value, 'aria-label': '보드 색 선택' });
    const previewPaper = h('div', { class: 'draw-canvas-preview-paper' });
    const previewText = h('span', null);
    const updatePreview = () => {
      const w = Math.max(1, Number(nextWidth.value) || 1), hgt = Math.max(1, Number(nextHeight.value) || 1);
      const factor = Math.min(160 / w, 92 / hgt);
      previewPaper.style.width = `${Math.max(12, Math.round(w * factor))}px`;
      previewPaper.style.height = `${Math.max(12, Math.round(hgt * factor))}px`;
      previewPaper.style.backgroundColor = nextBackground.value;
      previewText.textContent = `${w} × ${hgt} · ${Math.round(w / hgt * 100) / 100}:1`;
    };
    for (const [slider, number] of [[widthSlider, nextWidth], [heightSlider, nextHeight]]) {
      slider.addEventListener('input', () => { number.value = slider.value; updatePreview(); });
      number.addEventListener('input', () => { slider.value = number.value; updatePreview(); });
    }
    nextBackground.addEventListener('input', updatePreview);
    updatePreview();
    const dialog = App.modal({ title: '캔버스 설정', body: h('div', { class: 'draw-canvas-settings' },
      App.field('너비', h('div', { class: 'draw-canvas-size-pair' }, widthSlider, nextWidth)), App.field('높이', h('div', { class: 'draw-canvas-size-pair' }, heightSlider, nextHeight)),
      h('label', { class: 'field draw-board-color-field' }, h('span', { class: 'field-label' }, '보드 색'), nextBackground),
      h('div', { class: 'draw-canvas-preview' }, previewPaper, previewText)),
      footer: [h('button', { class: 'btn primary', type: 'button', onclick: () => {
        width.value = nextWidth.value; height.value = nextHeight.value; background.value = nextBackground.value;
        background.dispatchEvent(new Event('input', { bubbles: true }));
        apply(); dialog.close();
      } }, '설정 적용')] });
  }
  function starPath(ctx, x1, y1, x2, y2) {
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, rx = Math.abs(x2 - x1) / 2, ry = Math.abs(y2 - y1) / 2;
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + i * Math.PI / 5, scale = i % 2 ? .46 : 1;
      const x = cx + Math.cos(angle) * rx * scale, y = cy + Math.sin(angle) * ry * scale;
      if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  function shapePicker(onPick) {
    const choices = ['rect', 'triangle', 'ellipse', 'star'];
    let selected = 'rect';
    const select = (key) => { selected = key; main.firstChild.innerHTML = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`; main.lastChild.textContent = labels[key] + ' ▾'; popup.hidden = true; onPick(key); };
    const popup = h('div', { class: 'draw-shape-menu', hidden: true }, choices.map((key) => button(key, () => select(key))));
    const main = button('rect', () => { popup.hidden = !popup.hidden; });
    main.lastChild.textContent = '도형 ▾';
    return { el: h('div', { class: 'draw-shape-picker' }, main, popup), main, popup, choices, select, selected: () => selected };
  }
  function shapeSettings(shapePicker, compactButton, fillField, fillColorField) {
    const buttons = shapePicker.choices.map((name) => button(name, () => {
      shapePicker.select(name);
      compactButton.querySelector('.draw-compact-glyph').replaceChildren(shapePicker.main.firstChild.firstChild.cloneNode(true));
      buttons.forEach((item, index) => { const active = shapePicker.choices[index] === name; item.classList.toggle('on', active); item.setAttribute('aria-pressed', active ? 'true' : 'false'); });
    }));
    buttons.forEach((item, index) => { const active = shapePicker.choices[index] === shapePicker.selected(); item.classList.toggle('on', active); item.setAttribute('aria-pressed', active ? 'true' : 'false'); });
    return [h('div', { class: 'draw-shape-choices' }, buttons), h('div', { class: 'draw-shape-fill-row' }, fillField, fillColorField)];
  }
  function smoothPath(ctx, points) {
    if (!points.length) return;
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length - 1; i++) {
      const mid = [(points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2];
      ctx.quadraticCurveTo(points[i][0], points[i][1], mid[0], mid[1]);
    }
    if (points.length > 1) ctx.lineTo(...points.at(-1));
    else ctx.lineTo(points[0][0] + .1, points[0][1]);
  }
  function liveSegment(ctx, points, color, width, alpha = 1) {
    if (points.length < 2) return;
    const prev = points.at(-2), now = points.at(-1), before = points.at(-3) || prev;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.globalAlpha = alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    ctx.moveTo((before[0] + prev[0]) / 2, (before[1] + prev[1]) / 2);
    ctx.quadraticCurveTo(prev[0], prev[1], (prev[0] + now[0]) / 2, (prev[1] + now[1]) / 2);
    ctx.stroke(); ctx.restore();
  }
  function floodFill(ctx, x, y, hex, opacity = 1) {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const image = ctx.getImageData(0, 0, w, h), data = image.data, start = (y * w + x) * 4;
    const old = [data[start], data[start + 1], data[start + 2], data[start + 3]];
    const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const next = rgb.map((value, i) => Math.round(old[i] * (1 - opacity) + value * opacity));
    if (next.every((value, i) => value === old[i])) return;
    const same = (p) => data[p] === old[0] && data[p + 1] === old[1] && data[p + 2] === old[2] && data[p + 3] === old[3];
    const seen = new Uint8Array(w * h), queue = [y * w + x];
    seen[y * w + x] = 1;
    const add = (index) => { if (!seen[index]) { seen[index] = 1; queue.push(index); } };
    while (queue.length) {
      const index = queue.pop(), p = index * 4;
      if (!same(p)) continue;
      data[p] = next[0]; data[p + 1] = next[1]; data[p + 2] = next[2]; data[p + 3] = 255;
      const col = index % w, row = Math.floor(index / w);
      if (col > 0) add(index - 1);
      if (col + 1 < w) add(index + 1);
      if (row > 0) add(index - w);
      if (row + 1 < h) add(index + w);
    }
    ctx.putImageData(image, 0, 0);
  }
  function selectionFrame(wrap, canvas, onMove, onRotate, onScale) {
    const move = h('button', { class: 'draw-select-handle move', type: 'button', title: '선택 영역 이동', 'aria-label': '선택 영역 이동' }, '✥');
    const rotate = h('button', { class: 'draw-select-handle rotate', type: 'button', title: '선택 영역 회전', 'aria-label': '선택 영역 회전' }, '↻');
    const scale = h('button', { class: 'draw-select-handle scale', type: 'button', title: '선택 영역 크기 변경', 'aria-label': '선택 영역 크기 변경' }, '↘');
    const frame = h('div', { class: 'draw-select-frame', hidden: true }, move, rotate, scale);
    wrap.append(frame);
    let rect = null, actions = null;
    function show(next) {
      rect = next;
      frame.hidden = !rect;
      if (actions) actions.hidden = !rect;
      if (!rect) return;
      const c = canvas.getBoundingClientRect(), w = wrap.getBoundingClientRect();
      const scaleX = c.width / canvas.width, scaleY = c.height / canvas.height;
      const left = c.left - w.left + wrap.scrollLeft + rect.x * scaleX;
      const top = c.top - w.top + wrap.scrollTop + rect.y * scaleY;
      Object.assign(frame.style, { left: `${left}px`, top: `${top}px`, width: `${rect.w * scaleX}px`, height: `${rect.h * scaleY}px`, transform: `rotate(${rect.angle || 0}rad)` });
      if (actions) {
        const maxLeft = wrap.scrollLeft + wrap.clientWidth - actions.offsetWidth - 8;
        actions.style.left = `${Math.max(wrap.scrollLeft + 8, Math.min(left, maxLeft))}px`;
        actions.style.top = `${top + rect.h * scaleY + 8}px`;
      }
    }
    function bind(handle, kind) {
      handle.addEventListener('pointerdown', (event) => {
        if (!rect) return;
        event.preventDefault(); event.stopPropagation(); handle.setPointerCapture(event.pointerId);
        const start = { ...rect }, sx = event.clientX, sy = event.clientY;
        const c = canvas.getBoundingClientRect(), scaleX = canvas.width / c.width, scaleY = canvas.height / c.height;
        const cx = c.left + (start.x + start.w / 2) / scaleX, cy = c.top + (start.y + start.h / 2) / scaleY;
        const angle0 = Math.atan2(sy - cy, sx - cx);
        const drag = (e) => {
          if (kind === 'move') onMove((e.clientX - sx) * scaleX, (e.clientY - sy) * scaleY, start);
          else if (kind === 'rotate') onRotate(Math.atan2(e.clientY - cy, e.clientX - cx) - angle0, start);
          else onScale?.((e.clientX - sx) * scaleX, (e.clientY - sy) * scaleY, start);
        };
        const end = () => { handle.removeEventListener('pointermove', drag); handle.removeEventListener('pointerup', end); handle.removeEventListener('pointercancel', end); };
        handle.addEventListener('pointermove', drag); handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
      });
    }
    bind(move, 'move'); bind(rotate, 'rotate'); bind(scale, 'scale');
    const onResize = () => { if (frame.isConnected && rect) show(rect); else if (!frame.isConnected) window.removeEventListener('resize', onResize); };
    window.addEventListener('resize', onResize);
    return { show, hide: () => show(null), setActions: (element) => { actions = element; wrap.append(element); show(rect); } };
  }
  function zoomControls(wrap, canvas) {
    let zoom = 1, pinch = null;
    const label = h('span', { class: 'draw-zoom-value' }, '100%');
    const apply = () => {
      const style = getComputedStyle(wrap);
      const usable = wrap.clientWidth - parseFloat(style.paddingLeft || 0) - parseFloat(style.paddingRight || 0) - 2;
      const base = Math.min(Math.max(1, usable), canvas.width || 1100);
      canvas.style.maxWidth = 'none';
      const displayWidth = Math.round(base * zoom);
      canvas.style.width = `${displayWidth}px`;
      const displayHeight = displayWidth * (canvas.height || 1) / (canvas.width || 1);
      const verticalSpace = wrap.clientHeight - parseFloat(style.paddingTop || 0) - parseFloat(style.paddingBottom || 0);
      canvas.style.marginTop = `${Math.max(0, Math.round((verticalSpace - displayHeight) / 2))}px`;
      label.textContent = `${Math.round(zoom * 100)}%`;
      wrap.dispatchEvent(new Event('draw-zoom-change'));
    };
    const set = (value) => { zoom = Math.max(.5, Math.min(3, Math.round(value * 100) / 100)); apply(); };
    const distance = (touches) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
    wrap.addEventListener('touchstart', (e) => { if (e.touches.length === 2) pinch = { distance: distance(e.touches), zoom }; }, { passive: true });
    wrap.addEventListener('touchmove', (e) => { if (pinch && e.touches.length === 2) { e.preventDefault(); set(pinch.zoom * distance(e.touches) / pinch.distance); } }, { passive: false });
    wrap.addEventListener('touchend', (e) => { if (e.touches.length < 2) pinch = null; }, { passive: true });
    const observer = new ResizeObserver(() => { if (wrap.isConnected) apply(); else observer.disconnect(); });
    observer.observe(wrap);
    requestAnimationFrame(apply);
    return h('div', { class: 'draw-zoom-controls', role: 'group', 'aria-label': '그림 확대 축소' },
      h('button', { class: 'btn', type: 'button', 'aria-label': '그림 축소', onclick: () => set(zoom - .25) }, '−'), label,
      h('button', { class: 'btn', type: 'button', 'aria-label': '그림 확대', onclick: () => set(zoom + .25) }, '+'));
  }
  function drawWithSymmetry(ctx, symmetry, render) {
    render();
    if (!symmetry) return;
    const { x, y, angle, fold } = symmetry;
    const reflect = () => { ctx.translate(x, y); ctx.rotate(angle); ctx.scale(-1, 1); ctx.rotate(-angle); ctx.translate(-x, -y); };
    ctx.save(); reflect(); render(); ctx.restore();
    if (fold === 4) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI); ctx.translate(-x, -y); render(); reflect(); render(); ctx.restore();
    }
  }
  function guideControls(wrap, canvas) {
    let rulerOn = false, symmetryOn = false;
    const rulerAngle = h('input', { type: 'range', min: 0, max: 180, value: 0, 'aria-label': '자 각도' });
    const symmetryAngle = h('input', { type: 'range', min: -90, max: 90, value: 0, 'aria-label': '대칭축 각도' });
    const axisX = h('input', { type: 'range', min: 0, max: 100, value: 50, 'aria-label': '대칭축 가로 위치' });
    const axisY = h('input', { type: 'range', min: 0, max: 100, value: 50, 'aria-label': '대칭축 세로 위치' });
    const fold = h('select', { 'aria-label': '대칭 방식' }, h('option', { value: 2 }, '좌우 대칭'), h('option', { value: 4 }, '4분할 대칭'));
    const ruler = h('div', { class: 'draw-ruler-guide', hidden: true });
    const axis = h('div', { class: 'draw-symmetry-guide', hidden: true });
    const axisHandle = h('button', { class: 'draw-symmetry-handle', type: 'button', 'aria-label': '대칭축 중심 이동', hidden: true });
    const guideLayer = h('div', { class: 'draw-guide-layer' }, ruler, axis, axisHandle);
    wrap.append(guideLayer);
    const rulerButton = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', onclick: () => { rulerOn = !rulerOn; rulerButton.classList.toggle('on', rulerOn); rulerButton.setAttribute('aria-pressed', rulerOn); update(); } }, '자');
    const symmetryButton = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', onclick: () => { symmetryOn = !symmetryOn; symmetryButton.classList.toggle('on', symmetryOn); symmetryButton.setAttribute('aria-pressed', symmetryOn); update(); } }, '대칭');
    const rulerFields = h('div', { class: 'draw-guide-field' }, h('label', null, '각도', rulerAngle), h('output', { class: 'draw-guide-angle' }, '0°'));
    const rulerReset = h('button', { class: 'btn draw-guide-reset', type: 'button', title: '자 초기화', 'aria-label': '자 초기화', onclick: () => { rulerAngle.value = 0; update(); } }, actionIcon('reset'));
    rulerFields.append(rulerReset);
    const symmetryFields = h('div', { class: 'draw-guide-fields' }, h('label', null, '축 각도', symmetryAngle), fold);
    const symmetryReset = h('button', { class: 'btn draw-guide-reset', type: 'button', title: '대칭축 초기화', 'aria-label': '대칭축 초기화', onclick: () => { symmetryAngle.value = 0; axisX.value = 50; axisY.value = 50; fold.value = 2; update(); } }, actionIcon('reset'));
    symmetryFields.append(symmetryReset);
    function update() {
      const c = { width: canvas.offsetWidth, height: canvas.offsetHeight };
      const left = canvas.offsetLeft, top = canvas.offsetTop;
      ruler.hidden = !rulerOn; axis.hidden = !symmetryOn; axisHandle.hidden = !symmetryOn;
      rulerFields.classList.toggle('is-disabled', !rulerOn); symmetryFields.classList.toggle('is-disabled', !symmetryOn);
      rulerAngle.disabled = rulerReset.disabled = !rulerOn;
      [symmetryAngle, axisX, axisY, fold, symmetryReset].forEach((control) => { control.disabled = !symmetryOn; });
      Object.assign(guideLayer.style, { left: `${left}px`, top: `${top}px`, width: `${c.width}px`, height: `${c.height}px` });
      const diameter = Math.ceil(Math.hypot(c.width, c.height) * 2);
      Object.assign(ruler.style, { left: `${(c.width - diameter) / 2}px`, top: `${(c.height - diameter) / 2}px`, width: `${diameter}px`, height: `${diameter}px`, transform: `rotate(${rulerAngle.value}deg)` });
      const x = c.width * Number(axisX.value) / 100, y = c.height * Number(axisY.value) / 100;
      Object.assign(axis.style, { left: `${x - 1}px`, top: `${y - diameter / 2}px`, height: `${diameter}px`, transform: `rotate(${symmetryAngle.value}deg)` });
      Object.assign(axisHandle.style, { left: `${x}px`, top: `${y}px` });
      axis.classList.toggle('fourfold', Number(fold.value) === 4);
      rulerFields.querySelector('output').textContent = `${rulerAngle.value}°`;
    }
    [rulerAngle, symmetryAngle, axisX, axisY, fold].forEach((input) => input.addEventListener('input', update));
    axisHandle.addEventListener('pointerdown', (event) => { event.preventDefault(); axisHandle.setPointerCapture(event.pointerId); });
    axisHandle.addEventListener('pointermove', (event) => {
      if (!axisHandle.hasPointerCapture(event.pointerId)) return;
      event.preventDefault();
      const rect = guideLayer.getBoundingClientRect();
      axisX.value = Math.round(Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100)));
      axisY.value = Math.round(Math.max(0, Math.min(100, (event.clientY - rect.top) / rect.height * 100)));
      update();
    });
    const observer = new ResizeObserver(() => { if (wrap.isConnected) update(); else observer.disconnect(); }); observer.observe(wrap); observer.observe(canvas);
    wrap.addEventListener('draw-zoom-change', update);
    requestAnimationFrame(update);
    const el = h('div', { class: 'draw-guide-controls' }, rulerButton, rulerFields, symmetryButton, symmetryFields);
    const open = (kind) => {
      const rows = kind === 'ruler' ? [[rulerButton, rulerFields]] : kind === 'symmetry' ? [[symmetryButton, symmetryFields]] : [[rulerButton, rulerFields], [symmetryButton, symmetryFields]];
      const controls = rows.flat();
      App.modal({ title: kind === 'ruler' ? '자 설정' : kind === 'symmetry' ? '대칭 설정' : '자·대칭 설정', wide: true,
        body: h('div', { class: 'draw-guide-dialog' }, rows.map(([button, fields]) => h('div', { class: 'draw-guide-row' }, button, fields))),
        onClose: () => el.append(...controls) });
    };
    return { el, open,
      project(start, point) { if (!rulerOn) return point; const a = Number(rulerAngle.value) * Math.PI / 180, dx = point[0] - start[0], dy = point[1] - start[1], length = dx * Math.cos(a) + dy * Math.sin(a); return [start[0] + length * Math.cos(a), start[1] + length * Math.sin(a)]; },
      symmetry() { return symmetryOn ? { x: canvas.width * Number(axisX.value) / 100, y: canvas.height * Number(axisY.value) / 100, angle: Number(symmetryAngle.value) * Math.PI / 180, fold: Number(fold.value) } : null; },
      rulerOn: () => rulerOn };
  }
  return { button, labels, shapePicker, shapeSettings, openSettings, actionIcon, penIcon, rangeNumber, penPreview, canvasSettings, starPath, smoothPath, liveSegment, floodFill, selectionFrame, zoomControls, drawWithSymmetry, guideControls };
})();
