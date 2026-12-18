const menu = document.querySelector('.menu');
const nav = document.querySelector('.nav');
const menuOpen = () => menu.getAttribute('aria-expanded') === 'true';
menu.hidden = false;
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(!menuOpen()));
  if (menuOpen()) nav.querySelector('nav a').focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) menu.setAttribute('aria-expanded', 'false');
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuOpen()) {
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target)) menu.setAttribute('aria-expanded', 'false');
});

// Without JavaScript every screenshot is a normal anchor to the original image.
const tour = document.querySelector('.tour');
const slides = [...tour.querySelectorAll('figure')];
const controls = tour.querySelector('.controls');
let selected = 0;
function showScreen(index) {
  selected = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => { slide.hidden = i !== selected; });
  controls.querySelector('.position').textContent = (selected + 1) + ' / ' + slides.length;
}
function openTour(id) {
  const index = slides.findIndex(slide => slide.id === id);
  if (index === -1) return;
  showScreen(index);
  document.querySelector('#inside').scrollIntoView();
}
tour.classList.add('ready');
controls.hidden = false;
showScreen(0);
openTour(location.hash.slice(1));
window.addEventListener('hashchange', () => openTour(location.hash.slice(1)));
document.querySelectorAll('[data-screen]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openTour(link.dataset.screen);
    if (event.detail === 0) {
      slides[selected].querySelector('.screen').focus({ preventScroll: true });
    }
    history.pushState(null, '', link.hash);
  });
});
function move(step) {
  showScreen(selected + step);
  history.replaceState(null, '', '#' + slides[selected].id);
}
controls.querySelector('.prev').addEventListener('click', () => move(-1));
controls.querySelector('.next').addEventListener('click', () => move(1));
tour.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
    if (event.target.closest('.screen')) slides[selected].querySelector('.screen').focus({preventScroll: true});
  }
});
let origin = null;
const gallery = tour.querySelector('.slides');
gallery.addEventListener('touchstart', event => {
  origin = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
gallery.addEventListener('touchend', event => {
  if (!origin || event.touches.length) return;
  const dx = event.changedTouches[0].clientX - origin.clientX;
  const dy = event.changedTouches[0].clientY - origin.clientY;
  if (Math.abs(dx) > Math.max(55, 1.5 * Math.abs(dy))) move(dx < 0 ? 1 : -1);
  origin = null;
}, { passive: true });

const notice = document.querySelector('#notice');
const viewer = document.querySelector('#viewer');
const address = notice.querySelector('.address span').textContent;
const statusLine = notice.querySelector('[role=status]');
function prepareEmail() {
  const platform = notice.querySelector('input:checked').value;
  const suffix = platform === 'either' ? '' : ' on ' + platform;
  const subject = 'Notify me when AURORA launches' + suffix;
  const body = 'Please send me one email when AURORA is available' + suffix + '. Thank you!';
  notice.querySelector('.compose').href = 'mailto:' + address + '?subject=' +
    encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  statusLine.textContent = '';
}
notice.addEventListener('change', prepareEmail);
notice.querySelector('.copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(address);
    statusLine.textContent = 'Email address copied.';
  } catch {
    statusLine.textContent = 'Select the address above to copy it.';
  }
});
notice.querySelector('.compose').addEventListener('click', () => {
  statusLine.textContent = 'Send the draft in your email app to finish.';
});
if (typeof notice.showModal === 'function') {
  document.querySelectorAll('.notify').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      prepareEmail();
      notice.showModal();
    });
  });
  document.querySelectorAll('.screen').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = viewer.querySelector('img');
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      viewer.showModal();
    });
  });
  for (const dialog of [notice, viewer]) {
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
      }
    });
  }
}
