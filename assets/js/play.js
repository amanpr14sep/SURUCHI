const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Draggable stickers in the first screen
document.querySelectorAll('.hero .drag').forEach((el) => {
  let x = 0, y = 0, sx = 0, sy = 0, on = false;
  el.draggable = false;
  el.addEventListener('pointerdown', (e) => { on = true; sx = e.clientX - x; sy = e.clientY - y; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => { if (!on) return; x = e.clientX - sx; y = e.clientY - sy; el.style.animation = 'none'; el.style.translate = `${x}px ${y}px`; });
  ['pointerup', 'pointercancel'].forEach((n) => el.addEventListener(n, () => { on = false; }));
});

// Numbers count up once
if (!calm && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((list) => list.forEach((entry) => {
    if (!entry.isIntersecting) return;
    io.unobserve(entry.target);
    const el = entry.target, end = Number(el.dataset.count), start = performance.now();
    const tick = (t) => { const p = Math.min((t - start) / 900, 1); el.textContent = Math.max(1, Math.round(end * p)); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach((el) => io.observe(el));
}

// Link from the V-Mart board to the plot twist
document.querySelectorAll('.to-twist').forEach((a) => a.addEventListener('click', () => a.closest('dialog').close()));

// Plot twist game
const slots = document.getElementById('slots'), bench = document.getElementById('bench');
const button = document.getElementById('blackout'), status = document.getElementById('twist-status');
const slotsStart = slots.innerHTML, benchStart = bench.innerHTML;
let turn = 0, busy = false;
button.addEventListener('click', () => {
  if (busy) return;
  if (!bench.children.length) {
    slots.innerHTML = slotsStart; bench.innerHTML = benchStart; turn = 0;
    button.textContent = 'Make a creator vanish'; status.textContent = '2 slots filled, 3 on the bench.';
    return;
  }
  busy = true;
  const out = slots.children[turn % 2];
  const name = out.querySelector('b').textContent;
  out.className = 'creator gone'; out.querySelector('span').textContent = 'blackout!';
  status.textContent = `${name} stopped replying...`;
  setTimeout(() => {
    const next = bench.firstElementChild;
    next.querySelector('span').textContent = 'confirmed'; next.classList.add('fresh');
    out.replaceWith(next);
    status.textContent = `${next.querySelector('b').textContent} steps in. Campaign stays on track! ${bench.children.length} left on the bench.`;
    if (!bench.children.length) button.textContent = 'Play again';
    turn += 1; busy = false;
  }, calm ? 0 : 1000);
});

// Pick a creator
const reasons = {
  A: 'Big numbers, but the audience is older, engagement is low and the rate is far over budget. Try another.',
  B: 'Yes! The right age group, content that suits a perfume, good engagement and views, and within budget.',
  C: 'Great engagement and within budget, but a street food page is not a natural fit for a perfume. Try another.',
};
document.querySelectorAll('.profile').forEach((card) => card.addEventListener('click', () => {
  card.classList.add('picked');
  document.getElementById('verdict').hidden = false;
  document.getElementById('verdict-text').textContent = reasons[card.dataset.pick];
}));

// Desk: tabs and filter
function press(group, chosen) { group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === chosen)); }
document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
  press(b.parentElement, b);
  ['tracker', 'calendar'].forEach((n) => { document.getElementById(`tab-${n}`).hidden = n !== b.dataset.tab; });
}));
document.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => {
  press(b.parentElement, b);
  document.querySelectorAll('#tab-tracker tbody tr').forEach((row) => { row.hidden = b.dataset.f !== 'All' && row.dataset.s !== b.dataset.f; });
}));

// Travel roll arrows
const film = document.getElementById('film');
document.querySelectorAll('[data-film]').forEach((b) => b.addEventListener('click', () => {
  film.scrollBy({ left: Number(b.dataset.film) * 284, behavior: calm ? 'auto' : 'smooth' });
}));

// Flip photos
document.querySelectorAll('.flip').forEach((f) => {
  const flip = () => f.classList.toggle('on');
  f.addEventListener('click', flip);
  f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
});

// Copy email
document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied!'; }
  catch { b.textContent = b.dataset.copy; }
}));

// Resume download inside the claude.ai preview (a normal website uses the plain link)
if (window.claude?.use) {
  document.querySelectorAll('a[download]').forEach((a) => a.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
      const downloads = await window.claude.use('downloads');
      const res = await fetch(a.getAttribute('href'));
      await downloads.save({ filename: 'Suruchi-Singh-Resume.pdf', data: await res.blob() });
    } catch { /* viewer declined or saving is unavailable */ }
  }));
}
