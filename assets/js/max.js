(() => {
    const tracks = [...document.querySelectorAll('audio[src]')];
    const nameOf = (a) =>
        (a.closest('.song-card')?.querySelector(':scope > span')
        || a.closest('.song-item')?.querySelector('.song-title')
        || a.previousElementSibling?.querySelector('h4'))?.textContent.trim() || 'Hiss';
    const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
    const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
    const el = (tag, cls, html = '') => {
        const n = document.createElement(tag);
        n.className = cls;
        n.innerHTML = html;
        return n;
    };
    const chip = (text, fn) => {
        const b = el('button', '');
        b.type = 'button';
        b.textContent = text;
        b.onclick = () => fn(b);
        return b;
    };
    const play = (a) => { a.currentTime = 0; a.play(); };

    const openBtn = el('button', 'hub-btn', '♫');
    openBtn.setAttribute('aria-label', 'Musiqi mərkəzi');
    const hub = el('dialog', 'hub', `
        <button data-close>✕ Bağla</button>
        <h3>🔍 Mahnı axtar (Ctrl + K)</h3><input type="search" placeholder="Mahnının adı..."><div id="found"></div>
        <h3>🎚 Səs və sürət</h3>
        <label>Səs <input id="vol" type="range" min="0" max="1" step="0.05"></label>
        <label>Sürət <input id="speed" type="range" min="0.75" max="1.25" step="0.05" value="1"></label>
        <h3>🌙 Yuxu taymeri</h3><div id="sleep"></div>
        <h3>🔥 Ən çox dinlədiklərin</h3><div id="top"></div>
        <h3>🎮 Mahnını tap</h3><p id="qtext">5 saniyə dinlə və adını seç.</p><div id="quiz"></div>
        <h3>✨ Daha nələr</h3><div id="more"></div>`);
    hub.setAttribute('data-lenis-prevent', '');
    document.body.append(openBtn, hub);
    const q = (s) => hub.querySelector(s);

    // ===== Axtarış =====
    const search = q('input[type=search]');
    const find = () => {
        const text = search.value.toLocaleLowerCase('az');
        q('#found').replaceChildren(...tracks
            .filter((a) => text && nameOf(a).toLocaleLowerCase('az').includes(text))
            .map((a) => chip('▶ ' + nameOf(a), () => play(a))));
    };
    search.oninput = find;

    // ===== Səs və sürət =====
    const vol = q('#vol'), speed = q('#speed');
    vol.value = load('hissVol', 1);
    const apply = () => tracks.forEach((a) => { a.volume = vol.value; a.playbackRate = speed.value; });
    vol.oninput = () => { apply(); save('hissVol', +vol.value); };
    speed.oninput = apply;
    apply();

    // ===== Yuxu taymeri =====
    let timer;
    [0, 10, 20, 30, 60].forEach((min) => q('#sleep').append(chip(min ? `${min} dəq` : 'Söndür', (b) => {
        clearTimeout(timer);
        q('#sleep').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b && min > 0));
        if (min) timer = setTimeout(() => {
            tracks.forEach((a) => a.pause());
            b.classList.remove('on');
        }, min * 60000);
    })));

    // ===== Statistika və telefonun kilid ekranı =====
    const plays = load('hissPlays', {});
    const drawTop = () => {
        const best = Object.entries(plays).sort((a, b) => b[1] - a[1]).slice(0, 5);
        q('#top').replaceChildren(...best.map(([name, n]) => chip(`${name} · ${n}`, () => {
            const a = tracks.find((t) => nameOf(t) === name);
            if (a) play(a);
        })));
    };
    let current = null, quizOn = false, stopTimer;
    tracks.forEach((a) => a.addEventListener('play', () => {
        current = a;
        if (quizOn) return;
        if (a.currentTime < 1) {
            plays[nameOf(a)] = (plays[nameOf(a)] || 0) + 1;
            save('hissPlays', plays);
            drawTop();
        }
        if ('mediaSession' in navigator) {
            navigator.mediaSession.metadata = new MediaMetadata({ title: nameOf(a), artist: 'Hiss' });
        }
    }));

    // ===== Oyun: mahnını tap =====
    let score = 0, total = 0;
    const endQuiz = () => {
        clearTimeout(stopTimer);
        if (!quizOn) return;
        current?.pause();
        quizOn = false;
        document.body.classList.remove('quiz');
    };
    const round = () => {
        endQuiz();
        const names = [...new Set(tracks.map(nameOf))].sort(() => Math.random() - 0.5).slice(0, 4);
        if (names.length < 2) return;
        const answer = names[Math.floor(Math.random() * names.length)];
        const song = tracks.find((t) => nameOf(t) === answer);
        quizOn = true;
        document.body.classList.add('quiz');
        song.currentTime = 0;
        song.play();
        stopTimer = setTimeout(() => song.pause(), 5000);
        q('#quiz').replaceChildren(...names.map((n) => chip(n, () => {
            endQuiz();
            total++;
            if (n === answer) score++;
            q('#qtext').textContent = `${n === answer ? '✅ Düzdür!' : '❌ Cavab: ' + answer}  Xal: ${score}/${total}`;
            q('#quiz').replaceChildren(chip('Növbəti sual', round));
        })));
    };
    q('#quiz').append(chip('Oyuna başla', round));

    // ===== Konsert rejimi və paylaşma =====
    const concert = el('dialog', 'concert', '<button>✕ Çıx</button><img alt=""><h2></h2>');
    document.body.appendChild(concert);
    const paint = () => {
        const card = current?.closest('.song-card');
        concert.querySelector('img').src = card?.querySelector('img').src
            || document.querySelector('.album-cover-wrapper img')?.src || '';
        concert.querySelector('h2').textContent = current ? nameOf(current) : 'Hiss';
    };
    tracks.forEach((a) => a.addEventListener('play', () => { if (concert.open) paint(); }));
    concert.querySelector('button').onclick = () => concert.close();

    q('#more').append(
        chip('🎤 Konsert rejimi', () => { endQuiz(); hub.close(); paint(); concert.showModal(); }),
        chip('🔗 Saytı paylaş', async (b) => {
            try {
                if (navigator.share) await navigator.share({ title: document.title, url: location.href });
                else { await navigator.clipboard.writeText(location.href); b.textContent = '✔ Link kopyalandı'; }
            } catch {}
        })
    );

    const open = () => { if (!hub.open) hub.showModal(); drawTop(); search.focus(); };
    openBtn.onclick = open;
    q('[data-close]').onclick = () => hub.close();
    hub.addEventListener('close', endQuiz);
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
    });
})();