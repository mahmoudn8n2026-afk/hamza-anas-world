/**
 * Standalone Drawing & Coloring Studio (المرسم الحر والتلوين).
 * Supports freehand drawing, brush sizes, 12-color palette, eraser, fun stamps,
 * guided step-by-step templates + coloring overlay, undo, PNG download, and local gallery.
 */

const TEMPLATES = [
  {
    id: 'house',
    title: 'بيت جميل 🏠',
    steps: [
      'M22 48 H78 V84 H22 Z',
      'M16 48 L50 18 L84 48 Z',
      'M43 84 V60 H57 V84',
      'M29 56 H38 V65 H29 Z',
      'M62 56 H71 V65 H62 Z'
    ]
  },
  {
    id: 'sun_cloud',
    title: 'شمس وسحابة ☀️',
    steps: [
      'M32 34 m-14 0 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0',
      'M32 12 V17 M32 51 V56 M10 34 H15 M49 34 H54 M17 19 L21 23 M43 45 L47 49 M47 19 L43 23 M21 45 L17 49',
      'M45 68 H78 A10 10 0 0 0 76 49 A13 13 0 0 0 51 47 A10 10 0 0 0 45 68 Z'
    ]
  },
  {
    id: 'rocket',
    title: 'صاروخ الفضاء 🚀',
    steps: [
      'M50 14 C64 28 66 52 62 70 H38 C34 52 36 28 50 14 Z',
      'M38 56 L24 72 L38 70 Z',
      'M62 56 L76 72 L62 70 Z',
      'M50 42 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0',
      'M43 70 L50 86 L57 70'
    ]
  },
  {
    id: 'butterfly',
    title: 'فراشة ملونة 🦋',
    steps: [
      'M50 30 V74',
      'M46 28 Q38 16 34 18 M54 28 Q62 16 66 18',
      'M48 36 C26 18 14 36 24 52 C30 60 44 54 48 48',
      'M52 36 C74 18 86 36 76 52 C70 60 56 54 52 48',
      'M48 52 C28 56 22 76 36 80 C44 82 48 70 48 60',
      'M52 52 C72 56 78 76 64 80 C56 82 52 70 52 60'
    ]
  },
  {
    id: 'fish',
    title: 'سمكة في البحر 🐟',
    steps: [
      'M24 50 C34 30 64 30 74 50 C64 70 34 70 24 50 Z',
      'M74 50 L90 36 V64 Z',
      'M38 46 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0',
      'M44 33 L52 22 L58 34',
      'M16 78 Q30 72 44 78 T72 78 T92 78'
    ]
  },
  {
    id: 'tree',
    title: 'شجرة خضراء 🌳',
    steps: [
      'M44 56 V86 H56 V56',
      'M50 18 C32 18 22 32 26 46 C22 56 34 64 50 62 C66 64 78 56 74 46 C78 32 68 18 50 18 Z',
      'M38 38 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0',
      'M60 42 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0',
      'M48 28 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0'
    ]
  },
  {
    id: 'flower',
    title: 'زهرة الربيع 🌸',
    steps: [
      'M50 48 V86',
      'M50 70 Q34 62 32 72 Q40 78 50 72',
      'M50 40 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0',
      'M50 22 A9 9 0 1 1 50 40 A9 9 0 1 1 50 22 M34 34 A9 9 0 1 1 44 46 M66 34 A9 9 0 1 1 56 46 M36 52 A9 9 0 1 1 48 48 M64 52 A9 9 0 1 1 52 48'
    ]
  },
  {
    id: 'car',
    title: 'سيارة سريعة 🚗',
    steps: [
      'M16 58 H84 V72 H16 Z',
      'M28 58 L36 40 H64 L74 58',
      'M32 72 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0',
      'M68 72 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0',
      'M40 44 H48 V56 H34 Z M52 44 H62 L68 56 H52 Z'
    ]
  }
];

const COLORS = [
  '#193a39', '#e53935', '#fb8c00', '#fdd835',
  '#43a047', '#00acc1', '#1e88e5', '#8e24aa',
  '#ec407a', '#8d6e63', '#78909c', '#ffffff'
];

const STAMPS = ['⭐', '❤️', '🌸', '🦋', '🚀', '🌞', '🌳', '🐱'];

const CSS = `
.ds{margin:auto;max-width:48rem;width:100%;color:#173e40;text-align:center}
.ds h2{margin:.2rem 0 .4rem}
.ds-bar{display:flex;gap:.4rem;justify-content:center;align-items:center;flex-wrap:wrap;margin:.45rem 0}
.ds button,.ds select{min-width:44px;min-height:44px;border-radius:14px;padding:.4rem .75rem;font:inherit;color:#164847;background:#fff9e9;border:2px solid #b4d2c5;cursor:pointer}
.ds button[aria-pressed=true]{background:#165b55;color:#fff;border-color:#165b55}
.ds-swatch{width:38px!important;min-width:38px!important;height:38px;min-height:38px!important;border-radius:50%!important;padding:0!important;border:3px solid #d5e2dc!important}
.ds-swatch[aria-pressed=true]{transform:scale(1.16);border-color:#173e40!important;box-shadow:0 0 0 2px #fff}
.ds-stage{margin:.4rem auto;width:min(100%,52vh,460px);aspect-ratio:1;position:relative;background:#fffdf6;border:3px solid #d3b178;border-radius:22px;overflow:hidden;touch-action:none;box-shadow:0 8px 24px rgba(23,62,64,.08)}
.ds-stage canvas,.ds-stage svg{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.ds-stage svg{pointer-events:none}
.ds-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:.6rem;margin-top:.8rem}
.ds-card{background:#fffdf6;border:2px solid #c9ddd3;border-radius:14px;padding:.4rem;display:flex;flex-direction:column;gap:.35rem;align-items:center}
.ds-card img{width:100%;aspect-ratio:1;object-fit:contain;border-radius:10px;background:#fff}
.ds-primary{background:#156354!important;color:#fff!important;border-color:#156354!important}
`;

const STORAGE_KEY_PREFIX = 'brothers.drawing.gallery.';

function loadGallery(child) {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_PREFIX + child) || '[]');
  } catch {
    return [];
  }
}

function saveGallery(child, items) {
  try {
    localStorage.setItem(STORAGE_KEY_PREFIX + child, JSON.stringify(items.slice(0, 12)));
    return true;
  } catch {
    return false;
  }
}

export function drawingStudio(ctx) {
  const child = ctx.child || 'hamza';
  const root = ctx.root;
  root.replaceChildren();

  const el = (tag, text = '', cls = '') => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };

  const wrap = el('section', '', 'ds');
  wrap.dir = 'rtl';
  wrap.append(el('style', CSS), el('h2', '🎨 مَرْسَمُ الْإِبْدَاعِ وَالتَّلْوِينِ'));
  root.append(wrap);

  let mode = 'free'; // 'free' | 'template' | 'guided'
  let color = COLORS[0];
  let brushSize = 10;
  let activeStamp = '';
  let templateIdx = 0;
  let guidedStep = 1;
  const history = [];

  const modeBar = el('div', '', 'ds-bar');
  const templateBar = el('div', '', 'ds-bar');
  const colorBar = el('div', '', 'ds-bar');
  const toolBar = el('div', '', 'ds-bar');
  const status = el('p', 'اختر لونًا وابدأ الرسم بإصبعك أو القلم!');
  status.setAttribute('aria-live', 'polite');

  const stage = el('div', '', 'ds-stage');
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 720;
  canvas.setAttribute('aria-label', 'لوحة الرسم الحر والتلوين');
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#fffdf6';
  pen.fillRect(0, 0, canvas.width, canvas.height);

  const svgns = 'http://www.w3.org/2000/svg';
  const overlay = document.createElementNS(svgns, 'svg');
  overlay.setAttribute('viewBox', '0 0 100 100');
  overlay.setAttribute('aria-hidden', 'true');
  stage.append(canvas, overlay);

  const actionBar = el('div', '', 'ds-bar');
  const galleryWrap = el('div', '', 'ds-gallery');

  wrap.append(modeBar, templateBar, colorBar, toolBar, stage, status, actionBar, galleryWrap);

  function pushHistory() {
    if (history.length >= 20) history.shift();
    history.push(pen.getImageData(0, 0, canvas.width, canvas.height));
  }

  function renderOverlay() {
    overlay.replaceChildren();
    if (mode === 'free') {
      templateBar.hidden = true;
      return;
    }
    templateBar.hidden = false;
    const tpl = TEMPLATES[templateIdx];
    const limit = mode === 'guided' ? guidedStep : tpl.steps.length;
    tpl.steps.forEach((d, idx) => {
      if (idx >= limit) return;
      const p = document.createElementNS(svgns, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', mode === 'guided' && idx === limit - 1 ? '#e06d2c' : '#1b3d3b');
      p.setAttribute('stroke-width', mode === 'guided' && idx === limit - 1 ? '2.4' : '1.8');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      if (mode === 'guided' && idx === limit - 1) p.setAttribute('stroke-dasharray', '3 2');
      overlay.append(p);
    });
  }

  // Mode buttons
  const modeBtns = {};
  for (const [id, label] of [['free', '🖌️ رسم حر'], ['template', '🖍️ تلوين قالب'], ['guided', '✏️ رسم موجّه']]) {
    const b = el('button', label);
    b.type = 'button';
    b.onclick = () => {
      mode = id;
      guidedStep = 1;
      for (const [k, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(k === mode));
      renderOverlay();
      status.textContent = mode === 'free'
        ? 'ارسم ما تحب بحرية!'
        : mode === 'template'
          ? 'لوّن داخل الشكل، واضغط «التالي» لتغيير القالب.'
          : 'اتبع الخط المتقطع خطوة بخطوة واضغط «الخطوة التالية».';
    };
    b.setAttribute('aria-pressed', String(id === mode));
    modeBtns[id] = b;
    modeBar.append(b);
  }

  // Template controls
  const tplSelect = document.createElement('select');
  tplSelect.setAttribute('aria-label', 'اختر قالب الرسم');
  TEMPLATES.forEach((t, i) => tplSelect.add(new Option(t.title, String(i))));
  tplSelect.onchange = () => {
    templateIdx = Number(tplSelect.value);
    guidedStep = 1;
    renderOverlay();
  };
  const stepBtn = el('button', 'الخطوة التالية ➔');
  stepBtn.type = 'button';
  stepBtn.onclick = () => {
    const max = TEMPLATES[templateIdx].steps.length;
    if (mode !== 'guided') {
      templateIdx = (templateIdx + 1) % TEMPLATES.length;
      tplSelect.value = String(templateIdx);
    } else {
      guidedStep = guidedStep >= max ? 1 : guidedStep + 1;
    }
    renderOverlay();
  };
  templateBar.append(tplSelect, stepBtn);
  templateBar.hidden = true;

  // Color palette
  const swatches = [];
  COLORS.forEach((c, idx) => {
    const sw = el('button', c === '#ffffff' ? '🧽' : '', 'ds-swatch');
    sw.type = 'button';
    sw.style.background = c === '#ffffff' ? '#f3f3f3' : c;
    sw.setAttribute('aria-label', c === '#ffffff' ? 'ممحاة' : 'لون ' + (idx + 1));
    sw.setAttribute('aria-pressed', String(idx === 0));
    sw.onclick = () => {
      color = c === '#ffffff' ? '#fffdf6' : c;
      activeStamp = '';
      swatches.forEach(s => s.setAttribute('aria-pressed', 'false'));
      stampBtns.forEach(s => s.setAttribute('aria-pressed', 'false'));
      sw.setAttribute('aria-pressed', 'true');
    };
    swatches.push(sw);
    colorBar.append(sw);
  });

  // Brush sizes & Stamps
  const sizeBtns = [];
  for (const [sz, label] of [[5, 'رفيع'], [12, 'متوسط'], [24, 'عريض']]) {
    const b = el('button', label);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(sz === brushSize));
    b.onclick = () => {
      brushSize = sz;
      sizeBtns.forEach(x => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
    };
    sizeBtns.push(b);
    toolBar.append(b);
  }
  const stampBtns = [];
  STAMPS.forEach(st => {
    const b = el('button', st);
    b.type = 'button';
    b.setAttribute('aria-label', 'ختم ' + st);
    b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      activeStamp = activeStamp === st ? '' : st;
      stampBtns.forEach(x => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', String(Boolean(activeStamp)));
      status.textContent = activeStamp ? 'المس اللوحة لوضع ' + activeStamp : 'وضع الرسم بالفرشاة';
    };
    stampBtns.push(b);
    toolBar.append(b);
  });

  // Pointer drawing
  let drawing = false;
  let lastPt = null;
  function getPt(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height
    };
  }
  canvas.onpointerdown = e => {
    e.preventDefault();
    pushHistory();
    const pt = getPt(e);
    if (activeStamp) {
      pen.font = `${brushSize * 4 + 28}px system-ui`;
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      pen.fillText(activeStamp, pt.x, pt.y);
      return;
    }
    drawing = true;
    lastPt = pt;
    canvas.setPointerCapture?.(e.pointerId);
    pen.fillStyle = color;
    pen.beginPath();
    pen.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
    pen.fill();
  };
  canvas.onpointermove = e => {
    if (!drawing || activeStamp) return;
    const pt = getPt(e);
    pen.strokeStyle = color;
    pen.lineWidth = brushSize;
    pen.lineCap = 'round';
    pen.lineJoin = 'round';
    pen.beginPath();
    pen.moveTo(lastPt.x, lastPt.y);
    pen.lineTo(pt.x, pt.y);
    pen.stroke();
    lastPt = pt;
  };
  const stopDraw = () => { drawing = false; lastPt = null; };
  canvas.onpointerup = stopDraw;
  canvas.onpointercancel = stopDraw;

  // Export composite (canvas + SVG template overlay if active)
  function exportDataUrl() {
    const out = document.createElement('canvas');
    out.width = canvas.width;
    out.height = canvas.height;
    const octx = out.getContext('2d');
    octx.drawImage(canvas, 0, 0);
    if (mode !== 'free') {
      const tpl = TEMPLATES[templateIdx];
      const limit = mode === 'guided' ? guidedStep : tpl.steps.length;
      octx.save();
      octx.scale(canvas.width / 100, canvas.height / 100);
      octx.strokeStyle = '#1b3d3b';
      octx.lineWidth = 1.8;
      octx.lineCap = 'round';
      octx.lineJoin = 'round';
      tpl.steps.slice(0, limit).forEach(d => octx.stroke(new Path2D(d)));
      octx.restore();
    }
    return out.toDataURL('image/png');
  }

  function renderGallery() {
    galleryWrap.replaceChildren();
    const items = loadGallery(child);
    items.forEach((item, idx) => {
      const card = el('div', '', 'ds-card');
      const img = document.createElement('img');
      img.src = item.data;
      img.alt = 'رسمة محفوظة';
      const del = el('button', 'حذف');
      del.type = 'button';
      del.onclick = () => {
        const next = loadGallery(child).filter((_, i) => i !== idx);
        saveGallery(child, next);
        renderGallery();
      };
      card.append(img, el('small', item.date || ''), del);
      galleryWrap.append(card);
    });
  }

  // Action buttons
  const undoBtn = el('button', '↩️ تراجع');
  undoBtn.type = 'button';
  undoBtn.onclick = () => {
    if (!history.length) return;
    pen.putImageData(history.pop(), 0, 0);
  };

  const clearBtn = el('button', '🗑️ امسح اللوحة');
  clearBtn.type = 'button';
  clearBtn.onclick = () => {
    pushHistory();
    pen.fillStyle = '#fffdf6';
    pen.fillRect(0, 0, canvas.width, canvas.height);
    status.textContent = 'تم مسح اللوحة.';
  };

  const saveBtn = el('button', '💾 احفظ في المعرض', 'ds-primary');
  saveBtn.type = 'button';
  saveBtn.onclick = () => {
    const items = loadGallery(child);
    items.unshift({
      date: new Date().toLocaleDateString('ar-EG'),
      data: exportDataUrl()
    });
    const ok = saveGallery(child, items);
    status.textContent = ok ? 'تم حفظ رسمتك في المعرض! 🎨' : 'المعرض ممتلئ، احذف رسمة قديمة أولًا.';
    renderGallery();
    ctx.attempt?.(true);
  };

  const dlBtn = el('button', '⬇️ تنزيل صورة');
  dlBtn.type = 'button';
  dlBtn.onclick = () => {
    const a = document.createElement('a');
    a.href = exportDataUrl();
    a.download = `drawing-${child}-${Date.now()}.png`;
    a.click();
  };

  const doneBtn = el('button', '🌟 أنهيت الرسم');
  doneBtn.type = 'button';
  doneBtn.onclick = () => ctx.win?.('رسمة رائعة! أبدعت اليوم!');

  actionBar.append(undoBtn, clearBtn, saveBtn, dlBtn, doneBtn);
  renderGallery();
}
