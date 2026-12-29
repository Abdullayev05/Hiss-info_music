(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tracks = [...document.querySelectorAll('audio[src]')];

    const nameOf = (a) =>
        (a.closest('.song-card')?.querySelector(':scope > span')
        || a.closest('.song-item')?.querySelector('.song-title')
        || a.previousElementSibling?.querySelector('h4'))?.textContent.trim() || 'Hiss';

    // ===== 1) Mini pleyer =====
    const mini = document.createElement('div');
    mini.className = 'mini';
    mini.innerHTML = `
        <div class="mini-title"></div>
        <div>
            <button data-a="prev" aria-label="Əvvəlki">⏮</button>
            <button data-a="toggle" aria-label="Oxut və ya dayandır">⏸</button>
            <button data-a="next" aria-label="Növbəti">⏭</button>
            <button data-a="shuffle" aria-label="Qarışıq">🔀</button>
        </div>
        <canvas width="90" height="34"></canvas>
        <input type="range" min="0" max="100" value="0" step="0.1" aria-label="Mahnının yeri">`;
    document.body.appendChild(mini);

    const title = mini.querySelector('.mini-title');
    const bar = mini.querySelector('input');
    const toggle = mini.querySelector('[data-a="toggle"]');
    let current = null, shuffle = false;

    const step = (dir) => {
        if (!current) return;
        const list = tracks.filter((t) => t.closest('section') === current.closest('section'));
        let i = list.indexOf(current) + dir;
        if (shuffle && list.length > 1) {
            do i = Math.floor(Math.random() * list.length); while (list[i] === current);
        }
        const next = list[(i + list.length) % list.length];
        next.currentTime = 0;
        next.play();
    };

    mini.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn || !current) return;
        const a = btn.dataset.a;
        if (a === 'toggle') current.paused ? current.play() : current.pause();
        if (a === 'prev') step(-1);
        if (a === 'next') step(1);
        if (a === 'shuffle') shuffle = btn.classList.toggle('on');
    });

    bar.oninput = () => {
        if (current?.duration) current.currentTime = bar.value / 100 * current.duration;
    };

    // ===== 2) Ekvalayzer (yalnız http/https ilə açılanda) =====
    const canvas = mini.querySelector('canvas');
    const g = canvas.getContext('2d');
    const linked = new WeakSet();
    let ctx, analyser, data;

    const connect = (audio) => {
        if (!location.protocol.startsWith('http') || !window.AudioContext) return;
        if (new URL(audio.src).origin !== location.origin) return;
        if (!ctx) {
            ctx = new AudioContext();
            analyser = ctx.createAnalyser();
            analyser.fftSize = 64;
            analyser.connect(ctx.destination);
            data = new Uint8Array(analyser.frequencyBinCount);
            draw();
        }
        ctx.resume();
        if (!linked.has(audio)) {
            ctx.createMediaElementSource(audio).connect(analyser);
            linked.add(audio);
        }
    };

    function draw() {
        requestAnimationFrame(draw);
        analyser.getByteFrequencyData(data);
        g.clearRect(0, 0, 90, 34);
        g.fillStyle = '#e50914';
        for (let i = 0; i < 15; i++) {
            const h = Math.max(2, data[i] / 255 * 34);
            g.fillRect(i * 6, 34 - h, 4, h);
        }
    }

    tracks.forEach((a) => {
        a.addEventListener('play', () => {
            current = a;
            connect(a);
            title.textContent = nameOf(a);
            toggle.textContent = '⏸';
            mini.classList.add('show');
            document.body.classList.add('has-mini');
        });
        a.addEventListener('pause', () => { if (a === current) toggle.textContent = '▶'; });
        a.addEventListener('timeupdate', () => {
            if (a === current && a.duration) bar.value = a.currentTime / a.duration * 100;
        });
        a.addEventListener('ended', () => { if (a === current) step(1); });
    });

    // ===== 3) Klaviatura: Space = pauza, Shift + ox = mahnı dəyişmək =====
    document.addEventListener('keydown', (e) => {
        if (!current || e.target.closest('input, textarea, button, a, dialog')) return;
        if (e.code === 'Space') {
            e.preventDefault();
            current.paused ? current.play() : current.pause();
        }
        if (e.shiftKey && e.key === 'ArrowRight') step(1);
        if (e.shiftKey && e.key === 'ArrowLeft') step(-1);
    });

    // ===== 4) Sevimli akustik mahnılar =====
    let favs = [];
    try { favs = JSON.parse(localStorage.getItem('hissFavs')) || []; } catch {}

    document.querySelectorAll('.song-item').forEach((item) => {
        const name = item.querySelector('.song-title').textContent.trim();
        const heart = document.createElement('button');
        heart.className = 'fav' + (favs.includes(name) ? ' on' : '');
        heart.textContent = '♥';
        heart.setAttribute('aria-label', 'Sevimlilərə əlavə et');
        heart.onclick = (e) => {
            e.stopPropagation();
            const on = heart.classList.toggle('on');
            favs = on ? [...favs, name] : favs.filter((n) => n !== name);
            try { localStorage.setItem('hissFavs', JSON.stringify(favs)); } catch {}
        };
        item.querySelector('.song-duration').before(heart);
    });

    if (calm) return;

    // ===== 5) Kartlarda 3D əyilmə =====
    if (matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('.song-card, .clip-card, .art-frame').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5;
                const y = (e.clientY - r.top) / r.height - 0.5;
                card.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
            });
            card.addEventListener('mouseleave', () => { card.style.transform = ''; });
        });
    }

    // ===== 6) Hero-da uçuşan hissəciklər =====
    const hero = document.querySelector('.hero-section');
    if (!hero) return;
    const sky = document.createElement('canvas');
    sky.className = 'stars';
    hero.prepend(sky);
    const s = sky.getContext('2d');
    let dots = [], visible = true;

    const resize = () => {
        sky.width = hero.clientWidth;
        sky.height = hero.clientHeight;
        dots = Array.from({ length: Math.min(90, sky.width / 14) }, () => ({
            x: Math.random() * sky.width,
            y: Math.random() * sky.height,
            r: Math.random() * 2 + 0.5,
            v: Math.random() * 0.4 + 0.1
        }));
    };
    addEventListener('resize', resize);
    resize();
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);

    (function fly() {
        requestAnimationFrame(fly);
        if (!visible) return;
        s.clearRect(0, 0, sky.width, sky.height);
        s.fillStyle = 'rgba(154,162,255,.6)';
        dots.forEach((d) => {
            d.y = d.y < 0 ? sky.height : d.y - d.v;
            s.beginPath();
            s.arc(d.x, d.y, d.r, 0, Math.PI * 2);
            s.fill();
        });
    })();
})();