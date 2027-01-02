(() => {
  const english = document.documentElement.lang === 'en';
  const player = document.querySelector('#player');
  const share = document.querySelector('#share');
  const notice = document.querySelector('.notice');
  const url = document.querySelector('link[rel=canonical]').href;
  const field = share.querySelector('input');
  const video = player.querySelector('video');
  const chapters = player.querySelector('.chapters');
  const button = document.querySelector('.qr-open');
  const films = [...document.querySelectorAll('.film')];
  let pending, timer;
  const pop = (dialog) => {
    if (!dialog.open) dialog.showModal();
  };
  const tell = msg => {
    clearTimeout(timer);
    notice.textContent = msg;
    timer = setTimeout(() => {notice.textContent = ''}, 2300);
  };
  button.onclick = () => pop(share);
  field.onclick = () => field.select();
  document.querySelectorAll('.copy').forEach(el => el.onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      if (share.open) share.close();
      tell(english ? 'Résumé link copied' : '已复制简历链接');
    } catch {
      if (share.showModal) {pop(share);field.focus();field.select()}
      else window.prompt(english ? 'Copy résumé link' : '复制简历链接',url);
    }
  });
  [player, share].forEach(dialog => {
    dialog.querySelector('.dismiss').onclick = () => dialog.close();
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
    });
  });
  function start(at) {
    pending = at;
    if (video.readyState >= 1) {video.currentTime = at;pending = undefined}
    video.play().catch(() => {}); // Native controls remain available when autoplay is disabled.
  }
  video.onloadedmetadata = () => {
    if (pending !== undefined) video.currentTime = pending;
    pending = undefined;
  };
  const stamp = sec => [Math.floor(sec/60),sec%60].map(n => String(n).padStart(2,'0')).join(':');
  function show(film, at=0, play=true) {
    document.querySelector('#video-name').textContent = film.dataset.label;
    video.poster = film.querySelector('img').src;
    video.src = film.href;
    video.setAttribute('aria-label',film.dataset.label);
    chapters.replaceChildren();
    for (const cue of film.dataset.chapters.split('|')) {
      const [sec, ...words] = cue.split(' ');
      const label = words.join(' ');
      const b = document.createElement('button');
      const t = document.createElement('time');
      t.textContent = stamp(+sec);
      b.append(t,label);
      b.onclick = () => start(+sec);
      chapters.append(b);
    }
    const direct = document.createElement('a');
    direct.href = film.href;
    direct.textContent = english ? 'Open video ↗' : '单独打开 ↗';
    direct.target = '_blank';
    direct.rel = 'noopener';
    chapters.append(direct);
    pop(player);
    if (play) start(at);
  }
  player.onclose = () => {
    video.pause();
    pending = undefined;
    video.removeAttribute('src');
    video.load();
    if (films.some(film => location.hash === '#' + film.id)) {
      history.replaceState(null,'',location.pathname + location.search);
    }
  };
  if (!player.showModal) {button.hidden = true;return}
  document.querySelectorAll('.film, [data-play]').forEach(link => {
    link.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const film = link.dataset.play ? document.getElementById(link.dataset.play) : link;
      if (!film) return;
      e.preventDefault();
      show(film,Number(link.dataset.at || 0));
    };
  });
  function fromPDF(){
    const film = films.find(f => location.hash === '#' + f.id);
    if (film) show(film,0,false);
  }
  window.addEventListener('hashchange',fromPDF);
  fromPDF();
})();
