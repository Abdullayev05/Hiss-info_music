(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = matchMedia('(max-width: 768px)').matches;

    // ===== 1) Bölmə rəngləri, ayırıcılar və nəhəng sözlər =====
    const parts = [
        ['.hero-section', null, '#0b0d10'],
        ['.section_2', 'MAHNILAR', '#140a14'],
        ['.section_3', 'ŞƏKİLLƏR', '#081320'],
        ['.section_4', null, '#0b0d12'],
        ['.gatefold-album-section', null, '#0a1526'],
        ['.section_6', 'AKUSTİK', '#170808']
    ].map(([sel, word, color]) => ({ el: document.querySelector(sel), word, color }))
        .filter((p) => p.el);

    const words = [];
    parts.forEach(({ el, word }, i) => {
        if (i) {
            const beam = document.createElement('div');
            beam.className = 'beam';
            el.before(beam);
            new IntersectionObserver(([e]) => beam.classList.toggle('on', e.isIntersecting)).observe(beam);
        }
        if (word) {
            const w = document.createElement('div');
            w.className = 'bigword';
            w.textContent = word;
            el.appendChild(w);
            words.push({ w, el, dir: words.length % 2 ? 1 : -1 });
        }
    });

    const paint = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            const part = parts.find((p) => p.el === e.target);
            if (e.isIntersecting && !document.body.dataset.mood && part) {
                document.body.style.backgroundColor = part.color;
            }
        });
    }, { rootMargin: '-50% 0px -50% 0px' });
    parts.forEach((p) => paint.observe(p.el));

    if (!calm) {
        const move = () => words.forEach(({ w, el, dir }) => {
            const top = el.getBoundingClientRect().top;
            w.style.translate = `${dir * top * 0.35 - 100}px 0`;
        });
        addEventListener('scroll', move, { passive: true });
        move();
    }

    // ===== 2) Hero-da səssiz video fon =====
    const START = 10, END = 20;
    const hero = document.querySelector('.hero-section');
    const source = document.querySelector('.clip-card video source')?.getAttribute('src');

    if (hero && source && !calm) {
        const video = document.createElement('video');
        video.className = 'hero-video';
        Object.assign(video, {
            src: source,
            muted: true,
            playsInline: true,
            preload: isMobile ? 'metadata' : 'auto'
        });
        hero.classList.add('has-video');
        hero.prepend(video);

        let visible = true;
        const busy = () => [...document.querySelectorAll('audio, video')].some((m) => m !== video && !m.paused);
        const resume = () => { if (visible && !busy()) video.play().catch(() => {}); };

        video.addEventListener('loadedmetadata', () => { video.currentTime = START; resume(); });
        video.addEventListener('playing', () => video.classList.add('ready'));
        video.addEventListener('timeupdate', () => { if (video.currentTime >= END) video.currentTime = START; });
        document.addEventListener('pause', (e) => { if (e.target !== video) setTimeout(resume, 300); }, true);
        new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            visible ? resume() : video.pause();
        }).observe(hero);
    }

    // ===== 3) Mahnı vitrini =====
    const spot = document.createElement('dialog');
    spot.className = 'spot';
    spot.setAttribute('data-lenis-prevent', '');
    spot.innerHTML = `<div class="spot-bg"></div>
        <button class="spot-close">✕</button>
        <img class="spot-cover" alt="">
        <div class="spot-info"><h2></h2>
            <button class="spot-play">▶ Dinlə</button>
            <button class="spot-clip">🎬 Klipə bax</button>
        </div>`;
    document.body.appendChild(spot);
    const $ = (s) => spot.querySelector(s);
    const lower = (t) => t.trim().toLocaleLowerCase('az');
    let audio = null, clip = null;
    const label = () => { $('.spot-play').textContent = audio && !audio.paused ? '⏸ Dayandır' : '▶ Dinlə'; };

    document.querySelectorAll('.song-card').forEach((card) => {
        const player = card.querySelector('audio');
        player?.addEventListener('play', label);
        player?.addEventListener('pause', label);
        card.addEventListener('click', (e) => {
            if (e.target.closest('.play-button') || !player) return;
            const name = card.querySelector(':scope > span')?.textContent.trim() || '';
            const img = card.querySelector('img')?.src || '';
            audio = player;
            clip = [...document.querySelectorAll('.clip-card')]
                .find((c) => lower(c.querySelector('h4')?.textContent || '') === lower(name));
            $('h2').textContent = name;
            $('.spot-cover').src = img;
            $('.spot-bg').style.backgroundImage = img ? `url("${img}")` : '';
            $('.spot-clip').hidden = !clip;
            label();
            spot.showModal();
        });
    });

    $('.spot-play').onclick = () => {
        if (!audio) return;
        audio.paused ? audio.play() : audio.pause();
    };
    $('.spot-clip').onclick = () => {
        spot.close();
        audio?.pause();
        if (!clip) return;
        const idx = clip.parentElement ? [...clip.parentElement.children].indexOf(clip) : 0;
        document.querySelector('.video-swiper')?.swiper?.slideTo(idx);
        document.querySelector('.section_4')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        clip.querySelector('video')?.play();
    };
    $('.spot-close').onclick = () => spot.close();
})();
