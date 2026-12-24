document.getElementById('copyright-year').textContent = String(new Date().getFullYear());

const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const navItems = [...nav.querySelectorAll('a')];
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', () => showMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    showMenu(false);
    menu.focus();
  }
});
document.querySelector('header').addEventListener('focusout', e => {
  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) showMenu(false);
});
const sections = navItems.map(link => document.querySelector(link.hash));
function activeSection() {
  const marker = document.querySelector('header').offsetHeight + 65;
  let index = sections.findLastIndex(s => s.getBoundingClientRect().top <= marker);
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) index = sections.length - 1;
  navItems.forEach((link, i) => {
    if (i === Math.max(index,0)) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', activeSection, {passive:true});
window.addEventListener('resize',activeSection);
activeSection();
const slides = [...document.querySelectorAll('.slide')];
const dots = [...document.querySelectorAll('.dots button')];
let current = 0;
const film = document.querySelector('.film');
const motion = document.querySelector('.motion');
const limitedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let wantsVideo = !limitedMotion.matches && !navigator.connection?.saveData;
let inView = true;
let failed = false;
function updateButton() {
  motion.hidden = current !== 0 || failed;
  motion.classList.toggle('playing', !film.paused);
  motion.setAttribute('aria-label', film.paused ? 'Play background video' : 'Pause background video');
}
function syncVideo() {
  if (current !== 0 || !wantsVideo || !inView || document.hidden || failed) {
    film.pause();
  } else if (film.paused) {
    if (!film.hasAttribute('src')) {
      film.src = matchMedia('(max-width: 700px) and (orientation: portrait)').matches
        ? film.dataset.mobile : film.dataset.src;
    }
    film.muted = true;
    film.play().catch(error => {
      if (error.name !== 'AbortError') wantsVideo = false;
      updateButton();
    });
  }
  updateButton();
}
motion.addEventListener('click', () => {
  wantsVideo = film.paused;
  syncVideo();
});
film.addEventListener('play', updateButton);
film.addEventListener('pause', updateButton);
film.addEventListener('error', () => {
  failed = true;
  film.removeAttribute('src');
  film.load();
  updateButton();
});
limitedMotion.addEventListener('change', e => {
  if (e.matches) { wantsVideo = false; syncVideo(); }
});
document.addEventListener('visibilitychange', syncVideo);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncVideo();
  }).observe(film);
}
syncVideo();
if (slides.length > 1) {
  function selectSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide,i) => {
      slide.classList.toggle('current',i === current);
      slide.inert = i !== current;
      slide.setAttribute('aria-hidden',String(slide.inert));
      dots[i].setAttribute('aria-pressed',String(i === current));
    });
    syncVideo();
  }
  dots.forEach((dot,i) => dot.addEventListener('click',()=>selectSlide(i)));
  document.querySelectorAll('.controls .step').forEach((button,i) => button.addEventListener('click', ()=>selectSlide(current+(i ? 1 : -1))));
  document.querySelector('.controls').addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      selectSlide(current + (e.key === 'ArrowLeft' ? -1 : 1));
      dots[current].focus();
    }
  });
  let start;
  const hero = document.querySelector('.hero');
  hero.addEventListener('touchstart', e => {start=e.touches[0]}, {passive:true});
  hero.addEventListener('touchend', e => {
    if(!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*2) selectSlide(current+(dx<0 ? 1 : -1));
    start=null;
  }, {passive:true});
  document.querySelectorAll('a[href="#home"]').forEach(link=>link.addEventListener('click',()=>selectSlide(0)));
}
const dialog=document.querySelector('dialog[aria-labelledby="study-title"]');
document.querySelectorAll('.topic').forEach(button => button.addEventListener('click', () => {
  dialog.querySelector('.study-img').src=button.querySelector('img').src;
  dialog.querySelector('#study-title').textContent=button.textContent.trim();
  dialog.querySelector('.study-text').replaceChildren(document.getElementById(button.dataset.study).content.cloneNode(true));
  dialog.showModal();
  dialog.scrollTop=0;
}));
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{
  if(e.target!==dialog) return;
  const box=dialog.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) dialog.close();
});

const gallery = [...document.querySelectorAll('.gallery a')];
const viewer = document.getElementById('photo-viewer');
const fullPhoto = viewer.querySelector('img');
const photoCaption = viewer.querySelector('#viewer-caption');
let photoIndex = 0;
function showPhoto(index) {
  photoIndex = (index + gallery.length) % gallery.length;
  const link = gallery[photoIndex];
  fullPhoto.alt = link.querySelector('img').alt;
  fullPhoto.src = link.href;
  photoCaption.textContent = link.closest('figure').querySelector('figcaption')?.textContent.trim() || '';
  viewer.querySelector('.photo-tools span').textContent = (photoIndex + 1) + ' / ' + gallery.length;
}
gallery.forEach((link, index) => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showPhoto(index);
  viewer.showModal();
}));
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.querySelectorAll('.step').forEach((button, i) => {
  button.addEventListener('click', () => showPhoto(photoIndex + (i ? 1 : -1)));
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    showPhoto(photoIndex + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
