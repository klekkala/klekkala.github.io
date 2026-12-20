// Only draw when the view changes. A still is visible until the first successful render.
(() => {
  const viewer = document.querySelector('.viewer');
  const canvas = viewer.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.campusScans?.length) return;
  const area = viewer.querySelector('.scan-area');
  const hint = viewer.querySelector('.drag-note');
  const expand = viewer.querySelector('[data-expand]');
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'Enlarged LiDAR scan');
  dialog.className = 'scan-dialog';
  document.body.append(dialog);

  // Each original sensor sweep is stored as local XYZ triples. Group points
  // by height once to keep the number of color changes small during a drag.
  const ramp = [[63,81,213],[68,151,255],[33,224,244],[62,240,177],
    [202,245,89],[255,208,69],[255,119,61],[255,76,79]];
  const palette = Array.from({length: 80}, (_, i) => {
    const t = i / 80 * (ramp.length - 1);
    const j = Math.floor(t);
    const rgb = ramp[j].map((a, k) => Math.round(a + (ramp[j + 1][k] - a) * (t - j)));
    return 'rgb(' + rgb.join(',') + ')';
  });
  const scans = window.campusScans.map(data => {
    const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
    const xyz = new DataView(bytes.buffer);
    const groups = palette.map(() => []);
    for (let i = 0; i < xyz.byteLength; i += 6) {
      const z = xyz.getInt16(i + 4, true) / 100;
      const band = Math.min(79, Math.max(0, Math.round((z + 2.7) * 11.5)));
      groups[band].push(xyz.getInt16(i, true) / 100, xyz.getInt16(i + 2, true) / 100, z);
    }
    return groups.map(g => new Float32Array(g));
  });
  const views = [[0.5, 0.57, 35], [0.47, 0.56, 41], [0.42, 0.58, 42]];
  let index = 0, yaw, pitch, span, frame, drag;
  function draw() {
    frame = 0;
    const w = area.clientWidth, h = area.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
    if (canvas.width !== Math.round(w * ratio)) canvas.width = Math.round(w * ratio);
    if (canvas.height !== Math.round(h * ratio)) canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const scale = Math.min(w, h * 1.6) / span;
    const size = Math.max(1.4, Math.min(2.8, w / 325));
    for (let k = 0; k < palette.length; k++) {
      const group = scans[index][k];
      ctx.fillStyle = palette[k];
      for (let j = 0; j < group.length; j += 3) {
        const x = group[j], y = group[j + 1], z = group[j + 2];
        const u = c * x - s * y;
        const v = (s * x + c * y) * sp + z * cp;
        ctx.fillRect(w / 2 + u * scale, h * 0.516 - v * scale, size, size);
      }
    }
  }
  function render() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function reset() {
    [yaw, pitch, span] = views[index];
    area.querySelector('.scan-count').textContent = '0' + (index + 1) + ' / 0' + scans.length;
    render();
  }
  function move(dx, dy) {
    yaw += dx;
    pitch = Math.max(-0.1, Math.min(1.55, pitch + dy));
    render();
  }
  for (const button of viewer.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => {
      index = (index + Number(button.dataset.step) + scans.length) % scans.length;
      reset();
    });
  }
  viewer.querySelector('[data-reset]').addEventListener('click', reset);

  // A modal also works in browsers that cannot fullscreen an arbitrary element.
  function setExpanded(active) {
    const label = active ? 'Close enlarged view' : 'Enlarge view';
    expand.setAttribute('aria-expanded', active);
    expand.setAttribute('aria-label', label);
    expand.title = label;
    document.documentElement.classList.toggle('viewing-scan', active);
    expand.focus({preventScroll: true});
    render();
  }
  expand.addEventListener('click', () => {
    if (dialog.open) return dialog.close();
    dialog.append(area);
    dialog.showModal();
    setExpanded(true);
  });
  dialog.addEventListener('close', () => {
    viewer.prepend(area);
    setExpanded(false);
  });
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    canvas.setPointerCapture(event.pointerId);
    drag = {x: event.clientX, y: event.clientY, id: event.pointerId};
    canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    move((event.clientX - drag.x) * 5 / area.clientWidth, (event.clientY - drag.y) * 3 / area.clientHeight);
    drag.x = event.clientX;
    drag.y = event.clientY;
  });
  canvas.addEventListener('lostpointercapture', () => {
    canvas.classList.remove('dragging');
    drag = null;
  });
  canvas.addEventListener('keydown', event => {
    switch (event.key) {
      case 'ArrowLeft': move(-0.14, 0); break;
      case 'ArrowRight': move(0.14, 0); break;
      case 'ArrowUp': move(0, 0.1); break;
      case 'ArrowDown': move(0, -0.1); break;
      case 'r': case 'R': case 'Home': reset(); break;
      default: return;
    }
    event.preventDefault();
  });
  if ('ResizeObserver' in window) new ResizeObserver(render).observe(area);
  else window.addEventListener('resize', render);
  reset();
  draw();
  canvas.hidden = hint.hidden = false;
  viewer.querySelector('.scan-still').hidden = true;
  viewer.querySelector('.viewer-tools').hidden = false;
  viewer.querySelector('.scan-switch').hidden = false;
  expand.hidden = !dialog.showModal;
})();
