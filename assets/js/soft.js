(() => {
    // Animasiyaları istəməyən istifadəçilər üçün heç nə etmirik
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // 1) Yumşaq scroll (Lenis)
    if (window.Lenis) {
        new Lenis({ autoRaf: true, lerp: 0.08, allowNestedScroll: true });
    }

    if (!('IntersectionObserver' in window)) return;

    // 2) Aşağı endikcə elementlərin yumşaq görünməsi
    // [selektor, hansı tərəfdən gəlsin]
    const groups = [
        ['.hero-title-box', '-40px 0'],
        ['.heroSwiper', '40px 0'],
        ['.songs-left-header > *, .gallery-left-header > *, .clips-header-wrapper > *', '0 30px'],
        ['.card_word, .gallery-right-content, .video-swiper', '60px 0'],
        ['.gatefold-main-header, .section_6 > h2', '0 30px'],
        ['.gatefold-left-art, .album-side', '-40px 0'],
        ['.g-track-card, .song-item', '0 24px'],
        ['.footer-content', '0 30px']
    ];

    const from = new Map();

    const observer = new IntersectionObserver((entries) => {
        let order = 0;
        entries.forEach(({ target, isIntersecting }) => {
            if (!isIntersecting) return;
            observer.unobserve(target);
            target.classList.remove('reveal-hidden');
            target.animate(
                [
                    { opacity: 0, translate: from.get(target) },
                    { opacity: 1, translate: '0 0' }
                ],
                {
                    duration: 1000,
                    delay: order++ * 90,          // ardıcıl görünmə
                    easing: 'cubic-bezier(.22, 1, .36, 1)',
                    fill: 'backwards'
                }
            );
        });
    }, { rootMargin: '0px 0px -8% 0px' });

    groups.forEach(([selector, offset]) => {
        document.querySelectorAll(selector).forEach((el) => {
            from.set(el, offset);
            el.classList.add('reveal-hidden');
            observer.observe(el);
        });
    });
})();