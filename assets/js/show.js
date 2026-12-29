(() => {
    // ===== 1) Hero-da səssiz video fon =====
    const START = 10, END = 20; // klipin hansı saniyələri təkrarlansın
    const hero = document.querySelector('.hero-section');
    const source = document.querySelector('.clip-card video source')?.getAttribute('src');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (hero && source && !calm) {
        const video = document.createElement('video');
        video.className = 'hero-video';
        Object.assign(video, { src: source, muted: true, playsInline: true, preload: 'auto' });
        hero.classList.add('has-video');
        hero.prepend(video);

        let visible = true;
        // Musiqi və ya klip çalırsa, fon videosu ona mane olmasın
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

    // ===== 2) Mahnı vitrini =====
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
            const name = card.querySelector(':scope > span').textContent.trim();
            const img = card.querySelector('img').src;
            audio = player;
            clip = [...document.querySelectorAll('.clip-card')]
                .find((c) => lower(c.querySelector('h4').textContent) === lower(name));
            $('h2').textContent = name;
            $('.spot-cover').src = img;
            $('.spot-bg').style.backgroundImage = `url("${img}")`;
            $('.spot-clip').hidden = !clip;
            label();
            spot.showModal();
        });
    });

    $('.spot-play').onclick = () => { audio.paused ? audio.play() : audio.pause(); };
    $('.spot-clip').onclick = () => {
        spot.close();
        audio.pause();
        document.querySelector('.video-swiper').swiper?.slideTo([...clip.parentElement.children].indexOf(clip));
        document.querySelector('.section_4').scrollIntoView({ behavior: 'smooth', block: 'center' });
        clip.querySelector('video').play();
    };
    $('.spot-close').onclick = () => spot.close();
})();