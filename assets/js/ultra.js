(() => {
    const make = (tag, cls, html = '') => {
        const el = document.createElement(tag);
        el.className = cls;
        el.innerHTML = html;
        return el;
    };
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ===== 1) Açılış introsu (hər sessiyada bir dəfə) =====
    let seen = false;
    try { seen = sessionStorage.getItem('hissIntro'); sessionStorage.setItem('hissIntro', '1'); } catch {}
    if (!seen && !calm) {
        const intro = make('div', 'intro', [...'HISS'].map((l, i) => `<b style="animation-delay:${i * 0.2}s">${l}</b>`).join(''));
        document.body.appendChild(intro);
        const close = () => intro.animate([{ opacity: 1 }, { opacity: 0, scale: 1.3 }], { duration: 600, fill: 'forwards' })
            .onfinish = () => intro.remove();
        intro.onclick = close;
        setTimeout(close, 2200);
    }

    // ===== 2) Əhval rejimləri: rəng + hava effekti =====
    const moods = [
        null,
        { name: 'Yağış', color: '#4aa8ff', bg: '#07111f', n: 160, vy: 11, vx: -2 },
        { name: 'Qar', color: '#e8f1ff', bg: '#101723', n: 120, vy: 1.2, vx: 0.5 },
        { name: 'Alov', color: '#ff6a2b', bg: '#160806', n: 90, vy: -2, vx: 0.3 }
    ];
    const sky = make('canvas', 'weather');
    document.body.appendChild(sky);
    const g = sky.getContext('2d');
    let mood = null, drops = [], frame;
    const baseBg = document.body.style.backgroundColor;

    const resize = () => { sky.width = innerWidth; sky.height = innerHeight; };
    addEventListener('resize', resize);
    resize();

    const rain = () => {
        g.clearRect(0, 0, sky.width, sky.height);
        drops.forEach((d) => {
            d.y = (d.y + mood.vy * d.s + sky.height) % sky.height;
            d.x = (d.x + mood.vx * d.s + sky.width) % sky.width;
            g.globalAlpha = 0.6;
            g.fillStyle = g.strokeStyle = mood.color;
            g.beginPath();
            if (mood.name === 'Yağış') {
                g.moveTo(d.x, d.y);
                g.lineTo(d.x + mood.vx * 2, d.y + 14 * d.s);
                g.stroke();
            } else {
                g.arc(d.x, d.y, d.s * 2.5, 0, Math.PI * 2);
                g.fill();
            }
        });
        frame = requestAnimationFrame(rain);
    };

    let moodIndex = 0;
    const nextMood = (btn) => {
        moodIndex = (moodIndex + 1) % moods.length;
        mood = moods[moodIndex];
        cancelAnimationFrame(frame);
        g.clearRect(0, 0, sky.width, sky.height);
        document.body.style.backgroundColor = mood ? mood.bg : baseBg;
        btn.title = mood ? mood.name : 'Əhval';
        if (!mood) { delete document.body.dataset.mood; return; }
        document.body.dataset.mood = mood.name;
        document.body.style.setProperty('--mood', mood.color);
        drops = Array.from({ length: mood.n }, () => ({
            x: Math.random() * sky.width, y: Math.random() * sky.height, s: Math.random() * 0.8 + 0.4
        }));
        if (!calm) rain();
    };

    // ===== 3) Hekayə formatında şəkillər =====
    const photos = [...new Set([...document.querySelectorAll('.gallery-item img')].map((i) => i.src))];
    const story = make('dialog', 'story', '<div class="progress"><i></i></div><button>✕</button><img alt="Şəkil">');
    document.body.appendChild(story);
    let at = 0, bar;
    const showStory = (i) => {
        if (!photos.length) return;
        at = (i + photos.length) % photos.length;
        const img = story.querySelector('img').cloneNode();
        img.src = photos[at];
        story.querySelector('img').replaceWith(img);
        bar?.cancel();
        bar = story.querySelector('.progress i').animate([{ width: '0%' }, { width: '100%' }], 4000);
        bar.onfinish = () => showStory(at + 1);
    };
    story.querySelector('button').onclick = () => story.close();
    story.addEventListener('click', (e) => {
        if (e.target.tagName !== 'IMG') return;
        const r = story.getBoundingClientRect();
        showStory(at + (e.clientX < r.left + r.width / 3 ? -1 : 1));
    });
    story.addEventListener('close', () => bar?.cancel());

    // ===== 4) Ritm studiyası (səslər brauzerdə yaradılır) =====
    const studio = make('dialog', 'studio', '<h3>🥁 Ritm studiyası</h3><div class="grid"></div><div class="tools"></div>');
    studio.setAttribute('data-lenis-prevent', '');
    document.body.appendChild(studio);
    let ctx, timer, step = 0, bpm = 100;

    const tone = (type, from, to, len, vol) => {
        const o = ctx.createOscillator(), v = ctx.createGain(), t = ctx.currentTime;
        o.type = type;
        o.frequency.setValueAtTime(from, t);
        o.frequency.exponentialRampToValueAtTime(to, t + len);
        v.gain.setValueAtTime(vol, t);
        v.gain.exponentialRampToValueAtTime(0.001, t + len);
        o.connect(v).connect(ctx.destination);
        o.start(t);
        o.stop(t + len);
    };
    const noise = (len, cut, vol) => {
        const buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain();
        src.buffer = buf;
        f.type = 'highpass';
        f.frequency.value = cut;
        v.gain.value = vol;
        src.connect(f).connect(v).connect(ctx.destination);
        src.start();
    };
    const sounds = [
        ['Kick', () => tone('sine', 150, 40, 0.35, 0.9), [0, 4]],
        ['Snare', () => noise(0.2, 1200, 0.5), [2, 6]],
        ['Hat', () => noise(0.05, 7000, 0.35), [0, 1, 2, 3, 4, 5, 6, 7]],
        ['Bass', () => tone('triangle', 70, 55, 0.3, 0.6), [0, 3, 6]]
    ];
    const rows = sounds.map(([name, play, pattern]) => {
        const row = make('div', 'row-s', `<span>${name}</span>`);
        const cells = Array.from({ length: 8 }, (_, i) => {
            const b = make('button', pattern.includes(i) ? 'on' : '');
            b.setAttribute('aria-label', `${name} ${i + 1}`);
            b.onclick = () => b.classList.toggle('on');
            row.appendChild(b);
            return b;
        });
        studio.querySelector('.grid').appendChild(row);
        return { play, cells };
    });
    const stop = () => {
        clearInterval(timer);
        timer = null;
        rows.forEach((r) => r.cells.forEach((b) => b.classList.remove('now')));
    };
    const start = () => {
        ctx = ctx || new AudioContext();
        ctx.resume();
        document.querySelectorAll('audio, video').forEach((m) => m.pause());
        stop();
        timer = setInterval(() => {
            rows.forEach((r) => {
                r.cells.forEach((b, i) => b.classList.toggle('now', i === step));
                if (r.cells[step].classList.contains('on')) r.play();
            });
            step = (step + 1) % 8;
        }, 30000 / bpm);
    };
    const tools = studio.querySelector('.tools');
    const tool = (text, fn) => {
        const b = make('button', '', text);
        b.onclick = fn;
        tools.appendChild(b);
    };
    tool('▶ Başla', start);
    tool('⏹ Dayan', stop);
    tool('🎲 Təsadüfi', () => rows.forEach((r) => r.cells.forEach((b) => b.classList.toggle('on', Math.random() < 0.3))));
    tool('✕ Bağla', () => studio.close());
    const speed = make('input', '');
    Object.assign(speed, { type: 'range', min: 60, max: 160, value: bpm, title: 'Temp' });
    speed.oninput = () => { bpm = +speed.value; if (timer) start(); };
    tools.appendChild(speed);
    studio.addEventListener('close', stop);

    // ===== 5) Sol tərəfdəki düymə paneli =====
    const dock = make('div', 'dock');
    [
        ['🌦', 'Əhval', nextMood],
        ['📸', 'Hekayələr', () => { story.showModal(); showStory(0); }],
        ['🥁', 'Ritm studiyası', () => studio.showModal()]
    ].forEach(([icon, label, fn]) => {
        const b = make('button', '', icon);
        b.title = label;
        b.setAttribute('aria-label', label);
        b.onclick = () => fn(b);
        dock.appendChild(b);
    });
    document.body.appendChild(dock);

    // ===== 6) Klikdə dalğa =====
    if (!calm) {
        addEventListener('pointerdown', (e) => {
            const r = make('span', 'ripple');
            r.style.left = `${e.clientX}px`;
            r.style.top = `${e.clientY}px`;
            document.body.appendChild(r);
            r.animate([{ scale: 1, opacity: 1 }, { scale: 6, opacity: 0 }], 600).onfinish = () => r.remove();
        });
    }
})();