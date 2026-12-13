// 과목별 필기와 자유 화이트보드. 그림은 현재 기기에 저장한다.
const Creative = (() => {
  let backHandler = null;
  let whiteboardScreen = 'entry', studyScreen = 'entry';
  let whiteboardEditingId = null, studyEditingId = null;
  function board(root, key, afterSave = () => {}) {
    const canvas = h('canvas', { class: 'creative-canvas', width: 2000, height: matchMedia('(max-width: 640px)').matches ? 2000 : 1200 });
    const ctx = canvas.getContext('2d');
    const color = h('input', { type: 'color', value: '#000000', 'aria-label': '펜 색' });
    const background = h('input', { type: 'color', value: '#ffffff', 'aria-label': '배경 색' });
    const size = h('input', { type: 'range', min: 2, max: 100, value: 8, 'aria-label': '펜 굵기' });
    const eraserSize = h('input', { type: 'range', min: 2, max: 200, value: 30, 'aria-label': '지우개 굵기' });
    const shapeFill = h('input', { type: 'checkbox', 'aria-label': '도형 채우기' });
    const shapeFillColor = h('input', { type: 'color', value: '#000000', 'aria-label': '도형 채울 색' });
    const opacity = h('input', { type: 'range', min: 5, max: 100, value: 100, 'aria-label': '펜 불투명도' });
    const boardWidth = h('input', { type: 'number', min: 400, max: 4000, step: 100, value: canvas.width, 'aria-label': '그림 너비' });
    const boardHeight = h('input', { type: 'number', min: 300, max: 4000, step: 100, value: canvas.height, 'aria-label': '그림 높이' });
    let mode = '펜';
    const modeButtons = {};
    const compactButtons = {};
    let compactShapeButton;
    const shapePicker = DrawTools.shapePicker((key) => setMode(key));
    function setMode(key) {
      mode = DrawTools.labels[key];
      Object.entries(modeButtons).forEach(([name, button]) => button.classList.toggle('on', name === key));
      Object.entries(compactButtons).forEach(([name, button]) => button.classList.toggle('on', name === key));
      shapePicker.main.classList.toggle('on', shapePicker.choices.includes(key));
      compactShapeButton?.classList.toggle('on', shapePicker.choices.includes(key));
      canvas.style.cursor = key === 'select' ? 'default' : 'crosshair';
      if (key !== 'select') { selection = null; selectedPatch = null; frame.hide(); }
    }
    for (const key of Object.keys(DrawTools.labels).filter((key) => !shapePicker.choices.includes(key))) modeButtons[key] = DrawTools.button(key, () => setMode(key));
    modeButtons.pen.classList.add('on');
    let strokes = [], active = null, undone = [], clearPending = false, selection = null, clipboard = null, selectedPatch = null;
    let pages = [], pageIndex = 0;
    const images = new Map();
    let fillCache = null, fillCount = 0, fillTail = null, fillBackground = '';
    const invalidateFill = () => { fillCache = null; fillCount = 0; fillTail = null; };
    const rememberFill = (count, tail) => {
      if (!fillCache || fillCache.width !== canvas.width || fillCache.height !== canvas.height) fillCache = document.createElement('canvas');
      fillCache.width = canvas.width; fillCache.height = canvas.height;
      fillCache.getContext('2d').drawImage(canvas, 0, 0);
      fillCount = count; fillTail = tail; fillBackground = background.value;
    };
    const draw = (showSelection = true) => {
      const cached = fillCache && fillCache.width === canvas.width && fillCache.height === canvas.height && fillBackground === background.value && strokes[fillCount - 1] === fillTail;
      if (cached) ctx.drawImage(fillCache, 0, 0);
      else { ctx.fillStyle = background.value; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      const rendered = strokes.concat(active ? [active] : []);
      for (let i = cached ? fillCount : 0; i < rendered.length; i++) {
        const s = rendered[i];
        const [a, b] = [s.points[0], s.points.at(-1)]; if (!a || !b) continue;
        if (s.tool === '채우기') { DrawTools.floodFill(ctx, a[0], a[1], s.color, s.alpha ?? 1); if (i < strokes.length) rememberFill(i + 1, s); continue; }
        DrawTools.drawWithSymmetry(ctx, s.symmetry, () => {
        if (s.tool === '덮기') { ctx.fillStyle = background.value; ctx.fillRect(a[0], a[1], b[0], b[1]); return; }
        if (s.tool === '붙이기') {
          if (!images.has(s.data)) { const image = new Image(); images.set(s.data, image); image.onload = () => { invalidateFill(); draw(); }; image.src = s.data; }
          const image = images.get(s.data); if (image.complete && image.naturalWidth) {
            ctx.save(); ctx.translate(a[0] + b[0] / 2, a[1] + b[1] / 2); ctx.rotate(s.angle || 0); ctx.drawImage(image, -b[0] / 2, -b[1] / 2, b[0], b[1]); ctx.restore();
          }
          return;
        }
        if (s.tool === '글자') { ctx.fillStyle = s.color; const font = Math.max(16, s.size * 5); ctx.font = `bold ${font}px sans-serif`; s.text.split('\n').forEach((line, i) => ctx.fillText(line, a[0], a[1] + i * font * 1.3)); return; }
        ctx.strokeStyle = s.tool === '지우개' ? background.value : s.color;
        ctx.globalAlpha = s.alpha ?? (s.tool === '마커' ? .3 : 1);
        ctx.lineWidth = s.size; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
        if (['펜', '마커', '지우개'].includes(s.tool)) DrawTools.smoothPath(ctx, s.points);
        if (s.tool === '직선') { ctx.moveTo(...a); ctx.lineTo(...b); }
        if (s.tool === '사각형') ctx.rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
        if (s.tool === '삼각형') { ctx.moveTo((a[0] + b[0]) / 2, a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(a[0], b[1]); ctx.closePath(); }
        if (s.tool === '타원') ctx.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(.1, Math.abs(a[0] - b[0]) / 2), Math.max(.1, Math.abs(a[1] - b[1]) / 2), 0, 0, Math.PI * 2);
        if (s.tool === '별') DrawTools.starPath(ctx, a[0], a[1], b[0], b[1]);
        if (s.filled && ['사각형', '삼각형', '타원', '별'].includes(s.tool)) { ctx.fillStyle = s.fillColor || s.color; ctx.fill(); }
        else ctx.stroke();
        ctx.globalAlpha = 1;
        });
      }
      if (showSelection && selection?.start) { ctx.save(); ctx.setLineDash([10, 6]); ctx.strokeStyle = '#2874e4'; ctx.lineWidth = 2; ctx.strokeRect(selection.x, selection.y, selection.w, selection.h); ctx.restore(); }
    };
    let pendingDraw = 0;
    const scheduleDraw = () => {
      if (pendingDraw) return;
      pendingDraw = requestAnimationFrame(() => { pendingDraw = 0; draw(); });
    };
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]; };
    const wrap = h('div', { class: 'creative-wrap' }, canvas);
    const guides = DrawTools.guideControls(wrap, canvas);
    const touchPointers = new Set();
    const capture = () => {
      if (!selection) return null;
      if (selectedPatch) return { data: selectedPatch.data, width: selectedPatch.points[1][0], height: selectedPatch.points[1][1] };
      draw(false);
      const copy = document.createElement('canvas'); copy.width = Math.ceil(selection.w); copy.height = Math.ceil(selection.h);
      copy.getContext('2d').drawImage(canvas, selection.x, selection.y, selection.w, selection.h, 0, 0, copy.width, copy.height);
      return { data: copy.toDataURL('image/png'), width: copy.width, height: copy.height };
    };
    const promote = () => {
      if (selectedPatch) return selectedPatch;
      const copied = capture(); if (!copied) return null;
      const group = uid();
      invalidateFill();
      strokes.push({ tool: '덮기', points: [[selection.x, selection.y], [selection.w, selection.h]], group });
      selectedPatch = { tool: '붙이기', data: copied.data, points: [[selection.x, selection.y], [copied.width, copied.height]], angle: 0, group };
      strokes.push(selectedPatch); undone = []; return selectedPatch;
    };
    const frame = DrawTools.selectionFrame(wrap, canvas,
      (dx, dy, start) => { const patch = promote(); if (!patch) return; patch.points[0] = [start.x + dx, start.y + dy]; selection = { ...start, x: patch.points[0][0], y: patch.points[0][1] }; draw(); frame.show(selection); },
      (angle, start) => { const patch = promote(); if (!patch) return; patch.angle = (start.angle || 0) + angle; selection = { ...start, angle: patch.angle }; draw(); frame.show(selection); },
      (dw, dh, start) => { const patch = promote(); if (!patch) return; patch.points[1] = [Math.max(10, start.w + dw), Math.max(10, start.h + dh)]; selection = { ...start, w: patch.points[1][0], h: patch.points[1][1] }; draw(); frame.show(selection); });
    const selectButton = (label, action) => h('button', { class: 'btn', type: 'button', onclick: () => {
      if (action === 'paste') {
        if (!clipboard) return App.toast('먼저 영역을 복사하세요.');
        const x = selection ? selection.x + 24 : (canvas.width - clipboard.width) / 2;
        const y = selection ? selection.y + 24 : (canvas.height - clipboard.height) / 2;
        selectedPatch = { tool: '붙이기', data: clipboard.data, points: [[x, y], [clipboard.width, clipboard.height]], angle: 0 };
        strokes.push(selectedPatch); selection = { x, y, w: clipboard.width, h: clipboard.height, angle: 0 };
        undone = []; setMode('select'); draw(); frame.show(selection); return;
      }
      if (!selection || selection.w < 2 || selection.h < 2) return App.toast('먼저 영역을 드래그해 선택하세요.');
      if (action === 'copy' || action === 'cut') clipboard = capture();
      if (action === 'cut' || action === 'delete') {
        invalidateFill();
        if (selectedPatch) strokes = strokes.filter((stroke) => stroke !== selectedPatch);
        else strokes.push({ tool: '덮기', points: [[selection.x, selection.y], [selection.w, selection.h]] });
        selectedPatch = null; undone = []; draw();
        if (action === 'delete') { selection = null; frame.hide(); } else frame.show(selection);
      } else App.toast('영역을 복사했어요. 붙여넣기를 누르세요.');
    } }, label);
    const selectionActions = h('div', { class: 'draw-selection-actions', hidden: true }, selectButton('복사', 'copy'), selectButton('붙여넣기', 'paste'), selectButton('잘라내기', 'cut'), selectButton('선택 삭제', 'delete'));
    frame.setActions(selectionActions);
    const resizeBoard = () => {
      const w = Math.max(400, Math.min(4000, Number(boardWidth.value) || canvas.width));
      const h = Math.max(300, Math.min(4000, Number(boardHeight.value) || canvas.height));
      if (w === canvas.width && h === canvas.height) return;
      const sx = w / canvas.width, sy = h / canvas.height;
      strokes = strokes.map((stroke) => ({ ...stroke, ...(Number.isFinite(stroke.size) ? { size: stroke.size * Math.min(sx, sy) } : {}), points: stroke.points.map(([x, y]) => [x * sx, y * sy]) }));
      canvas.width = w; canvas.height = h; boardWidth.value = w; boardHeight.value = h;
      invalidateFill(); selection = null; selectedPatch = null; frame.hide(); undone = []; draw();
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') { touchPointers.add(e.pointerId); if (touchPointers.size > 1) { active = null; selection = null; frame.hide(); draw(); return; } }
      if (mode === '선택') { const [x, y] = pos(e); selectedPatch = null; selection = { x, y, w: 0, h: 0, start: [x, y] }; frame.hide(); canvas.setPointerCapture(e.pointerId); draw(); return; }
      selection = null; selectedPatch = null; frame.hide();
      if (mode === '스포이드') { draw(false); const [x, y] = pos(e), pixel = ctx.getImageData(Math.max(0, Math.min(canvas.width - 1, Math.floor(x))), Math.max(0, Math.min(canvas.height - 1, Math.floor(y))), 1, 1).data; color.value = '#' + [...pixel].slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join(''); setMode('pen'); return; }
      if (mode === '채우기') { strokes.push({ tool: '채우기', color: color.value, alpha: Number(opacity.value) / 100, points: [pos(e)] }); undone = []; draw(); return; }
      if (mode === '글자') {
        const point = pos(e), r = canvas.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
        const input = h('textarea', { class: 'creative-text', rows: 2, placeholder: '글자를 입력하세요' });
        input.style.left = `${r.left - wr.left + e.clientX - r.left}px`;
        input.style.top = `${r.top - wr.top + e.clientY - r.top}px`;
        input.addEventListener('blur', () => { const value = input.value.trim(); input.remove(); if (value) { strokes.push({ tool: '글자', color: color.value, size: Number(size.value), points: [point], text: value }); undone = []; draw(); } });
        wrap.append(input); input.focus(); return;
      }
      active = { tool: mode, color: color.value, size: Number(mode === '지우개' ? eraserSize.value : size.value), filled: shapeFill.checked, fillColor: shapeFillColor.value, alpha: Number(opacity.value) / 100 * (mode === '마커' ? .3 : 1), symmetry: guides.symmetry(), points: [pos(e)] }; canvas.setPointerCapture(e.pointerId); draw();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (touchPointers.size > 1) return;
      if (mode === '선택' && selection?.start) { const [x, y] = pos(e), [sx, sy] = selection.start; Object.assign(selection, { x: Math.min(x, sx), y: Math.min(y, sy), w: Math.abs(x - sx), h: Math.abs(y - sy) }); scheduleDraw(); return; }
      if (!active) return;
      if (guides.rulerOn() && ['펜', '마커'].includes(active.tool)) {
        active.points.push(guides.project(active.points[0], pos(e)));
        scheduleDraw();
        return;
      }
      if (['펜', '마커', '지우개'].includes(active.tool)) {
        active.points.push(pos(e));
        if (active.symmetry) scheduleDraw(); else DrawTools.liveSegment(ctx, active.points, active.tool === '지우개' ? background.value : active.color, active.size, active.alpha);
      } else { active.points[1] = pos(e); scheduleDraw(); }
    });
    canvas.addEventListener('pointerup', (e) => { touchPointers.delete(e.pointerId); if (selection?.start) { delete selection.start; if (selection.w < 2 || selection.h < 2) { selection = null; frame.hide(); } else frame.show(selection); draw(); } });
    canvas.addEventListener('pointerup', () => { if (!active) return; strokes.push(active); undone = []; active = null; draw(); });
    canvas.addEventListener('pointercancel', (e) => { touchPointers.delete(e.pointerId); active = null; selection = null; draw(); });
    const readyImage = async () => { await Promise.all([...images.values()].map((image) => image.decode().catch(() => {}))); draw(false); };
    const pageNumber = h('input', { type: 'number', min: 1, value: 1, 'aria-label': '이동할 페이지 번호' });
    const pageCount = h('span', { class: 'creative-page-count' }, '/ 1');
    const updatePageLabel = () => { pageNumber.value = pageIndex + 1; pageNumber.max = pages.length; pageCount.textContent = `/ ${pages.length}`; };
    const snapshotPage = () => { pages[pageIndex] = { strokes: JSON.parse(JSON.stringify(strokes)), background: background.value, pixelWidth: canvas.width, pixelHeight: canvas.height }; };
    const restorePage = (index, keepCurrent = true) => {
      if (index < 0 || index >= pages.length || index === pageIndex && keepCurrent) return;
      if (keepCurrent) snapshotPage();
      pageIndex = index;
      const page = pages[index];
      canvas.width = page.pixelWidth || 2000; canvas.height = page.pixelHeight || 1200;
      boardWidth.value = canvas.width; boardHeight.value = canvas.height;
      strokes = JSON.parse(JSON.stringify(page.strokes || [])); background.value = page.background || '#ffffff';
      active = null; undone = []; clearPending = false; selection = null; selectedPatch = null; frame.hide(); invalidateFill();
      updatePageLabel();
      draw();
    };
    const pageBar = h('div', { class: 'creative-page-bar' },
      h('button', { class: 'btn', type: 'button', 'aria-label': '이전 페이지', onclick: () => restorePage(pageIndex - 1) }, '‹'),
      h('label', null, h('span', { class: 'creative-page-label' }, '페이지'), pageNumber, pageCount),
      h('button', { class: 'btn', type: 'button', 'aria-label': '다음 페이지', onclick: () => restorePage(pageIndex + 1) }, '›'),
      h('button', { class: 'btn primary', type: 'button', onclick: () => {
        snapshotPage(); pages.push({ strokes: [], background: background.value, pixelWidth: canvas.width, pixelHeight: canvas.height });
        restorePage(pages.length - 1, false);
      } }, '＋ 페이지'));
    pageNumber.addEventListener('change', () => { const target = Number(pageNumber.value) - 1; restorePage(target); updatePageLabel(); });
    const save = async (quiet = false) => {
      snapshotPage(); await readyImage();
      await Store.putImg(key, { data: canvas.toDataURL('image/png'), strokes, background: background.value, pixelWidth: canvas.width, pixelHeight: canvas.height, pages, activePage: pageIndex });
      afterSave(); if (!quiet) App.toast('그림을 이 기기에 저장했어요.');
    };
    const load = async () => {
      const old = await Store.getImg(key);
      if (old?.pages?.length) pages = old.pages;
      else if (old?.strokes) {
        const scale = old.pixelWidth ? 1 : canvas.width / 1100;
        pages = [{ strokes: scale === 1 ? old.strokes : old.strokes.map((stroke) => ({ ...stroke,
          size: Number.isFinite(stroke.size) ? stroke.size * scale : stroke.size,
          points: (stroke.points || []).map(([x, y]) => [x * scale, y * scale]) })),
          background: old.background || '#ffffff', pixelWidth: old.pixelWidth || canvas.width, pixelHeight: old.pixelHeight || canvas.height }];
      }
      else if (old?.data) pages = [{ strokes: [{ tool: '붙이기', data: old.data, points: [[0, 0], [canvas.width, canvas.height]] }], background: '#ffffff', pixelWidth: canvas.width, pixelHeight: canvas.height }];
      else pages = [{ strokes: [], background: '#ffffff', pixelWidth: canvas.width, pixelHeight: canvas.height }];
      restorePage(Math.max(0, Math.min(pages.length - 1, Number(old?.activePage) || 0)), false);
    };
    const fullButton = h('button', { class: 'btn creative-full-button', type: 'button', 'aria-label': '캔버스 전체보기', title: '캔버스 전체보기', onclick: () => {
      root.classList.toggle('creative-fullscreen');
      const full = root.classList.contains('creative-fullscreen');
      fullButton.setAttribute('aria-label', full ? '전체보기 닫기' : '캔버스 전체보기');
      fullButton.textContent = full ? '⤡' : '⤢';
    } }, '⤢');
    const colorField = h('label', { class: 'creative-color-label' }, '펜 색', color);
    const sizeField = DrawTools.rangeNumber('펜 굵기', size);
    const eraserSizeField = DrawTools.rangeNumber('지우개 굵기', eraserSize);
    const fillField = h('label', { class: 'creative-shape-fill' }, shapeFill, '도형 채우기');
    const fillColorField = h('label', { class: 'creative-color-label draw-fill-color' }, '채울 색', shapeFillColor);
    const opacityField = h('label', { class: 'creative-color-label' }, '불투명도', opacity);
    const backgroundField = h('label', { class: 'creative-color-label' }, '보드 색', background);
    const widthField = h('label', { class: 'creative-size-label' }, '너비', boardWidth);
    const heightField = h('label', { class: 'creative-size-label' }, '높이', boardHeight);
    const applySize = h('button', { class: 'btn', type: 'button', onclick: resizeBoard }, '크기 적용');
    const undo = h('button', { class: 'btn', type: 'button', 'aria-label': '이전', title: '이전', onclick: () => { if (clearPending && undone.at(-1)?.clear) { strokes = undone.at(-1).clear.slice(); clearPending = false; } else if (strokes.length) { const last = strokes.pop(), batch = [last]; if (last.group && strokes.at(-1)?.group === last.group) batch.unshift(strokes.pop()); undone.push(batch); selection = null; selectedPatch = null; frame.hide(); } draw(); } }, '↶');
    const redo = h('button', { class: 'btn', type: 'button', 'aria-label': '이후', title: '이후', onclick: () => { if (undone.length) { const next = undone.pop(); if (next.clear) { strokes = []; clearPending = false; } else strokes.push(...next); } draw(); } }, '↷');
    const clear = h('button', { class: 'btn ghost', type: 'button', onclick: () => { if (!strokes.length) return; undone = [{ clear: strokes.slice() }]; clearPending = true; strokes = []; selection = null; selectedPatch = null; frame.hide(); draw(); } }, '모두 지우기');
    const download = h('button', { class: 'btn', type: 'button', onclick: async () => { await readyImage(); App.download('ClassHub-그림.png', canvas.toDataURL('image/png')); } }, 'PNG 받기');
    const zoom = DrawTools.zoomControls(wrap, canvas);
    const normalToolRow = h('div', { class: 'draw-toolbar-row' }, h('div', { class: 'draw-tool-buttons' }, Object.values(modeButtons), shapePicker.el), zoom);
    const normalTools = h('div', { class: 'creative-tools draw-legacy-tools' }, normalToolRow,
      h('div', { class: 'draw-toolbar-row' }, guides.el),
      h('div', { class: 'draw-toolbar-row' }, colorField, sizeField, fillField, opacityField, backgroundField, widthField, heightField, applySize),
      h('div', { class: 'draw-toolbar-row' }, undo, redo, clear, key.startsWith('study-') ? null : h('button', { class: 'btn primary', type: 'button', onclick: () => save() }, '그림 저장'), download));
    const small = (label, glyph, action) => h('button', { class: 'btn draw-compact-btn', type: 'button', title: label, 'aria-label': label, onclick: action },
      h('span', { class: 'draw-compact-glyph' }, glyph), h('span', { class: 'draw-compact-label' }, label));
    const shapeOptions = () => DrawTools.openSettings('도형', DrawTools.shapeSettings(shapePicker, compactShapeButton, fillField, fillColorField));
    const compactToolbar = h('div', { class: 'draw-compact-toolbar' });
    const compactZoomSlot = h('div', { class: 'draw-compact-zoom' });
    compactShapeButton = small('도형', shapePicker.main.firstChild.firstChild.cloneNode(true), shapeOptions);
    const penPreview = DrawTools.penPreview(color, size, eraserSize, opacity);
    const penColorButton = small('펜 설정', DrawTools.penIcon(color.value), () => {
      penPreview.draw(); DrawTools.openSettings('펜 설정', [colorField, sizeField, eraserSizeField, opacityField, penPreview.el], true);
    });
    color.addEventListener('input', () => { penColorButton.querySelector('[data-pen-line]').setAttribute('stroke', color.value); });
    ['select', 'pen', 'marker', 'line', 'text', 'eraser', 'fill', 'eyedropper'].forEach((name) => { compactButtons[name] = DrawTools.button(name, () => setMode(name)); compactToolbar.append(compactButtons[name]); });
    compactButtons.pen.classList.add('on');
    compactToolbar.append(
      compactShapeButton,
      penColorButton,
      small('자·대칭', DrawTools.actionIcon('guides'), () => guides.open('both')),
      small('캔버스 설정', DrawTools.actionIcon('canvas'), () => DrawTools.canvasSettings(boardWidth, boardHeight, background, resizeBoard)), compactZoomSlot,
      small('되돌리기', '↶', () => undo.click()), small('다시 실행', '↷', () => redo.click()),
      small('모두 지우기', DrawTools.actionIcon('trash'), () => clear.click()),
      small('PNG 받기', DrawTools.actionIcon('folder'), () => download.click()));
    if (!key.startsWith('study-')) compactToolbar.append(small('그림 저장', DrawTools.actionIcon('save'), () => save()));
    compactZoomSlot.append(zoom);
    compactToolbar.append(fullButton);
    root.append(normalTools, compactToolbar, wrap,
      h('div', { class: 'creative-canvas-footer' }, pageBar));
    background.addEventListener('input', () => { invalidateFill(); draw(); });
    load();
    return { save };
  }
  function whiteboard(root) {
    const list = () => Store.get('whiteboards', []);
    const saveList = (items) => Store.set('whiteboards', items);
    const area = h('div', { hidden: true });
    const entry = h('div', { class: 'creative-entry' });
    let deleteAll;
    const enter = () => { entry.hidden = true; area.hidden = false; backHandler = () => { whiteboardScreen = 'entry'; area.hidden = true; entry.hidden = false; deleteAll.hidden = true; backHandler = null; }; };
    const back = h('button', { class: 'btn ghost', type: 'button', onclick: () => backHandler?.() }, '← 선택 화면');
    const saved = h('div', { class: 'study-list' });
    const showSaved = () => {
      whiteboardScreen = 'saved';
      deleteAll.hidden = false;
      area.replaceChildren(back, saved);
      saved.replaceChildren(...list().filter((item) => !item.deletedAt).map((item) => {
        const content = h('div', { class: 'saved-board-content' });
        const details = h('details', { class: 'panel saved-board', onclick: (event) => {
          if (!event.target.closest('summary, button, a, input')) details.open = !details.open;
        }, ontoggle: async () => {
          if (details.open && !content.childElementCount) {
            const image = await Store.getImg('board-' + item.id);
            content.append(image?.data ? h('img', { class: 'saved-board-image', src: image.data, alt: `${item.title} 그림` }) : h('p', { class: 'muted' }, '저장된 그림이 없어요.'),
              h('button', { class: 'btn primary', type: 'button', onclick: () => open(item) }, '수정'),
              h('button', { class: 'btn danger', type: 'button', onclick: () => { saveList(list().map((x) => x.id === item.id ? { ...x, deletedAt: Date.now() } : x)); showSaved(); } }, '휴지통'));
          }
        } }, h('summary', null, item.title), content);
        return details;
      }));
    };
    const open = (item = null) => {
      whiteboardScreen = 'editor';
      deleteAll.hidden = true;
      const id = item?.id || uid();
      whiteboardEditingId = id;
      const title = h('input', { type: 'text', value: item?.title || '', placeholder: '보드 이름' });
      const drawing = h('div');
      area.replaceChildren(back, App.field('이름', title), drawing);
      board(drawing, 'board-' + id, () => { saveList([{ id, title: title.value.trim() || '이름 없는 보드', updatedAt: Date.now() }, ...list().filter((x) => x.id !== id)]); });
    };
    const openTrash = () => {
      const deleted = list().filter((item) => item.deletedAt);
      const m = App.modal({ title: '화이트보드 휴지통', body: deleted.length ? h('div', { class: 'creative-trash-list' }, deleted.map((item) => h('div', { class: 'creative-trash-row' },
        h('b', null, item.title),
        h('button', { class: 'btn', type: 'button', onclick: () => { saveList(list().map((x) => x.id === item.id ? { ...x, deletedAt: null } : x)); m.close(); showSaved(); openTrash(); } }, '복원'),
        h('button', { class: 'btn danger', type: 'button', onclick: async () => { if (!await App.confirm('영구 삭제할까요?')) return; await Store.delImg('board-' + item.id); saveList(list().filter((x) => x.id !== item.id)); m.close(); openTrash(); } }, '영구 삭제')))) : h('p', { class: 'muted' }, '휴지통이 비어 있어요.'),
        footer: deleted.length ? [h('button', { class: 'btn danger', type: 'button', onclick: async () => { if (!await App.confirm('휴지통을 비울까요?')) return; for (const item of deleted) await Store.delImg('board-' + item.id); saveList(list().filter((x) => !x.deletedAt)); m.close(); openTrash(); } }, '휴지통 비우기')] : null });
    };
    deleteAll = h('button', { class: 'btn ghost', type: 'button', hidden: true, onclick: async () => {
        const count = list().filter((item) => !item.deletedAt).length;
        if (!count || !await App.confirm(`보드 ${count}개를 모두 휴지통으로 옮길까요?`)) return;
        saveList(list().map((item) => item.deletedAt ? item : { ...item, deletedAt: Date.now() })); showSaved();
      } }, '전체 삭제');
    root.append(h('section', { class: 'panel' }, h('div', { class: 'title-row' }, h('h1', { class: 'page-title' }, '화이트보드'),
      h('div', { class: 'creative-title-actions' }, deleteAll, h('button', { class: 'trash-icon-btn', type: 'button', title: '화이트보드 휴지통', 'aria-label': '화이트보드 휴지통', onclick: openTrash }, icon('trash')))),
      entry, area));
    entry.append(
      h('button', { class: 'creative-entry-card', type: 'button', onclick: () => { enter(); showSaved(); } }, icon('whiteboard'), h('b', null, '저장한 보드'), h('span', null, '그림을 다시 열고 관리해요.')),
      h('button', { class: 'creative-entry-card', type: 'button', onclick: () => { enter(); open(); } }, icon('whiteboard'), h('b', null, '새 보드'), h('span', null, '빈 보드에서 바로 시작해요.')));
    if (whiteboardScreen === 'saved') { enter(); showSaved(); }
    else if (whiteboardScreen === 'editor') { enter(); open(list().find((item) => item.id === whiteboardEditingId && !item.deletedAt) || null); }
  }
  function study(root) {
    const pages = () => Store.get('studyPages', []);
    const savePages = (items) => Store.set('studyPages', items);
    const list = h('div', { class: 'study-list study-saved-list' });
    const editor = h('div', { class: 'study-editor' });
    const entry = h('div', { class: 'creative-entry' });
    let deleteAll;
    const returnToEntry = () => { studyScreen = 'entry'; list.hidden = true; editor.hidden = true; entry.hidden = false; deleteAll.hidden = true; backHandler = null; };
    const back = h('button', { class: 'btn ghost', type: 'button', onclick: returnToEntry }, '← 선택 화면');
    const listBack = h('button', { class: 'btn ghost', type: 'button', onclick: returnToEntry }, '← 선택 화면');
    const draw = () => {
      const groups = new Map();
      pages().filter((p) => !p.deletedAt).forEach((p) => {
        const subject = p.subject || '미분류', unit = p.unit || '단원 없음';
        if (!groups.has(subject)) groups.set(subject, new Map());
        if (!groups.get(subject).has(unit)) groups.get(subject).set(unit, []);
        groups.get(subject).get(unit).push(p);
      });
      list.replaceChildren(listBack, ...[...groups].map(([subject, units]) => h('details', { class: 'study-group' },
        h('summary', null, subject), [...units].map(([unit, items]) => h('details', { class: 'study-unit' },
          h('summary', null, unit), items.map((p) => h('button', { class: 'btn', type: 'button', onclick: async () => {
            const image = await Store.getImg('study-' + p.id);
            const dialog = App.modal({ title: p.title, body: [h('p', null, `${p.subject || '미분류'} · ${p.unit || '단원 없음'}`),
              h('p', { class: 'study-read-body' }, p.body || ''), image?.data ? h('img', { class: 'saved-board-image', src: image.data, alt: `${p.title} 그림` }) : null],
              footer: [
                h('button', { class: 'btn danger', type: 'button', onclick: async () => {
                  if (!await App.confirm('이 필기를 휴지통으로 옮길까요?')) return;
                  savePages(pages().map((item) => item.id === p.id ? { ...item, deletedAt: Date.now() } : item));
                  dialog.close(); draw();
                } }, '휴지통'),
                h('button', { class: 'btn primary', type: 'button', onclick: () => { dialog.close(); open(p); } }, '수정')
              ] });
          } }, p.title)))))));
    };
    const open = (page = null) => {
      studyScreen = 'editor';
      deleteAll.hidden = true;
      list.hidden = true; editor.hidden = false; entry.hidden = true; backHandler = returnToEntry;
      const id = page?.id || uid();
      studyEditingId = id;
      const subject = h('input', { type: 'text', value: page?.subject || '', placeholder: '과목 이름' });
      const subjectChoice = h('button', { class: 'btn', type: 'button', onclick: () => Subjects.choose(subject.value, (name) => { subject.value = name; subjectChoice.textContent = name; }) }, subject.value || '과목 선택');
      const unit = h('input', { type: 'text', value: page?.unit || '', placeholder: '단원' });
      const title = h('input', { type: 'text', value: page?.title || '', placeholder: '제목' });
      const body = h('textarea', { rows: 12, placeholder: '필기 내용을 입력하세요', value: page?.body || '' });
      const drawing = h('div');
      let boardEditor;
      editor.replaceChildren(back, h('div', { class: 'row3' }, App.field('과목', h('div', { class: 'study-subject-controls' }, subjectChoice)), App.field('단원', unit), App.field('제목', title)), App.field('내용', body),
        h('div', { class: 'set-row study-save-row' }, h('button', { class: 'btn primary', type: 'button', onclick: async () => {
          if (!subject.value.trim() || !title.value.trim()) return App.toast('과목과 제목을 입력해 주세요.');
          await boardEditor.save(true);
          savePages([{ id, subject: subject.value.trim(), unit: unit.value.trim(), title: title.value.trim(), body: body.value, updatedAt: Date.now() }, ...pages().filter((p) => p.id !== id)]);
          draw(); App.toast('필기를 저장했어요.');
        } }, '필기 저장'), page ? h('button', { class: 'btn danger', type: 'button', onclick: () => { studyScreen = 'saved'; savePages(pages().map((p) => p.id === id ? { ...p, deletedAt: Date.now() } : p)); editor.replaceChildren(); editor.hidden = true; list.hidden = false; draw(); } }, '휴지통') : null),
        h('h3', null, '그림 필기'), drawing);
      boardEditor = board(drawing, 'study-' + id);
      editor.append(editor.querySelector('.study-save-row'));
    };
    const savedView = () => { studyScreen = 'saved'; editor.replaceChildren(); editor.hidden = true; entry.hidden = true; list.hidden = false; deleteAll.hidden = false; backHandler = returnToEntry; draw(); };
    const openTrash = () => {
      const deleted = pages().filter((p) => p.deletedAt);
      const m = App.modal({ title: '필기 휴지통', body: deleted.length ? h('div', { class: 'creative-trash-list' }, deleted.map((p) => h('div', { class: 'creative-trash-row' }, h('b', null, p.title),
        h('button', { class: 'btn', type: 'button', onclick: () => { savePages(pages().map((x) => x.id === p.id ? { ...x, deletedAt: null } : x)); m.close(); draw(); openTrash(); } }, '복원'),
        h('button', { class: 'btn danger', type: 'button', onclick: async () => { if (!await App.confirm('영구 삭제할까요?')) return; await Store.delImg('study-' + p.id); savePages(pages().filter((x) => x.id !== p.id)); m.close(); draw(); openTrash(); } }, '영구 삭제')))) : h('p', { class: 'muted' }, '휴지통이 비어 있어요.'),
        footer: deleted.length ? [h('button', { class: 'btn danger', type: 'button', onclick: async () => { if (!await App.confirm('휴지통을 비울까요?')) return; for (const p of deleted) await Store.delImg('study-' + p.id); savePages(pages().filter((p) => !p.deletedAt)); m.close(); draw(); openTrash(); } }, '휴지통 비우기')] : null });
    };
    deleteAll = h('button', { class: 'btn ghost', type: 'button', hidden: true, onclick: async () => {
        const count = pages().filter((page) => !page.deletedAt).length;
        if (!count || !await App.confirm(`필기 ${count}개를 모두 휴지통으로 옮길까요?`)) return;
        savePages(pages().map((page) => page.deletedAt ? page : { ...page, deletedAt: Date.now() })); draw();
      } }, '전체 삭제');
    root.append(h('section', { class: 'panel' }, h('div', { class: 'title-row' }, h('h1', { class: 'page-title' }, '필기 공간'),
      h('div', { class: 'creative-title-actions' }, deleteAll, h('button', { class: 'trash-icon-btn', type: 'button', title: '필기 휴지통', 'aria-label': '필기 휴지통', onclick: openTrash }, icon('trash')))),
      entry, list, editor));
    entry.append(
      h('button', { class: 'creative-entry-card', type: 'button', onclick: savedView }, icon('study'), h('b', null, '저장한 필기'), h('span', null, '과목과 단원별로 찾아봐요.')),
      h('button', { class: 'creative-entry-card', type: 'button', onclick: () => { entry.hidden = true; list.hidden = true; editor.hidden = false; open(); } }, icon('study'), h('b', null, '새 필기'), h('span', null, '글과 그림으로 정리해요.')));
    list.hidden = true; editor.hidden = true;
    draw();
    if (studyScreen === 'saved') savedView();
    else if (studyScreen === 'editor') open(pages().find((page) => page.id === studyEditingId && !page.deletedAt) || null);
  }
  return { whiteboard, study, back: () => { if (!backHandler) return false; backHandler(); return true; }, resetBack: () => { backHandler = null; whiteboardScreen = 'entry'; studyScreen = 'entry'; } };
})();
App.registerView('whiteboard', { label: '화이트보드', icon: 'whiteboard', render: Creative.whiteboard });
App.registerView('study', { label: '필기 공간', icon: 'study', render: Creative.study });
