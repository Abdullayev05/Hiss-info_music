(() => {
    const $ = (s) => document.querySelector(s);
    const $$ = (s) => [...document.querySelectorAll(s)];
    const make = (tag, cls, text = '') => {
        const el = document.createElement(tag);
        el.className = cls;
        el.textContent = text;
        return el;
    };
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ===== Hero: yazılan mətn və aşağı ox =====
    const box = $('.hero-title-box');
    if (box) {
        const typed = make('p', 'typed');
        box.appendChild(typed);
        const phrases = ['Yeni kliplər', 'Akustik versiyalar', 'Albom mahnıları', 'Hiss dünyasına xoş gəldin'];
        let p = 0, n = 0, dir = 1;
        (function type() {
            n += dir;
            typed.textContent = phrases[p].slice(0, n);
            let wait = dir > 0 ? 80 : 35;
            if (n === phrases[p].length) { dir = -1; wait = 1800; }
            else if (n === 0) { dir = 1; p = (p + 1) % phrases.length; }
            setTimeout(type, wait);
        })();
    }
    $('.hero-section')?.appendChild(make('div', 'scroll-hint', '⌄'));

    // ===== Mahnılar: çalan kartda ekvalayzer =====
    $$('.song-card').forEach((card) => {
        const audio = card.querySelector('audio');
        if (!audio) return;
        const bars = make('div', 'bars');
        bars.append(make('i', ''), make('i', ''), make('i', ''));
        card.appendChild(bars);
        audio.addEventListener('play', () => card.classList.add('playing'));
        audio.addEventListener('pause', () => card.classList.remove('playing'));
    });

    // ===== Şəkillər: slayd şou (wow.js-dəki pəncərədən istifadə edir) =====
    const header = $('.gallery-left-header');
    if (header) {
        const show = make('button', 'btn-outline slideshow', '▶ Slayd şou');
        header.appendChild(show);
        show.onclick = () => {
            $('.gallery-item')?.click();
            const dialog = $('.lightbox');
            if (!dialog?.open) return;
            const timer = setInterval(() => dialog.querySelector('.lb-next').click(), 2800);
            dialog.addEventListener('close', () => clearInterval(timer), { once: true });
        };
    }

    // ===== Kliplər: video çalanda ətraf qaralır =====
    const videos = $$('.clip-card video');
    const cinema = () => document.body.classList.toggle('cinema', videos.some((v) => !v.paused && !v.ended));
    videos.forEach((v) => ['play', 'pause', 'ended'].forEach((ev) => v.addEventListener(ev, cinema)));
    const clips = $('.section_4');
    if (clips) {
        new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) videos.forEach((v) => v.pause());
        }).observe(clips);
    }

    // ===== Albom: fon üz qabığına uyğun dəyişir =====
    const album = $('.gatefold-album-section');
    const cover = $('#GatefoldActiveCover');
    if (album && cover) {
        const bg = make('div', 'album-ambient');
        album.prepend(bg);
        const sync = () => { bg.style.backgroundImage = `url("${cover.src}")`; };
        new MutationObserver(sync).observe(cover, { attributes: true, attributeFilter: ['src'] });
        sync();
    }

    // ===== Akustiklər: çalan mahnıdan notlar uçur =====
    if (!calm) {
        $$('.song-item audio').forEach((audio) => {
            let timer;
            audio.addEventListener('play', () => {
                clearInterval(timer);
                timer = setInterval(() => {
                    const r = $('.album-cover-wrapper').getBoundingClientRect();
                    const note = make('span', 'note', Math.random() > 0.5 ? '♪' : '♫');
                    note.style.left = `${r.left + Math.random() * r.width}px`;
                    note.style.top = `${r.top + r.height / 2}px`;
                    document.body.appendChild(note);
                    note.animate(
                        [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `${Math.random() * 80 - 40}px -180px` }],
                        { duration: 2200, easing: 'ease-out' }
                    ).onfinish = () => note.remove();
                }, 450);
            });
            audio.addEventListener('pause', () => clearInterval(timer));
        });
    }

    // ===== Footer: nəhəng yazı =====
    $('footer.footer')?.prepend(make('div', 'mega', 'HISS'));
})();