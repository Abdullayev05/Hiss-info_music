(() => {
    const add = (tag, cls, html = '') => {
        const el = document.createElement(tag);
        el.className = cls;
        el.innerHTML = html;
        document.body.appendChild(el);
        return el;
    };

    // 1) Scroll xətti və "yuxarı" düyməsi
    const line = add('div', 'scroll-line');
    const top = add('button', 'to-top', '↑');
    top.setAttribute('aria-label', 'Yuxarı qayıt');
    top.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    const onScroll = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        line.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
        top.classList.toggle('show', scrollY > 600);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 2) Siçanı izləyən işıq (yalnız kompüterdə)
    if (matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
        const glow = add('div', 'glow');
        addEventListener('mousemove', (e) => {
            glow.style.translate = `${e.clientX}px ${e.clientY}px`;
        }, { passive: true });
    }

    // 3) Eyni anda yalnız bir musiqi və ya klip səslənsin
    document.addEventListener('play', (e) => {
        document.querySelectorAll('audio, video').forEach((m) => {
            if (m !== e.target) m.pause();
        });
    }, true);

    // 4) Şəkilə klikləyəndə böyütmə
    const photos = [...new Set([...document.querySelectorAll('.gallery-item img')]
        .map((img) => img.src))];
    if (!photos.length) return;

    const box = add('dialog', 'lightbox',
        `<img alt="Şəkil">
         <button class="lb-close" aria-label="Bağla">×</button>
         <button class="lb-prev" aria-label="Əvvəlki">‹</button>
         <button class="lb-next" aria-label="Növbəti">›</button>`);
    box.setAttribute('data-lenis-prevent', '');

    let index = 0;
    const show = (i) => {
        index = (i + photos.length) % photos.length;
        box.querySelector('img').src = photos[index];
    };

    document.addEventListener('click', (e) => {
        const item = e.target.closest('.gallery-item');
        if (!item) return;
        show(photos.indexOf(item.querySelector('img').src));
        box.showModal();
    });

    box.querySelector('.lb-close').onclick = () => box.close();
    box.querySelector('.lb-prev').onclick = () => show(index - 1);
    box.querySelector('.lb-next').onclick = () => show(index + 1);
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    box.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') show(index - 1);
        if (e.key === 'ArrowRight') show(index + 1);
    });
})();