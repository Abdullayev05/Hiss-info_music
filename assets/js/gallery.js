(() => {
    const grid = document.querySelector('.imgs-hiss');
    if (!grid) return;
    const cards = [...grid.children];
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ===== 1) Kino lentləri =====
    const sources = cards.map((c) => c.querySelector('img').getAttribute('src'))
        .sort(() => Math.random() - 0.5);
    const wall = document.createElement('div');
    wall.className = 'wall';
    wall.innerHTML = '<div class="strips"></div><h1>HISS</h1>';
    [0, 1, 2].forEach((row) => {
        const strip = document.createElement('div');
        strip.className = 'strip';
        const part = sources.slice(row * 10, row * 10 + 10);
        // Fasiləsiz fırlanma üçün eyni sıra iki dəfə qoyulur
        [...part, ...part].forEach((src) => {
            const img = new Image();
            img.src = src;
            img.alt = '';
            strip.appendChild(img);
        });
        wall.firstChild.appendChild(strip);
    });
    grid.closest('section').prepend(wall);

    // ===== 2) Siçanı izləyən işıq =====
    grid.addEventListener('pointermove', (e) => {
        const card = e.target.closest('.imgs-hiss > div');
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--x', `${e.clientX - r.left}px`);
        card.style.setProperty('--y', `${e.clientY - r.top}px`);
    });

    if (calm) return;

    // ===== 3) Bulanıqdan aydınlaşaraq açılma =====
    const io = new IntersectionObserver((entries) => {
        let n = 0;
        entries.filter((e) => e.isIntersecting).forEach(({ target }) => {
            io.unobserve(target);
            target.classList.remove('g-hidden');
            const side = target.getBoundingClientRect().left < innerWidth / 2 ? -50 : 50;
            target.animate(
                [{ opacity: 0, translate: `${side}px 70px`, filter: 'blur(14px)' },
                 { opacity: 1, translate: '0 0', filter: 'blur(0)' }],
                { duration: 1100, delay: n++ * 90, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
            );
        });
    });
    cards.forEach((c) => { c.classList.add('g-hidden'); io.observe(c); });

    if (window.Lenis) new Lenis({ autoRaf: true, lerp: 0.08 });
})();