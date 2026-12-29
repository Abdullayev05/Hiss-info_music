(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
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

    // Hansı bölmədəsənsə, səhifənin rəngi ona uyğunlaşır
    const paint = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            const part = parts.find((p) => p.el === e.target);
            if (e.isIntersecting && !document.body.dataset.mood) document.body.style.backgroundColor = part.color;
        });
    }, { rootMargin: '-50% 0px -50% 0px' });
    parts.forEach((p) => paint.observe(p.el));

    if (calm) return;

    const move = () => words.forEach(({ w, el, dir }) => {
        const top = el.getBoundingClientRect().top;
        w.style.translate = `${dir * top * 0.35 - 100}px 0`;
    });
    addEventListener('scroll', move, { passive: true });
    move();
})();
