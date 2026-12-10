// Virtual try-on: lipstick and glasses (snippets/addon-try-on.liquid → assets/addon-try-on.js). Theme settings → Virtual try-on.
//
// MediaPipe Face Landmarker (Apache-2.0) is imported from jsDelivr the first time the dialog opens — nothing is
// added to the theme bundle and pages that never open the try-on download nothing. The camera frame is drawn
// mirrored on a canvas; the lips (outer contour minus the mouth opening) are filled with the shade colour:
// a multiply pass for the pigment plus a light normal pass, softened with a blur scaled to the face size.
// Glasses: a front-view PNG of the frame (assets/tryon-glasses-<handle>.png) is drawn centred on the irises,
// rotated with the eye line and scaled to the face width at the cheekbones (data-scale per frame, data-cy = where
// the eye line sits in the PNG, 0 = top). Landmarks are smoothed between frames to stop the overlay from jittering.

const VERSION = '1.2.3';
const CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}`;
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

// Face mesh indices, walking round the outer and the inner lip contour
const OUTER = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
const INNER = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
// eye corners, cheekbone edges, irises, nose bridge (glasses)
const EYES = [33, 263, 234, 454, 468, 473, 168];
const USED = [...OUTER, ...INNER, ...EYES];

let landmarkerPromise = null;
function loadLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const t0 = performance.now();
      const { FaceLandmarker, FilesetResolver } = await import(/* webpackIgnore: true */ `${CDN}/vision_bundle.mjs`);
      const fileset = await FilesetResolver.forVisionTasks(`${CDN}/wasm`);
      const landmarker = await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numFaces: 1,
      });
      window.__tryOnLoadMs = Math.round(performance.now() - t0); // measured by the trial
      return landmarker;
    })();
    landmarkerPromise.catch(() => { landmarkerPromise = null; });
  }
  return landmarkerPromise;
}

function setup(dialog) {
  if (dialog.dataset.tryOnReady) return;
  dialog.dataset.tryOnReady = '1';
  const section = dialog.closest('.shopify-section') || document;
  const opener = section.querySelector('[data-try-on-open]');
  const video = dialog.querySelector('[data-try-on-video]');
  const stage = dialog.querySelector('[data-try-on-stage]');
  const canvas = dialog.querySelector('[data-try-on-canvas]');
  const ctx = canvas.getContext('2d');
  const status = dialog.querySelector('[data-try-on-status]');
  const compare = dialog.querySelector('[data-try-on-compare]');
  const intensity = dialog.querySelector('[data-try-on-intensity]');
  const shades = [...dialog.querySelectorAll('[data-try-on-shade]')];
  const shadeName = dialog.querySelector('[data-try-on-shade-name]');
  const file = dialog.querySelector('[data-try-on-file]');
  const add = dialog.querySelector('[data-try-on-add]');
  const kind = dialog.dataset.kind || 'lips';
  let overlay = null;
  if (kind === 'glasses') {
    overlay = new Image();
    overlay.decoding = 'async';
    overlay.src = dialog.dataset.overlay;
  }

  let stream = null;
  let raf = 0;
  let mode = 'video'; // 'video' | 'image'
  let photo = null;
  let smooth = null;
  let bare = false;
  let lastTime = -1;
  let landmarker = null;

  const say = (text) => { status.textContent = text || ''; status.hidden = !text; };
  // Messages come from the theme language files (snippets/addon-try-on.liquid → data-msg-*)
  const msg = (key, fallback) => dialog.dataset[`msg${key}`] || fallback;
  const current = () => shades.find((b) => b.getAttribute('aria-pressed') === 'true') || shades[0];
  const pickShade = (btn) => {
    shades.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
    if (shadeName && btn) shadeName.textContent = btn.dataset.value;
    if (mode === 'image') drawPhoto();
  };

  function lipsPath(pts, w, h) {
    const p = new Path2D();
    [OUTER, INNER].forEach((loop) => {
      loop.forEach((i, k) => {
        const x = pts[i].x * w;
        const y = pts[i].y * h;
        if (k === 0) p.moveTo(x, y); else p.lineTo(x, y);
      });
      p.closePath();
    });
    return p;
  }

  function paintLips(pts, w, h) {
    const btn = current();
    if (!btn || bare) return;
    const a = Number(intensity ? intensity.value : 65) / 100;
    const mouthW = Math.abs(pts[291].x - pts[61].x) * w;
    const path = lipsPath(pts, w, h);
    ctx.save();
    ctx.filter = `blur(${Math.max(1, mouthW / 90).toFixed(1)}px)`;
    ctx.fillStyle = btn.dataset.tryOnShade;
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = Math.min(1, a * 0.95);
    ctx.fill(path, 'evenodd');
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = a * 0.28;
    ctx.fill(path, 'evenodd');
    ctx.restore();
  }

  function paintGlasses(pts, w, h, mirrored) {
    if (bare || !overlay || !overlay.complete || !overlay.naturalWidth) return;
    const P = (i) => ({ x: pts[i].x * w, y: pts[i].y * h });
    const L = P(33);
    const R = P(263);
    // iris centres when the model gives them (478 points), else the eye corners
    const eyeL = pts.length > 473 ? P(468) : L;
    const eyeR = pts.length > 473 ? P(473) : R;
    const cx = (eyeL.x + eyeR.x) / 2;
    const cy = (eyeL.y + eyeR.y) / 2;
    const angle = Math.atan2(R.y - L.y, R.x - L.x);
    const fL = P(234);
    const fR = P(454);
    const faceW = Math.hypot(fR.x - fL.x, fR.y - fL.y);
    const gw = faceW * (Number(dialog.dataset.scale) || 1);
    const gh = gw * (overlay.naturalHeight / overlay.naturalWidth);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    if (mirrored) ctx.scale(-1, 1); // the camera picture is mirrored: draw the frame the right way round
    ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
    ctx.shadowBlur = gw / 60;
    ctx.shadowOffsetY = gw / 120;
    ctx.drawImage(overlay, -gw / 2, -gh * (Number(dialog.dataset.cy) || 0.45), gw, gh);
    ctx.restore();
  }

  const paint = (pts, w, h, mirrored) => (kind === 'glasses' ? paintGlasses(pts, w, h, mirrored) : paintLips(pts, w, h));

  function smoothPoints(raw) {
    if (!smooth) { smooth = raw.map((p) => ({ x: p.x, y: p.y })); return smooth; }
    USED.forEach((i) => {
      smooth[i].x += (raw[i].x - smooth[i].x) * 0.55;
      smooth[i].y += (raw[i].y - smooth[i].y) * 0.55;
    });
    return smooth;
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (mode !== 'video' || video.readyState < 2) return;
    const w = video.videoWidth;
    const h = video.videoHeight;
    if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1); // mirror, like a real mirror
    ctx.drawImage(video, 0, 0, w, h);
    if (landmarker && video.currentTime !== lastTime) {
      lastTime = video.currentTime;
      const res = landmarker.detectForVideo(video, performance.now());
      const face = res.faceLandmarks && res.faceLandmarks[0];
      if (face) { paint(smoothPoints(face), w, h, true); say(''); } else { smooth = null; say(msg('MoveFace', 'Move your face into the frame')); }
    } else if (smooth) {
      paint(smooth, w, h, true);
    }
    ctx.restore();
  }

  async function drawPhoto() {
    if (!photo || !landmarker) return;
    const w = photo.naturalWidth;
    const h = photo.naturalHeight;
    canvas.width = w; canvas.height = h;
    ctx.drawImage(photo, 0, 0, w, h);
    const res = landmarker.detect(photo);
    const face = res.faceLandmarks && res.faceLandmarks[0];
    if (face) { paint(face, w, h, false); say(''); } else say(msg('NoFacePhoto', 'No face found in this photo — try another one.'));
  }

  async function startCamera() {
    mode = 'video';
    stage.classList.remove('is-photo');
    say(landmarkerPromise ? msg('Starting', 'Starting the camera…') : msg('Loading', 'Loading the try-on…'));
    try {
      [landmarker, stream] = await Promise.all([
        loadLandmarker(),
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } }, audio: false }),
      ]);
      if (!dialog.open) { stop(); return; }
      await landmarker.setOptions({ runningMode: 'VIDEO' });
      video.srcObject = stream;
      await video.play();
      compare.hidden = false;
      say('');
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    } catch (err) {
      stream = null;
      say(err && err.name === 'NotAllowedError'
        ? msg('CameraBlocked', 'Camera access was blocked. Allow the camera in your browser, or use a photo instead.')
        : landmarker ? msg('NoCamera', 'No camera found. Use a photo instead.') : msg('LoadFailed', 'The try-on could not load. Check your connection and try again.'));
    }
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    video.srcObject = null;
    smooth = null;
  }

  opener?.addEventListener('click', () => {
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    // start from the colour selected on the page
    const checked = section.querySelector(`input[name="option-${shades[0]?.dataset.optionPosition}"]:checked`);
    const match = checked && shades.find((b) => b.dataset.value === checked.value);
    pickShade(match || current());
    startCamera();
  });
  dialog.querySelector('[data-try-on-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', stop);
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

  shades.forEach((b) => b.addEventListener('click', () => pickShade(b)));
  intensity?.addEventListener('input', () => { if (mode === 'image') drawPhoto(); });

  const holdOn = () => { bare = true; if (mode === 'image') drawPhoto(); };
  const holdOff = () => { bare = false; if (mode === 'image') drawPhoto(); };
  compare.addEventListener('pointerdown', holdOn);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => compare.addEventListener(ev, holdOff));
  compare.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); holdOn(); } });
  compare.addEventListener('keyup', holdOff);

  file.addEventListener('change', async () => {
    const f = file.files && file.files[0];
    if (!f) return;
    stop();
    mode = 'image';
    stage.classList.add('is-photo');
    say(msg('Finding', 'Finding your face…'));
    try {
      landmarker = await loadLandmarker();
      await landmarker.setOptions({ runningMode: 'IMAGE' });
      photo = new Image();
      photo.src = URL.createObjectURL(f);
      await photo.decode();
      compare.hidden = false;
      drawPhoto();
    } catch (err) {
      say(msg('PhotoFailed', 'This photo could not be read. Try another one.'));
    }
  });

  // select the shade on the product form, then use the page's own add-to-cart (cart drawer, rewards… as usual)
  add.addEventListener('click', () => {
    const btn = current();
    if (btn) {
      const input = section.querySelector(`input[name="option-${btn.dataset.optionPosition}"][value="${CSS.escape(btn.dataset.value)}"]`);
      if (input && !input.checked) input.click();
    }
    dialog.close();
    setTimeout(() => section.querySelector('.main-product__add-to-cart')?.click(), 150);
  });
}

export default {
  init() {
    document.querySelectorAll('[data-try-on]').forEach(setup);
  },
};
