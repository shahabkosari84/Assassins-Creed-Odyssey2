const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const topbar = $('.topbar');
const progressBar = $('#progressBar');
const backTop = $('#backTop');
const menuToggle = $('#menuToggle');
const mainNav = $('#mainNav');
const themeToggle = $('#themeToggle');
const root = document.body;

// Theme preference: dark by default, remembered locally after a manual switch.
const savedTheme = localStorage.getItem('odyssey-theme');
root.dataset.theme = savedTheme === 'light' ? 'light' : 'dark';
function updateThemeButton(){
  const light = root.dataset.theme === 'light';
  themeToggle.setAttribute('aria-pressed', String(light));
  themeToggle.setAttribute('aria-label', light ? 'تغییر به حالت تاریک' : 'تغییر به حالت روشن');
  themeToggle.title = light ? 'تغییر به حالت تاریک' : 'تغییر به حالت روشن';
}
updateThemeButton();
themeToggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  localStorage.setItem('odyssey-theme', root.dataset.theme);
  updateThemeButton();
});

function updateScrollUI() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${progress}%`;
  topbar.classList.toggle('scrolled', window.scrollY > 40);
  backTop.classList.toggle('show', window.scrollY > 600);
}
window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});
$$('.nav a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));
backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Reveal elements as they enter the viewport.
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -25px 0px' });
  $$('.reveal').forEach(element => revealObserver.observe(element));
} else {
  $$('.reveal').forEach(element => element.classList.add('visible'));
}

// Image gallery lightbox.
const lightbox = $('#lightbox');
const lightboxImage = $('#lightboxImage');
function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  lightboxImage.src = '';
}
$$('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    lightboxImage.src = item.dataset.full;
    lightboxImage.alt = $('img', item).alt;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  });
});
$('#lightboxClose').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeLightbox(); });

// Gentle parallax on the hero image; disabled for reduced-motion preferences.
const heroBackdrop = $('.hero-backdrop');
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight) {
      heroBackdrop.style.backgroundPosition = `center ${38 + window.scrollY * 0.035}%`;
    }
  }, { passive: true });
}
