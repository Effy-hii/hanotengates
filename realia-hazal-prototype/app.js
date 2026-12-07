const tabs = [...document.querySelectorAll('[data-chapter]')];
const panels = [...document.querySelectorAll('[data-panel]')];
const embedded = new URLSearchParams(window.location.search).get('embedded') === '1';
if (embedded) document.body.classList.add('embedded');

function reportHeight() {
  if (!embedded || window.parent === window) return;
  window.parent.postMessage({ type: 'realia-height', height: document.documentElement.scrollHeight }, window.location.origin);
}

function activateChapter(chapter, moveFocus = false) {
  tabs.forEach((tab) => {
    const active = tab.dataset.chapter === chapter;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && moveFocus) tab.focus();
  });

  panels.forEach((panel) => {
    const active = panel.dataset.panel === chapter;
    panel.classList.toggle('is-active', active);
    panel.hidden = !active;
  });

  const url = new URL(window.location.href);
  url.hash = chapter;
  history.replaceState(null, '', url);
  requestAnimationFrame(reportHeight);
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateChapter(tab.dataset.chapter));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === 'ArrowLeft') nextIndex = (index + 1) % tabs.length;
    if (event.key === 'ArrowRight') nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;
    activateChapter(tabs[nextIndex].dataset.chapter, true);
  });
});

document.addEventListener('click', (event) => {
  const chip = event.target.closest('.term-chip');
  if (!chip) return;
  const lab = chip.closest('.terms-lab');
  lab.querySelectorAll('.term-chip').forEach((item) => item.classList.toggle('is-active', item === chip));
  lab.querySelector('[data-term-title]').textContent = chip.dataset.term;
  lab.querySelector('[data-term-copy]').textContent = chip.dataset.definition;
  reportHeight();
});

const initialChapter = window.location.hash.slice(1);
if (tabs.some((tab) => tab.dataset.chapter === initialChapter)) activateChapter(initialChapter);

const volumeButtons = [...document.querySelectorAll('[data-volume-method]')];
const volumeCards = [...document.querySelectorAll('.volume-card')];
const measuresPanel = document.querySelector('#panel-measures');

function formatVolume(value) {
  const number = Number(value);
  return new Intl.NumberFormat('he-IL', { maximumFractionDigits: 3 }).format(number);
}

function setVolumeMethod(method) {
  const isChazon = method === 'chazon';
  volumeButtons.forEach((button) => {
    const active = button.dataset.volumeMethod === method;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  measuresPanel?.classList.toggle('method-chazon', isChazon);
  measuresPanel?.querySelector('[data-method-name]')?.replaceChildren(isChazon ? 'החזון איש' : 'ר׳ חיים נאה');
  measuresPanel?.querySelector('[data-method-note]')?.replaceChildren(
    isChazon ? 'רביעית של 150 מ״ל. הכלים גדלים בהתאם ליחס הנפחים.' : 'רביעית של 86 מ״ל. הכלים מוצגים ביחס לשיעור זה.'
  );

  volumeCards.forEach((card) => {
    const value = card.dataset[method];
    card.querySelector('.volume-value').textContent = `${formatVolume(value)} ${card.dataset.unit}`;
    card.style.setProperty('--vessel-scale', isChazon ? '1' : '.83');
  });
  window.setTimeout(reportHeight, 600);
}

volumeButtons.forEach((button) => button.addEventListener('click', () => setVolumeMethod(button.dataset.volumeMethod)));
setVolumeMethod('naeh');

window.addEventListener('load', reportHeight);
window.addEventListener('resize', reportHeight);
document.querySelectorAll('details').forEach((details) => details.addEventListener('toggle', reportHeight));
if ('ResizeObserver' in window) new ResizeObserver(reportHeight).observe(document.body);

// The Anatomy figure inside the fields chapter reports its own height, so the frame never scrolls on its own.
window.addEventListener('message', (event) => {
  const frame = document.getElementById('beitHabadFrame');
  if (!frame || event.source !== frame.contentWindow) return;
  if (event.data && event.data.type === 'beit-habad-height' && Number.isFinite(event.data.height)) {
    frame.style.height = Math.min(Math.max(event.data.height, 300), 1600) + 'px';
  }
});
