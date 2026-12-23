(() => {
  const pageIds = ['cover','note','details','gallery','lore','date','vibe','bucket','postcards','ending'];
  let current = 0;
  const pages = pageIds.map(id => document.getElementById(id));
  const prev = document.getElementById('prevPage');
  const next = document.getElementById('nextPage');
  const bar = document.getElementById('progressBar');
  const count = document.getElementById('pageCount');
  const toast = document.getElementById('toast');

  function showPage(index) {
    current = Math.max(0, Math.min(pageIds.length - 1, index));
    pages.forEach((page, i) => page.classList.toggle('active', i === current));
    prev.disabled = current === 0;
    next.disabled = current === pageIds.length - 1;
    bar.style.width = `${((current + 1) / pageIds.length) * 100}%`;
    count.textContent = `${String(current + 1).padStart(2,'0')} / ${String(pageIds.length).padStart(2,'0')}`;
    history.replaceState(null, '', `#${pageIds[current]}`);
    pages[current].scrollTop = 0;
  }
  function goTo(id) { const i = pageIds.indexOf(id); if (i >= 0) showPage(i); }
  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => goTo(button.dataset.go)));
  prev.addEventListener('click', () => showPage(current - 1));
  next.addEventListener('click', () => showPage(current + 1));
  document.getElementById('restart').addEventListener('click', () => showPage(0));

  const initial = pageIds.indexOf(location.hash.replace('#',''));
  showPage(initial > -1 ? initial : 0);

  document.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' && current < pageIds.length - 1) showPage(current + 1);
    if (event.key === 'ArrowLeft' && current > 0) showPage(current - 1);
  });

  let touchStartX = 0, touchStartY = 0;
  document.getElementById('book').addEventListener('touchstart', event => {
    touchStartX = event.changedTouches[0].screenX;
    touchStartY = event.changedTouches[0].screenY;
  }, {passive:true});
  document.getElementById('book').addEventListener('touchend', event => {
    const dx = event.changedTouches[0].screenX - touchStartX;
    const dy = event.changedTouches[0].screenY - touchStartY;
    if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(dy) * 1.2) showPage(current + (dx < 0 ? 1 : -1));
  }, {passive:true});

  // Only show an image when its file exists; otherwise retain the designed placeholder.
  document.querySelectorAll('.photo-window img').forEach(img => {
    img.addEventListener('load', () => img.classList.add('loaded'));
    img.addEventListener('error', () => img.classList.remove('loaded'));
    if (img.complete && img.naturalWidth > 0) img.classList.add('loaded');
  });

  const form = document.getElementById('dateForm');
  const result = document.getElementById('formResult');
  const saved = localStorage.getItem('loveyArchiveDateIdea');
  if (saved) {
    try {
      const data = JSON.parse(saved);
      if (data.date) form.elements.date.value = data.date;
      if (data.time) form.elements.time.value = data.time;
      if (data.plan) form.elements.plan.value = data.plan;
      if (data.place) form.elements.place.value = data.place;
      if (data.note) form.elements.note.value = data.note;
      result.textContent = 'Psst… your last date idea is still saved on this device. ♡';
    } catch (_) {}
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.date) return;
    localStorage.setItem('loveyArchiveDateIdea', JSON.stringify(data));
    const prettyDate = new Date(`${data.date}T12:00:00`).toLocaleDateString(undefined, {month:'long', day:'numeric', year:'numeric'});
    result.textContent = `It's a little plan! ${prettyDate} · ${data.time} · ${data.plan}. Let's confirm it together, Loveeey. ♡`;
    showToast('Your date idea is saved on this device ♡');
  });

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  }

  // Interactive date mood selector.
  const vibeResult = document.getElementById('vibeResult');
  document.querySelectorAll('[data-vibe]').forEach(card => card.addEventListener('click', () => {
    document.querySelectorAll('[data-vibe]').forEach(item => item.classList.remove('selected'));
    card.classList.add('selected');
    vibeResult.textContent = `OUR NEXT DATE VIBE: ${card.dataset.vibe}`;
    localStorage.setItem('loveyArchiveVibe', card.dataset.vibe);
  }));
  const savedVibe = localStorage.getItem('loveyArchiveVibe');
  if (savedVibe) {
    const chosen = [...document.querySelectorAll('[data-vibe]')].find(card => card.dataset.vibe === savedVibe);
    if (chosen) { chosen.classList.add('selected'); vibeResult.textContent = `OUR NEXT DATE VIBE: ${savedVibe}`; }
  }

  // 2027 side quests are saved locally on this device.
  const questChecks = [...document.querySelectorAll('[data-quest]')];
  const questCount = document.getElementById('questCount');
  const questProgress = document.getElementById('questProgress');
  const savedQuests = JSON.parse(localStorage.getItem('loveyArchiveQuests') || '[]');
  questChecks.forEach(box => { box.checked = savedQuests.includes(box.dataset.quest); });
  function updateQuests() {
    const done = questChecks.filter(box => box.checked).length;
    questCount.textContent = `${done}/${questChecks.length}`;
    questProgress.style.width = `${done / questChecks.length * 100}%`;
    localStorage.setItem('loveyArchiveQuests', JSON.stringify(questChecks.filter(box => box.checked).map(box => box.dataset.quest)));
  }
  questChecks.forEach(box => box.addEventListener('change', updateQuests));
  updateQuests();

  // Optional button feedback only; no external audio is assumed or autoplayed.
  const sound = document.getElementById('soundToggle');
  sound.addEventListener('click', () => {
    const pressed = sound.getAttribute('aria-pressed') === 'true';
    sound.setAttribute('aria-pressed', String(!pressed));
    sound.innerHTML = pressed ? '♡ <span>Little sounds</span>' : '♡ <span>Quietly yours</span>';
    showToast(pressed ? 'Keeping it quiet and cozy ♡' : 'A little love, a little extra sparkle ♡');
  });
})();
  // New Year countdown for the 2027 edition.
  const countdown = document.getElementById('newYearCountdown');
  function updateNewYearCountdown() {
    if (!countdown) return;
    const target = new Date('2027-01-01T00:00:00');
    const now = new Date();
    const remaining = target - now;
    if (remaining <= 0) {
      countdown.textContent = '2027 IS HERE ♡';
      return;
    }
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    countdown.textContent = `${days}D  ${hours}H  ${minutes}M  ${seconds}S`;
  }
  updateNewYearCountdown();
  window.setInterval(updateNewYearCountdown, 1000);
