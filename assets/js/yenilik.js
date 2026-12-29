(() => {
  const make = (tag, cls, html = '') => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });
  const grid = document.querySelector('.imgs-words');
  const months = ['yanvar','fevral','mart','aprel','may','iyun','iyul','avqust','sentyabr','oktyabr','noyabr','dekabr'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const low = s => s.toLocaleLowerCase('az');

  const songs = [...grid.querySelectorAll('.song-container')].map(card => {
    const date = card.querySelector('.online-date').textContent.split(':').pop().trim();
    const [a, b, c] = date.split(/\s+/);
    const year = +(c || a);
    const month = b ? months.indexOf(b.replace('İ', 'I').toLowerCase()) : 0;
    return {
      card, year,
      time: new Date(year, month, b ? +a : 1).getTime(),
      title: card.querySelector('.song-title').textContent.trim(),
      img: card.querySelector('img'),
      lyrics: card.querySelector('details p'),
      text: low(card.textContent.replace(/\s+/g, ' '))
    };
  });

  // Alətlər paneli
  const years = [...new Set(songs.map(s => s.year))].sort((a, b) => b - a);
  const tools = make('div', 'alet', `
    <input type="search" placeholder="Mahnı adı və ya sözlərdən axtar…" aria-label="Axtar">
    <button type="button" id="sira">Əvvəlcə yenilər</button>
    <div class="alet" style="width:100%;margin:0">${['Hamısı', ...years].map((y, i) =>
      `<button type="button" data-il="${y}" aria-pressed="${!i}">${y}</button>`).join('')}</div>
    <p class="say" aria-live="polite"></p>`);
  grid.before(tools);
  const search = tools.querySelector('input');
  let year = 'Hamısı', newest = true;

  function filter() {
    const q = low(search.value.trim());
    let n = 0;
    songs.forEach(s => {
      s.card.hidden = !(s.text.includes(q) && (year === 'Hamısı' || s.year === +year));
      if (!s.card.hidden) n++;
    });
    tools.querySelector('.say').textContent = n ? `${n} mahnı` : 'Mahnı tapılmadı. Başqa söz və ya il seçin.';
  }
  const sort = () => [...songs].sort((a, b) => newest ? b.time - a.time : a.time - b.time)
    .forEach(s => grid.append(s.card));
  search.oninput = filter;
  tools.querySelectorAll('[data-il]').forEach(btn => btn.onclick = () => {
    year = btn.dataset.il;
    tools.querySelectorAll('[data-il]').forEach(x => x.setAttribute('aria-pressed', x === btn));
    filter();
  });
  tools.querySelector('#sira').onclick = e => {
    newest = !newest;
    e.target.textContent = newest ? 'Əvvəlcə yenilər' : 'Əvvəlcə köhnələr';
    sort();
  };

  // Böyük oxu pəncərəsi
  const box = make('dialog', 'oxu', `
    <header><img alt=""><h2></h2><button type="button" data-a="bagla" aria-label="Bağla">✕</button></header>
    <div class="metn"></div>
    <nav>
      <button type="button" data-a="evvel" aria-label="Əvvəlki mahnı">‹</button>
      <button type="button" data-a="kicik" aria-label="Yazını kiçilt">A−</button>
      <button type="button" data-a="avto" aria-pressed="false">Avto sürüşmə</button>
      <button type="button" data-a="boyut" aria-label="Yazını böyüt">A+</button>
      <button type="button" data-a="novbeti" aria-label="Növbəti mahnı">›</button>
    </nav>`);
  document.body.append(box);
  const text = box.querySelector('.metn'), auto = box.querySelector('[data-a=avto]');
  let current, size = 19, timer;
  const stop = () => { clearInterval(timer); timer = 0; auto.setAttribute('aria-pressed', false); };
  function show(s) {
    stop();
    current = s;
    box.querySelector('img').src = s.img.src;
    box.querySelector('h2').textContent = s.title;
    text.replaceChildren(...s.lyrics.cloneNode(true).childNodes);
    if (!box.open) box.showModal();
    text.scrollTop = 0;
  }
  const move = step => {
    const list = [...grid.querySelectorAll('.song-container:not([hidden])')];
    const i = list.indexOf(current.card);
    show(songs.find(s => s.card === list[(i + step + list.length) % list.length]));
  };
  const actions = {
    bagla: () => box.close(),
    evvel: () => move(-1),
    novbeti: () => move(1),
    kicik: () => text.style.setProperty('--fs', (size = Math.max(14, size - 2)) + 'px'),
    boyut: () => text.style.setProperty('--fs', (size = Math.min(32, size + 2)) + 'px'),
    avto: () => {
      if (timer) return stop();
      auto.setAttribute('aria-pressed', true);
      timer = setInterval(() => text.scrollTop += 1, 55);
    }
  };
  box.onclick = e => {
    if (e.target === box) return box.close();
    actions[e.target.closest('button')?.dataset.a]?.();
  };
  box.onclose = stop;

  // Kartlar: eyni vaxtda bir söz pəncərəsi, əyilmə, görünmə animasiyası
  const reveal = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    reveal.unobserve(e.target);
    e.target.animate([{ opacity: 0, translate: '0 50px', scale: .94 }, { opacity: 1, translate: '0 0', scale: 1 }],
      { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' });
  }), { threshold: .1 });

  songs.forEach(s => {
    const { card } = s;
    const details = card.querySelector('details');
    const big = make('button', 'boyuk', 'Böyük ekranda oxu');
    big.type = 'button';
    big.onclick = () => show(s);
    details.after(big);
    details.addEventListener('toggle', () => {
      if (details.open) songs.forEach(o => { if (o !== s) o.card.querySelector('details').open = false; });
      card.style.transform = '';
    });
    if (calm) return;
    reveal.observe(card);
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', x * 100 + '%');
      card.style.setProperty('--my', y * 100 + '%');
      if (e.pointerType === 'mouse' && !details.open)
        card.style.transform = `perspective(800px) rotateX(${(.5 - y) * 7}deg) rotateY(${(x - .5) * 7}deg)`;
    });
    card.addEventListener('pointerleave', () => card.style.transform = '');
  });

  // Oxuma xətti və yuxarı düyməsi
  const line = make('div', 'xett');
  const up = make('button', 'yuxari', '↑');
  up.type = 'button';
  up.setAttribute('aria-label', 'Yuxarı qayıt');
  up.onclick = () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  document.body.append(line, up);
  addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    line.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    up.classList.toggle('gorun', scrollY > 600);
  }, { passive: true });

  sort();
  filter();
})();
