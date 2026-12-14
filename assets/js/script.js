// Mobile menu
const menu = document.getElementById('menu');
const menuBtn = document.querySelector('.menu-btn');
function setMenu(open) {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? 'Close' : 'Menu';
}
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Pink circle on the current section
const links = [...menu.querySelectorAll('a')];
function markActive() {
  let current = 'home';
  links.forEach((a) => {
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) current = id;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact';
  links.forEach((a) => a.getAttribute('href') === '#' + current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
window.addEventListener('scroll', markActive, { passive: true });
markActive();

// Case study popups
document.querySelectorAll('.project').forEach((card) => {
  card.addEventListener('click', () => {
    document.getElementById(card.dataset.case).showModal();
    document.body.style.overflow = 'hidden';
  });
});
document.querySelectorAll('dialog.case').forEach((d) => {
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.case-close')) d.close(); });
  d.addEventListener('close', () => { document.body.style.overflow = ''; });
});

// Fade sections in while scrolling
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('shown'); seen.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach((el) => seen.observe(el));
  document.documentElement.classList.add('js');
}
