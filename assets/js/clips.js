(() => {
    const grid = document.getElementById('videoContainer');
    if (!grid) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ===== Başlıq =====
    const head = document.createElement('div');
    head.className = 'c-head';
    head.innerHTML = '<div class="film"></div><h1>KLİPLƏR</h1><div class="film"></div>';
    grid.before(head);

    // ===== Video rəngində arxa işıq =====
    const glow = document.createElement('canvas');
    glow.className = 'ambient';
    glow.width = 32;
    glow.height = 18;
    document.body.appendChild(glow);
    const g = glow.getContext('2d');
    let current = null;

    const paint = () => {
        if (!current || current.paused) return;
        g.drawImage(current, 0, 0, 32, 18);
        requestAnimationFrame(paint);
    };

    // ===== Oynayan klip böyüyür, qalanları solğunlaşır =====
    grid.addEventListener('play', (e) => {
        const video = e.target;
        grid.querySelectorAll('video').forEach((v) => { if (v !== video) v.pause(); });
        grid.querySelectorAll('.live').forEach((c) => c.classList.remove('live'));
        const card = video.closest('.video-name');
        if (!card) return;
        const changed = current !== video;
        current = video;
        card.classList.add('live');
        grid.classList.add('watching');
        glow.classList.add('on');
        paint();
        if (changed) setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
    }, true);

    const rest = (e) => {
        if (e.target !== current) return;
        grid.classList.remove('watching');
        glow.classList.remove('on');
    };
    grid.addEventListener('pause', rest, true);
    grid.addEventListener('ended', rest, true);

    // ===== Kartlar fırlanaraq açılır =====
    if (calm) return;
    const io = new IntersectionObserver((entries) => {
        let n = 0;
        entries.filter((e) => e.isIntersecting).forEach(({ target }) => {
            io.unobserve(target);
            target.classList.remove('c-hidden');
            target.animate(
                [{ opacity: 0, translate: '0 80px', transform: 'perspective(900px) rotateX(35deg)' },
                 { opacity: 1, translate: '0 0', transform: 'perspective(900px) rotateX(0)' }],
                { duration: 1000, delay: n++ * 130, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
            );
        });
    });

    // Kartları klipler.js sonradan yaradır, ona görə izləyirik
    const seen = new WeakSet();
    const scan = () => grid.querySelectorAll('.video-name').forEach((card) => {
        if (seen.has(card)) return;
        seen.add(card);
        card.classList.add('c-hidden');
        io.observe(card);
    });
    new MutationObserver(scan).observe(grid, { childList: true, subtree: true });
    scan();
})();