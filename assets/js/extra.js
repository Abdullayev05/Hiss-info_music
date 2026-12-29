(() => {
    const $ = (s) => document.querySelector(s);
    const $$ = (s) => [...document.querySelectorAll(s)];
    const make = (tag, cls, html = '') => {
        const el = document.createElement(tag);
        el.className = cls;
        el.innerHTML = html;
        return el;
    };

    // ===== 1) Mahnı adları ilə axan zolaq =====
    const names = $$('.song-card > span').map((s) => s.textContent.trim());
    const half = names.map((n) => `<span>${n} ✦</span>`).join('');
    $('.hero-section')?.after(make('div', 'marquee', `<div class="marquee-track">${half}${half}</div>`));

    // ===== 2) Sayğaclar (rəqəmlər səhifədən hesablanır) =====
    const data = [
        ['.song-card', 'Mahnı'],
        ['.g-track-card', 'Albom treki'],
        ['.song-item', 'Akustik'],
        ['.clip-card', 'Klip']
    ];
    const stats = make('section', 'stats', data.map(([sel, label]) =>
        `<div><b data-to="${$$(sel).length}">0</b>${label}</div>`).join(''));
    $('.section_2')?.before(stats);

    new IntersectionObserver(([e], obs) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        const start = performance.now();
        requestAnimationFrame(function tick(now) {
            const p = Math.min((now - start) / 1600, 1);
            stats.querySelectorAll('b').forEach((b) => {
                b.textContent = Math.round(b.dataset.to * (1 - (1 - p) ** 3));
            });
            if (p < 1) requestAnimationFrame(tick);
        });
    }).observe(stats);

    // ===== 3) Təsadüfi mahnı düyməsi =====
    const random = make('button', 'btn-outline random', '🎲 Təsadüfi mahnı oxut');
    random.onclick = () => {
        const list = $$('.g-track-card + audio, .song-item audio');
        const a = list[Math.floor(Math.random() * list.length)];
        if (!a) return;
        a.currentTime = 0;
        a.play();
    };
    stats.after(random);

    // ===== 4) Albomda fırlanan val =====
    const art = $('.gatefold-left-art');
    if (art) {
        const disc = make('div', 'disc');
        art.prepend(disc);
        $$('.gatefold-track-grid audio').forEach((a) => {
            a.addEventListener('play', () => disc.classList.add('spin'));
            a.addEventListener('pause', () => disc.classList.remove('spin'));
        });
    }

    // ===== 5) Platformalar bölməsi =====
    const links = [
        ['Instagram', 'instagram.com', '#c13584'],
        ['TikTok', 'tiktok.com', '#009995'],
        ['YouTube', 'youtube.com', '#c4001a'],
        ['Spotify', 'spotify.com', '#14833b'],
        ['Apple Music', 'music.apple.com', '#b3263e']
    ].map(([name, host, color]) => {
        const url = $(`a[href*="${host}"]`)?.href;
        return url ? `<a href="${url}" target="_blank" rel="noopener" style="--c:${color}">${name}</a>` : '';
    }).join('');
    $('footer.footer')?.before(make('section', 'platforms', `<h2>Hiss-i izlə</h2><div>${links}</div>`));

    // ===== 6) Yan naviqasiya =====
    const sections = $$('.hero-section, .section_2, .section_3, .section_4, .gatefold-album-section, .section_6');
    const nav = make('nav', 'dots');
    sections.forEach((sec, i) => {
        const dot = make('button', '');
        dot.setAttribute('aria-label', `Bölmə ${i + 1}`);
        dot.onclick = () => sec.scrollIntoView({ behavior: 'smooth' });
        nav.appendChild(dot);
    });
    document.body.appendChild(nav);

    const spy = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (!e.isIntersecting) return;
            [...nav.children].forEach((d, i) => d.classList.toggle('on', sections[i] === e.target));
        });
    }, { rootMargin: '-50% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
})();