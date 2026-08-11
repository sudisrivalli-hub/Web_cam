const video = document.querySelector('#webcam');
const canvas = document.querySelector('#captureCanvas');
const enableCamera = document.querySelector('#enableCamera');
const message = document.querySelector('#cameraMessage');
const captureButton = document.querySelector('#capture');
const cameraToggle = document.querySelector('#cameraToggle');
const switchButton = document.querySelector('#switchCamera');
const filterGrid = document.querySelector('#filterGrid');
const lensGrid = document.querySelector('#lensGrid');
const lensOverlay = document.querySelector('#lensOverlay');
const filterLabel = document.querySelector('#filterLabel');
const activeLook = document.querySelector('#activeLook');
const filterCount = document.querySelector('#filterCount');
const lensCount = document.querySelector('#lensCount');
const toast = document.querySelector('#toast');

const filters = [
  ['Mono', 'PURE B&W', 'grayscale(1) contrast(1.08)'], ['Vintage', 'GRAIN & GLOW', 'sepia(.55) contrast(.9) saturate(.8) brightness(1.08)'],
  ['Warmth', 'GOLDEN HOUR', 'sepia(.22) saturate(1.35) hue-rotate(-8deg) brightness(1.06)'], ['Cool', 'ARCTIC TONE', 'saturate(.85) hue-rotate(18deg) brightness(1.05)'],
  ['Cinematic', 'WIDE SCREEN', 'contrast(1.3) saturate(.78) brightness(.88) sepia(.12)'], ['Noir', 'DEEP SHADOW', 'grayscale(1) contrast(1.65) brightness(.78)'],
  ['Faded', 'SOFT MEMORY', 'contrast(.78) saturate(.68) brightness(1.15) sepia(.16)'], ['Dreamy', 'PASTEL HAZE', 'contrast(.86) saturate(1.15) brightness(1.13) blur(.35px)'],
  ['Neon', 'ELECTRIC POP', 'contrast(1.45) saturate(2.1) hue-rotate(12deg)'], ['Sepia', 'OLD SOUL', 'sepia(.92) contrast(.92) brightness(1.04)'],
  ['Contrast', 'BOLD LIGHT', 'contrast(1.72) saturate(.9)'], ['Invert', 'NEGATIVE', 'invert(1) hue-rotate(180deg)'],
  ['Rose', 'BLUSH TINT', 'sepia(.28) saturate(1.35) hue-rotate(315deg) brightness(1.05)'], ['Forest', 'MOSS & MIST', 'sepia(.25) saturate(.8) hue-rotate(72deg) contrast(1.05)'],
  ['Mercury', 'SILVER GLOW', 'grayscale(1) contrast(1.3) brightness(1.14) hue-rotate(180deg)']
];
let selected = 0, stream, facingMode = 'user', toastTimer;
let cameraIsOn = false;
const lenses = [['None', '○', ''], ['Puppy', '🐶', 'puppy'], ['Flowers', '🌸', 'flower'], ['Sparkle', '✦', 'sparkle'], ['Hearts', '♥', 'hearts'], ['Bunny', '🐰', 'bunny'], ['Moon glow', '☾', 'glow']];
let selectedLens = 0;

function renderFilters() {
  filterGrid.innerHTML = filters.map(([name, sub, css], index) => `<button class="filter-card ${index === selected ? 'active' : ''}" type="button" data-index="${index}" aria-pressed="${index === selected}"><span class="filter-swatch" style="filter:${css}"></span><strong>${name}</strong><small>${sub}</small></button>`).join('');
}
function setFilter(index) {
  selected = index; const [name,, css] = filters[index];
  video.style.filter = css;
  filterLabel.innerHTML = `${name.toUpperCase()} <span>${String(index + 1).padStart(2, '0')}</span>`;
  activeLook.textContent = name; filterCount.textContent = `${String(index + 1).padStart(2, '0')} / ${filters.length}`;
  renderFilters();
}
function renderLenses() { lensGrid.innerHTML = lenses.map(([name, emoji], index) => `<button class="lens-card ${index === selectedLens ? 'active' : ''}" type="button" data-lens-index="${index}" aria-pressed="${index === selectedLens}"><span class="lens-emoji">${emoji}</span><small>${name.toUpperCase()}</small></button>`).join(''); }
function setLens(index) { selectedLens = index; lensOverlay.className = `lens-overlay ${lenses[index][2]}`; lensCount.textContent = `${String(index + 1).padStart(2, '0')} / ${lenses.length}`; renderLenses(); }
function showToast(text) { toast.textContent = text; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600); }
async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) { showError('Your browser does not support camera access. Try an up-to-date browser over HTTPS or localhost.'); return; }
  if (stream) stream.getTracks().forEach(track => track.stop());
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facingMode }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    video.srcObject = stream; await video.play(); cameraIsOn = true; cameraToggle.textContent = 'CAMERA OFF'; cameraToggle.classList.remove('is-off'); cameraToggle.setAttribute('aria-pressed', 'true'); message.classList.add('is-hidden'); captureButton.disabled = false; showToast('Camera ready — choose a look and capture.');
  } catch (error) { showError(error.name === 'NotAllowedError' ? 'Camera permission was denied. Allow camera access in your browser settings, then try again.' : 'We could not start your camera. Check that it is connected and not being used by another app.'); }
}
function stopCamera() { stream?.getTracks().forEach(track => track.stop()); stream = undefined; video.srcObject = null; cameraIsOn = false; cameraToggle.textContent = 'CAMERA ON'; cameraToggle.classList.add('is-off'); cameraToggle.setAttribute('aria-pressed', 'false'); captureButton.disabled = true; message.classList.remove('is-hidden'); message.querySelector('h1').textContent = 'Camera is off'; message.querySelector('p').textContent = 'Turn the camera back on whenever you are ready.'; enableCamera.textContent = 'Turn camera on'; showToast('Camera turned off.'); }
function showError(copy) { cameraIsOn = false; cameraToggle.textContent = 'CAMERA ON'; cameraToggle.classList.add('is-off'); cameraToggle.setAttribute('aria-pressed', 'false'); message.classList.remove('is-hidden'); message.querySelector('h1').textContent = 'Camera unavailable'; message.querySelector('p').textContent = copy; enableCamera.textContent = 'Try again'; captureButton.disabled = true; }
function captureFrame() {
  if (!video.videoWidth) return; const [name,, css] = filters[selected];
  canvas.width = video.videoWidth; canvas.height = video.videoHeight; const ctx = canvas.getContext('2d');
  // Mirror and apply the same CSS filter used by the on-screen preview.
  ctx.save(); ctx.translate(canvas.width, 0); ctx.scale(-1, 1); ctx.filter = css; ctx.drawImage(video, 0, 0, canvas.width, canvas.height); ctx.restore();
  // Rasterize the selected lens from the same overlay shown above the mirrored preview.
  const lens = lenses[selectedLens][2], w = canvas.width, h = canvas.height, size = Math.min(w * .42, 420 * (w / Math.max(1, document.querySelector('#cameraStage').clientWidth)));
  if (lens) { ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = size * .025; const draw = (text, y, font, color) => { ctx.font = font; ctx.fillStyle = color; text.split('\n').forEach((line, i) => ctx.fillText(line, w / 2, y + i * parseFloat(font) * 1.05)); }; if (lens === 'puppy') { draw('◖     ◗', h*.05, `${size}px sans-serif`, '#b2764e'); draw('●', h*.45, `${size*.24}px sans-serif`, '#342117'); } if (lens === 'flower') { draw('🌸  🌼  🌸  🌼', h*.07, `${size*.30}px sans-serif`, '#fff'); draw('✦    ✦', h*.20, `${size*.11}px sans-serif`, '#fff3a2'); } if (lens === 'sparkle') draw('✦    ✧\n  ✧     ✦\n✧       ✦', h*.10, `${size*.18}px sans-serif`, '#fff7bf'); if (lens === 'hearts') { draw('♡  ♡  ♡', h*.08, `${size*.17}px sans-serif`, '#ff9bc4'); draw('♥        ♥', h*.43, `${size*.14}px sans-serif`, '#ff669d'); } if (lens === 'bunny') { draw('◖     ◗', -h*.05, `${size*1.15}px sans-serif`, '#f5bfd2'); draw('•', h*.47, `${size*.20}px sans-serif`, '#f28fb6'); } if (lens === 'glow') draw('☾       ✦\n     ✧', h*.11, `${size*.18}px sans-serif`, '#b7c3ff'); ctx.restore(); }
  canvas.toBlob(blob => { const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `prism-${name.toLowerCase()}-${new Date().toISOString().replace(/[:.]/g, '-')}.png`; link.click(); URL.revokeObjectURL(link.href); showToast('Captured! Your filtered photo is downloading.'); }, 'image/png');
}
filterGrid.addEventListener('click', event => { const card = event.target.closest('.filter-card'); if (card) setFilter(Number(card.dataset.index)); });
lensGrid.addEventListener('click', event => { const card = event.target.closest('.lens-card'); if (card) setLens(Number(card.dataset.lensIndex)); });
enableCamera.addEventListener('click', startCamera); captureButton.addEventListener('click', captureFrame);
cameraToggle.addEventListener('click', () => cameraIsOn ? stopCamera() : startCamera());
switchButton.addEventListener('click', () => { facingMode = facingMode === 'user' ? 'environment' : 'user'; startCamera(); });
window.addEventListener('keydown', event => { if (event.code === 'Space' && !event.repeat && document.activeElement.tagName !== 'BUTTON') { event.preventDefault(); if (!captureButton.disabled) captureFrame(); } });
window.addEventListener('beforeunload', () => stream?.getTracks().forEach(track => track.stop()));
renderFilters(); renderLenses(); setFilter(0); setLens(0);
