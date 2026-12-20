'use strict';
(() => {
  const size = 94028330, chunkSize = 6000000;
  const expected = '64e034f5331d19b6c01adb618556e7c15f7dcbc2abc2ee75c6477be27178e6ce';
  const panel = document.getElementById('next');
  const note = panel.querySelector('[role=status]');
  const progress = panel.querySelector('progress');
  const save = panel.querySelector('[download]');
  const cancel = panel.querySelector('#next-stop');
  const start = panel.querySelector('#next-start');
  let active = null;
  cancel.onclick = () => active?.abort();
  async function download() {
    if (active) return;
    if (save.href) { save.click(); return; }
    if (!window.crypto?.subtle) {
      note.textContent = 'Для проверки файла откройте сайт по HTTPS в современном браузере.';
      return;
    }
    const controller = active = new AbortController();
    const signal = controller.signal;
    cancel.hidden = progress.hidden = false;
    start.disabled = true;
    progress.value = 0;
    progress.max = size;
    note.textContent = 'Получаем Clover Next…';
    try {
      const bytes = new Uint8Array(size);
      let offset = 0, done = 0;
      async function worker() {
        while (offset < size) {
          const pos = offset;
          offset += chunkSize;
          const part = String(pos / chunkSize).padStart(2, '0');
          let data;
          for (let attempt = 0; attempt < 3; attempt++) {
            try {
              const response = await fetch('next/64e034f5/' + part + '.bin', {
                signal, cache: attempt ? 'reload' : 'default'
              });
              if (!response.ok) throw Error('HTTP ' + response.status);
              data = new Uint8Array(await response.arrayBuffer());
              if (data.length !== Math.min(chunkSize, size - pos)) throw Error('size');
              break;
            } catch (error) {
              if (signal.aborted || attempt === 2) throw error;
              await new Promise(resolve => setTimeout(resolve, 700 * (attempt + 1)));
            }
          }
          if (signal.aborted) return;
          bytes.set(data, pos);
          done += data.length;
          progress.value = done;
          note.textContent = 'Загрузка Clover Next · ' + Math.floor(done / size * 100) + ' %';
        }
      }
      await Promise.all([worker(), worker(), worker()]);
      if (signal.aborted) throw Error('stop');
      note.textContent = 'Проверяем SHA-256…';
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      if (signal.aborted) throw Error('stop');
      if (Array.from(digest, x => x.toString(16).padStart(2, '0')).join('') !== expected) throw Error('hash');
      save.href = URL.createObjectURL(new Blob([bytes], {type:'application/octet-stream'}));
      save.hidden = false;
      start.hidden = true;
      note.textContent = 'Файл проверен. Если загрузка не началась, нажмите «Сохранить EXE».';
      save.click();
    } catch (e) {
      note.textContent = signal.aborted ? 'Загрузка отменена.' : e.message === 'hash' ?
        'Контрольная сумма не совпала. Файл не сохранён.' : 'Не удалось скачать файл. Попробуйте ещё раз.';
      controller.abort();
    } finally {
      progress.hidden = cancel.hidden = true;
      start.disabled = false;
      active = null;
    }
  }
  start.hidden = false;
  start.onclick = download;
  document.querySelectorAll('[data-next]').forEach(a => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    panel.focus({preventScroll:true});
    download();
  }));
})();
