(() => {
    const nameOf = (a) =>
        (a.closest('.song-card')?.querySelector(':scope > span')
        || a.closest('.song-item')?.querySelector('.song-title')
        || a.previousElementSibling?.querySelector('h4'))?.textContent.trim() || 'Hiss';

    // Hər bölmə öz orbitində fırlanır
    const groups = [
        ['.song-card audio', 190, '#e50914'],
        ['.gatefold-track-grid audio', 320, '#73a5c6'],
        ['.song-item audio', 460, '#b36bff']
    ];
    const planets = groups.flatMap(([sel, radius, color]) => {
        const list = [...document.querySelectorAll(sel)];
        return list.map((audio, i) => {
            const src = audio.closest('.song-card')?.querySelector('img').src;
            const img = src ? Object.assign(new Image(), { src }) : null;
            return { audio, img, radius, color, name: nameOf(audio), angle: i / list.length * Math.PI * 2 };
        });
    });
    if (!planets.length) return;

    const btn = document.createElement('button');
    btn.className = 'galaxy-btn';
    btn.textContent = '🪐 Hiss Qalaktikası';
    const box = document.createElement('dialog');
    box.className = 'galaxy';
    box.setAttribute('data-lenis-prevent', '');
    box.innerHTML = `<canvas></canvas>
        <div class="g-hint">Sürüklə: fırlat. Təkər və ya iki barmaq: yaxınlaşdır. Planetə toxun: dinlə.</div>
        <button class="g-exit">✕ Çıx</button>
        <div class="g-bar"><span></span><button>⏯</button></div>`;
    document.body.append(btn, box);

    const canvas = box.querySelector('canvas');
    const c = canvas.getContext('2d');
    const label = box.querySelector('.g-bar span');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stars = Array.from({ length: 450 }, () => ({
        x: (Math.random() - 0.5) * 2200, y: (Math.random() - 0.5) * 1400, z: (Math.random() - 0.5) * 2200
    }));

    let w, h, spin = 0, tilt = 0.45, zoom = 1, frame, current = null, hits = [];
    const pointers = new Map();
    let moved = 0, pinch = 0;

    const resize = () => {
        const d = Math.min(devicePixelRatio, 2);
        w = box.clientWidth;
        h = box.clientHeight;
        canvas.width = w * d;
        canvas.height = h * d;
        c.setTransform(d, 0, 0, d, 0, 0);
    };

    // 3D nöqtəni ekrana çevirmək
    const project = (x, y, z) => {
        const x1 = x * Math.cos(spin) - z * Math.sin(spin);
        const z1 = x * Math.sin(spin) + z * Math.cos(spin);
        const y2 = y * Math.cos(tilt) - z1 * Math.sin(tilt);
        const z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt);
        const fit = Math.min(1, w / 1000 + 0.25);
        const s = 900 / (900 + z2) * zoom * fit;
        return { x: w / 2 + x1 * s, y: h / 2 + y2 * s, s, z: z2 };
    };

    const circle = (x, y, r, fill) => {
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fillStyle = fill;
        c.fill();
    };

    const draw = (time) => {
        frame = requestAnimationFrame(draw);
        if (!calm && !pointers.size) spin += 0.0015;
        c.clearRect(0, 0, w, h);
        stars.forEach((st) => {
            const p = project(st.x, st.y, st.z);
            if (p.s > 0) circle(p.x, p.y, p.s * 1.1, '#ffffff88');
        });

        // Orbitlər
        groups.forEach(([, radius, color]) => {
            c.beginPath();
            for (let i = 0; i <= 80; i++) {
                const a = i / 80 * Math.PI * 2;
                const p = project(Math.cos(a) * radius, 0, Math.sin(a) * radius);
                i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y);
            }
            c.strokeStyle = color + '44';
            c.stroke();
        });

        const sun = { sun: true, ...project(0, 0, 0) };
        hits = planets.map((pl) => ({
            pl, ...project(Math.cos(pl.angle) * pl.radius, 0, Math.sin(pl.angle) * pl.radius)
        }));

        // Uzaqdakılar əvvəl çəkilir
        [...hits, sun].sort((a, b) => b.z - a.z).forEach((p) => {
            if (p.s <= 0) return;
            if (p.sun) {
                c.shadowBlur = 60;
                c.shadowColor = '#e50914';
                circle(p.x, p.y, 55 * p.s, '#b31b1b');
                c.shadowBlur = 0;
                c.fillStyle = '#fff';
                c.textAlign = 'center';
                c.font = `700 ${24 * p.s}px Quicksand, sans-serif`;
                c.fillText('HISS', p.x, p.y + 8 * p.s);
                return;
            }
            const { pl } = p;
            const on = pl.audio === current && !current.paused;
            const r = 22 * p.s * (on ? 1.4 + Math.sin(time / 180) * 0.15 : 1);
            c.shadowBlur = on ? 45 : 16;
            c.shadowColor = pl.color;
            circle(p.x, p.y, r, pl.color);
            c.shadowBlur = 0;
            if (pl.img?.complete && pl.img.naturalWidth) {
                c.save();
                c.beginPath();
                c.arc(p.x, p.y, r - 2, 0, Math.PI * 2);
                c.clip();
                c.drawImage(pl.img, p.x - r, p.y - r, r * 2, r * 2);
                c.restore();
            }
            c.fillStyle = on ? '#fff' : '#ffffffbb';
            c.textAlign = 'center';
            c.font = `${Math.max(9, 12 * p.s)}px Quicksand, sans-serif`;
            c.fillText(pl.name, p.x, p.y + r + 14 * p.s);
        });
        label.textContent = current ? '♫ ' + current.dataset.title : 'Bir planet seç';
    };

    const clampZoom = (z) => Math.min(2.2, Math.max(0.5, z));
    const spread = () => {
        const [a, b] = [...pointers.values()];
        return Math.hypot(a.x - b.x, a.y - b.y);
    };

    canvas.addEventListener('pointerdown', (e) => {
        canvas.setPointerCapture(e.pointerId);
        if (!pointers.size) moved = 0;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2) { pinch = spread(); moved = 99; }
    });
    canvas.addEventListener('pointermove', (e) => {
        const last = pointers.get(e.pointerId);
        if (!last) return;
        const dx = e.clientX - last.x, dy = e.clientY - last.y;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2) {
            const d = spread();
            if (pinch) zoom = clampZoom(zoom * d / pinch);
            pinch = d;
            return;
        }
        moved += Math.abs(dx) + Math.abs(dy);
        spin -= dx * 0.005;
        tilt = Math.min(1.3, Math.max(0.1, tilt + dy * 0.004));
    });
    canvas.addEventListener('pointerup', (e) => {
        pointers.delete(e.pointerId);
        if (moved > 8 || pointers.size) return;
        const r = canvas.getBoundingClientRect();
        const hit = [...hits].sort((a, b) => a.z - b.z)
            .find((p) => Math.hypot(p.x - (e.clientX - r.left), p.y - (e.clientY - r.top)) < Math.max(24, 30 * p.s));
        if (!hit) return;
        const a = hit.pl.audio;
        if (a === current && !a.paused) a.pause();
        else a.play();
    });
    canvas.addEventListener('pointercancel', (e) => pointers.delete(e.pointerId));
    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        zoom = clampZoom(zoom - e.deltaY * 0.001);
    }, { passive: false });

    planets.forEach((p) => p.audio.addEventListener('play', () => {
        current = p.audio;
        current.dataset.title = p.name;
    }));
    box.querySelector('.g-bar button').onclick = () => {
        if (current) current.paused ? current.play() : current.pause();
    };

    btn.onclick = () => {
        box.showModal();
        resize();
        frame = requestAnimationFrame(draw);
    };
    box.querySelector('.g-exit').onclick = () => box.close();
    box.addEventListener('close', () => {
        cancelAnimationFrame(frame);
        pointers.clear();
    });
    addEventListener('resize', () => { if (box.open) resize(); });
})();