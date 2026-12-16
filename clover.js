'use strict';

/* The newest release on GitHub: version, size and download links follow it, so a new release needs no site change. */
(function () {
  if (!window.fetch) return;
  fetch('https://api.github.com/repos/NiceKiller28/clover/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (release) {
      if (!release || release.draft || release.prerelease) return;
      var tag = String(release.tag_name || '').replace(/^v/i, '');
      if (!/^\d+(\.\d+){1,3}(-[0-9A-Za-z.]+)?$/.test(tag)) return;
      // A stale API response should not roll the links back after a Pages deployment.
      const base = document.querySelector('[data-ver]').textContent.split(' ')[0];
      if (tag.split('-')[0].localeCompare(base, 'en', { numeric: true }) < 0) return;
      function find(pattern) {
        return (release.assets || []).find(a => pattern.test(a.name) &&
          /^https:\/\/github\.com\/NiceKiller28\/clover\/releases\/download\//i.test(a.browser_download_url));
      }
      var setup = find(/^CloverSetup\.exe$/i), portable = find(/-portable\.zip$/i), android = find(/^Clover-Android\.apk$/i), ios = find(/^Clover-iOS\.ipa$/i);
      if (!setup) return;
      // "2.1.0-beta" is shown as "2.1.0 beta", like in the app.
      document.querySelectorAll('[data-ver]').forEach(function (el) { el.textContent = tag.replace('-', ' '); });
      if (setup) {
        var size = Math.round(setup.size / 1048576) + ' МБ';
        document.querySelectorAll('[data-size]').forEach(function (el) { el.textContent = size; });
        document.querySelectorAll('a[data-dl="setup"]').forEach(function (a) { a.href = setup.browser_download_url; });
      }
      if (portable) document.querySelectorAll('a[data-dl="portable"]').forEach(function (a) { a.href = portable.browser_download_url; });
      if (android) {
        var apkSize = Math.round(android.size / 1048576) + ' МБ';
        document.querySelectorAll('[data-apk-size]').forEach(function (el) { el.textContent = apkSize; });
        document.querySelectorAll('a[data-dl="android"],a[data-platform="android"]').forEach(function (a) { a.href = android.browser_download_url; });
      }
      if (ios) {
        var ipaSize = Math.round(ios.size / 1048576) + ' МБ';
        document.querySelectorAll('[data-ipa-size]').forEach(function (el) { el.textContent = ipaSize; });
        document.querySelectorAll('a[data-dl="ios"]').forEach(function (a) { a.href = ios.browser_download_url; });
      }
    })
    .catch(function () { /* offline or rate-limited: the version written in the page stays */ });
})();

/* Visits: only numbers go to a public counter (views per day, and each browser once a day); stats.html shows them.
   "Не считать мои заходы" on that page switches this browser off. */
(function () {
  // Only the real site counts (not a copy opened from disk or a preview).
  if (!window.fetch || location.hostname !== 'nicekiller28.github.io') return;
  var seen = null;
  try { if (localStorage.getItem('clover-site-nocount') === '1') return; seen = localStorage.getItem('clover-site-seen'); } catch (e) { }
  var day = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // Moscow date
  var keys = ['views', 'v-' + day];
  if (seen !== day) {
    keys.push('u-' + day);
    if (!seen) keys.push('visitors');
    try { localStorage.setItem('clover-site-seen', day); } catch (e) { }
  }
  keys.forEach(function (key) {
    fetch('https://abacus.jasoncameron.dev/hit/nicekiller28-clover/' + key, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(function () { });
  });
})();

// Theme keys and colours follow Mascots.cs. Only the theme name is saved.
(function () {
  var names = ['bg', 'sidebar', 'surface', 'surface-alt', 'hover', 'border', 'text', 'muted', 'faint', 'accent', 'accent-deep', 'accent-dark'];
  var palettes = [
    ['Clover', 'Клевер', '#090F0D #0D1512 #111C18 #182720 #1B2F25 #273B32 #F4F8F2 #A6B9AE #81978A #C4F783 #92CF5F #122008'],
    ['Rocket', 'Ракета', '#0C0F1E #090B17 #141833 #1D2247 #171B3A #272D57 #EEF0FF #9CA2CC #636996 #FF9A55 #E86B2E #2A1407'],
    ['Car', 'Машина', '#141012 #0F0C0D #1E181A #2B2024 #231C1E #3A2C30 #F7EFEF #B6A0A4 #7C676B #FF5A6A #D93A4B #2E0A10'],
    ['Skull', 'Череп', '#110D18 #0D0A13 #1A1425 #251C35 #1F172C #342848 #F2EDFB #AA9CC2 #716589 #BD91FF #9463EA #1E1036'],
    ['Campfire', 'Костёр', '#140F0B #100C09 #1E1712 #2B2019 #251B15 #3B2C22 #FAF1E8 #BCA793 #806C5B #FFB547 #E5822A #2D1707'],
    ['Cat', 'Кот', '#150F14 #110C10 #1F161D #2C1F29 #251A22 #3B2A36 #FBF0F6 #C0A3B5 #86697B #FF9FCB #E26BA3 #2E0B1E'],
    ['Ghost', 'Призрак', '#0C1513 #09100F #13201D #1B2D29 #172622 #26403A #EAF8F4 #95B5AD #5F7C75 #8CF3D8 #4FCBAB #06261F'],
    ['Planet', 'Планета', '#0B0F1C #080B15 #121829 #1A2240 #161D34 #26315A #ECF1FF #9BA7CD #5F6A92 #7DB5FF #4B85EA #0A1B3A']
  ];
  const symbols = [
    '<path d="M12 12C2 13-1 5 4 5C4 0 13 2 12 12Zm0 0C11 2 19 0 20 5C25 5 22 13 12 12Zm0 0C22 11 24 19 19 19C19 24 11 22 12 12Zm0 0C13 22 5 24 5 19C0 19 2 11 12 12Z"/>',
    '<path d="M7 13C10 6 16 2 22 2Q22 11 11 17ZM10 9 5 8 2 12 7 13m8 1 1 5-4 3-1-5M7 17q-3 0-4 4 4-1 4-4"/><circle cx="16" cy="8" r="2"/>',
    '<path d="M2 12l3-1 3-5h8l3 5 3 1v5h-2m-4 0H8m-4 0H2v-5m3-1h14M12 6v5"/><circle cx="6" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>',
    '<path d="M7 16a6 6 0 0 1-4-6 9 8 0 0 1 18 0 6 6 0 0 1-4 6v5H7Zm3 2v3m4-3v3"/><circle cx="8.5" cy="10" r="2"/><circle cx="15.5" cy="10" r="2"/>',
    '<path d="M13 16C4 16 5 10 8 7q0 3 2 3 3-3 1-9 6 4 5 10 2-1 2-4 4 8-5 9Zm-9 1 16 5M4 22l16-5"/>',
    '<path d="m4 10-1-7 6 3q3-1 6 0l6-3-1 7c6 15-22 15-16 0ZM8 11v2m8-2v2m-5 1 1 1 1-1M5 15H1m4 2-3 1m17-3h4m-4 2 3 1"/>',
    '<path d="M4 21V10a8 8 0 0 1 16 0v11l-4-3-4 3-4-3-4 3ZM9 9v2m6-2v2"/>',
    '<circle cx="12" cy="12" r="8"/><path d="M20 8c6 0 1 4-6 7S-4 20 4 13M4 4h3M5.5 2.5v3M19 20h3m-1.5-1.5v3"/>'
  ]
  const list = document.getElementById('mascot-list')
  function apply(palette, remember) {
    const colors = palette[2].split(' ')
    names.forEach((key,i) => document.documentElement.style.setProperty('--'+key, colors[i]))
    document.querySelector('meta[name="theme-color"]').content = colors[0]
    for (const b of list.children) b.setAttribute('aria-pressed', b.dataset.id === palette[0])
    if (remember) try { localStorage.setItem('clover-site-mascot', palette[0]) } catch {}
  }
  palettes.forEach((p, i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.dataset.id = p[0]
    b.style.setProperty('--tone',p[2].split(' ')[9])
    b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" class="i">'+symbols[i]+'</svg>'+p[1]
    b.addEventListener('click', () => apply(p,true))
    list.appendChild(b)
  })
  let saved
  try { saved = localStorage.getItem('clover-site-mascot') } catch {}
  apply(palettes.find(p => p[0] === saved) || palettes[0],false)
})();

// Decorative particles follow the same curves at every viewport size.
(function () {
  const field = document.querySelector('.field')
  let seed = 17
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  const stars = []
  for (let i = 0; i < 380; i++) {
    const x = random()*1440
    const y = random()*700
    const opacity = random() * Math.min(0.72, Math.abs(x-720)/900)
    stars.push('<circle cx="'+x+'" cy="'+y+'" r="'+(0.4+random()**4*1.4)+'" fill="currentColor" opacity="'+opacity+'"/>')
  }
  field.querySelector('.dust').innerHTML = stars.join('')
  const lights = []
  const paths = field.querySelectorAll('#stream path')
  for (let i = 0; i < 14; i++) {
    const path = paths[i % paths.length]
    const p = path.getPointAtLength(path.getTotalLength() * (.2+.43*random()))
    const x = i % 2 ? 1440-p.x : p.x
    const y = i % 2 ? p.y*1.07-42 : p.y
    lights.push('<use href="#peer" transform="translate('+x+' '+y+') scale('+(0.28+random()*.64)+')"/>')
  }
  field.querySelector('.specks').innerHTML = lights.join('')
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => field.classList.toggle('paused',!entries[0].isIntersecting))
    observer.observe(field)
  }
})();

// The mobile menu is a disclosure, so keyboard focus stays in normal document order.
const menu = document.getElementById('menu-btn')
const nav = document.querySelector('.bar')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded',open)
  menu.setAttribute('aria-label',open ? 'Закрыть меню' : 'Меню')
}
menu.addEventListener('click',() => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', e => {
  if (!nav.contains(e.target) || e.target.closest('a')) toggleMenu(false)
})
document.addEventListener('focusin',e => { if (!nav.contains(e.target)) toggleMenu(false) })
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false)
    menu.focus()
  }
})
if ('IntersectionObserver' in window) {
  const links = [...document.querySelectorAll('#nav a')]
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return
      links.forEach(a => a.hash === '#'+entry.target.id ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'))
    })
  }, {rootMargin:'-18% 0px -55% 0px'})
  links.forEach(a => spy.observe(document.querySelector(a.hash)))
  spy.observe(document.getElementById('top'))
}

// Remove an unavailable capture instead of leaving a blank preview during a site update.
const screenImage = document.getElementById('screen')
const views = [...document.querySelectorAll('[data-view]')]
const descriptions = {
  downloads: 'Загрузки в Clover для Windows',
  servers: 'Окно Clover с текстовым каналом, чатом и списком участников',
  voice: 'Голосовой канал Clover с участниками звонка'
}
function setView(button) {
  const key = button.dataset.view
  const src = 'app-'+key+'.png'
  views.forEach(b => b.setAttribute('aria-pressed', b === button))
  screenImage.alt = descriptions[key]
  screenImage.parentNode.href = src
  screenImage.src = src
}
views.forEach(b => b.addEventListener('click', () => setView(b)))
function nextAvailable() {
  const current = views.find(b => b.getAttribute('aria-pressed') === 'true')
  current.hidden = true
  const next = views.find(b => !b.hidden)
  if (next) setView(next)
  else document.getElementById('app').hidden = true
}
screenImage.addEventListener('error',nextAvailable)
if (screenImage.complete && !screenImage.naturalWidth) nextAvailable()

function showInstructions() {
  const el = document.getElementById(location.hash.slice(1))
  if (!el) return
  if (el.matches('details')) el.open = true
  if (el.matches('.platforms article')) el.querySelector('details').open = true
}
window.addEventListener('hashchange',showInstructions)
showInstructions()

// Keep installer URLs on real links. The phone variant goes first on phones.
const choose = document.getElementById('choose')
const agent = navigator.userAgent
const platform = /Android/i.test(agent) ? 'android' : /iPhone|iPad|iPod/i.test(agent) ? 'ios' : 'windows'
const selected = choose.querySelector('[data-platform="'+platform+'"]')
selected.classList.add('yours')
if (platform !== 'windows') {
  const main = document.getElementById('hero-'+platform)
  document.getElementById('hero-windows').classList.remove('primary')
  main.classList.add('primary')
  main.parentNode.prepend(main)
  selected.parentNode.prepend(selected)
}
const viewer = document.getElementById('viewer')
if (typeof choose.showModal === 'function') {
  for (const dialog of [viewer,choose]) {
    dialog.addEventListener('click',e => { if (e.target === dialog) dialog.close() })
  }
  document.querySelectorAll('a[data-choose]').forEach(a => a.addEventListener('click',e => {
    e.preventDefault()
    toggleMenu(false)
    choose.showModal()
  }))
  choose.querySelectorAll('a.choice').forEach(a => a.addEventListener('click',() => choose.close()))
  document.querySelectorAll('[data-zoom]').forEach(a => a.addEventListener('click',e => {
    if (e.ctrlKey || e.shiftKey || e.metaKey) return
    e.preventDefault()
    const img = viewer.querySelector('img')
    img.src = a.href
    img.alt = a.querySelector('img')?.alt || 'Талисманы и цвета Clover'
    viewer.showModal()
  }))
}

// The two six-second recordings are aligned to the same samples.
// The waveforms are RMS measurements of the tracks, scaled together.
function initSoundDemo() {
  const demo = document.querySelector('.sound-demo')
  const modes = [...demo.querySelectorAll('[data-sound]')]
  const play = demo.querySelector('.sound-play')
  const seek = demo.querySelector('input')
  const time = demo.querySelector('time')
  const heights = {
    raw: [19,15,20,20,12,28,21,17,11,39,79,32,84,61,57,81,26,50,40,29,16,5,27,24,20,19,27,16,45,100,59,75,59,44,88,79,38,77,75,39,45,58,62,48,34,18,5,22,26,15,20,17,6,62,69,60,42,49,45,30,49,34,15,25,18,25,22,13,5,27,14,4],
    clean: [2,5,0,0,0,0,0,0,10,38,78,28,83,59,54,80,21,48,40,10,9,2,0,0,0,0,0,15,45,98,58,73,57,42,85,77,37,75,72,37,42,57,57,46,25,12,1,0,0,0,0,0,2,61,68,54,39,48,40,28,44,30,13,2,0,0,0,0,0,0,0,0]
  }
  const bars = heights.raw.map(() => demo.querySelector('.sound-wave').appendChild(document.createElement('i')))
  let track = demo.querySelector('#raw')
  let timer
  function render() {
    const pos = Math.min(6, track.currentTime)
    seek.value = Math.round(pos / 6 * 1000)
    time.textContent = '0:0' + Math.floor(pos)
    seek.setAttribute('aria-valuetext', time.textContent + ' из 0:06')
    bars.forEach((bar, i) => bar.classList.toggle('played', i < bars.length * pos / 6))
  }
  function sync() {
    const active = !track.paused && !track.ended
    play.classList.toggle('playing', active)
    play.setAttribute('aria-label', active ? 'Пауза' : 'Воспроизвести пример')
    clearInterval(timer)
    if (active) timer = setInterval(render, 60)
    render()
  }
  function start() {
    const audio = track
    if (audio.ended || audio.currentTime >= 6) audio.currentTime = 0
    audio.play().catch(error => {
      if (audio !== track || error.name === 'AbortError') return
      demo.querySelector('.sound-status').textContent = 'Не удалось включить звук. Попробуйте ещё раз.'
      sync()
    })
  }
  function selectMode(button) {
    const key = button.dataset.sound
    const next = demo.querySelector('#' + key)
    const resume = !track.paused
    const pos = track.ended ? 0 : track.currentTime
    if (next !== track) {
      track.pause()
      track = next
      track.currentTime = pos
      if (resume) start()
    }
    modes.forEach(b => b.setAttribute('aria-pressed', b === button))
    bars.forEach((bar,i) => { bar.style.height = heights[key][i] + '%' })
    sync()
  }
  demo.querySelectorAll('audio').forEach(audio => {
    for (const event of ['play','pause','ended','seeked','loadedmetadata']) audio.addEventListener(event, sync)
  })
  play.addEventListener('click', () => track.paused ? start() : track.pause())
  seek.addEventListener('input', () => { track.currentTime = seek.valueAsNumber * .006; render() })
  modes.forEach(b => b.addEventListener('click', () => selectMode(b)))
  selectMode(modes[0])
}
initSoundDemo()
