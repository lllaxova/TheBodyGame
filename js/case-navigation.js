(() => {
    const script = document.currentScript;
    const root = new URL('../', script.src);
    const page = location.pathname.slice(root.pathname.length);
    const finalPage = 'main/final-test.html';
    const ending = 'main/final.html';
    function hasProgress(id) {
        try {
            return localStorage.getItem('killcritic.clue.' + id) === '1';
        } catch {
            return false;
        }
    }

    const canSolve = () => hasProgress('last-confession');
    if (page === finalPage || page === ending) {
        const checkAccess = () => {
            if (!canSolve()) location.replace(new URL('main/clues.html', root));
            else if (page === ending && !hasProgress('final-test')) location.replace(new URL(finalPage, root));
        };
        checkAccess();
        window.addEventListener('pageshow', checkAccess);
        window.addEventListener('storage', checkAccess);
    }
    const sections = [
        ['main/main.html', 'Главная'],
        ['main/map.html', 'Локации'],
        ['main/witnesses.html', 'Свидетели'],
        ['main/clues.html', 'Улики']
    ];
    if (document.body.matches('.archive-page, .timeline-page, .desktop-page')) {
        sections.push(
            ['main/about.html', 'О деле'],
            ['main/timeline.html', 'Хронология'],
            ['main/documents.html', 'Документы']
        );
    }

    function currentSection() {
        if (page === finalPage || page === ending) return finalPage;
        if (sections.some(([path]) => path === page)) return page;
        if (document.body.classList.contains('room-page') || page === 'evidence/confession-box.html') {
            return 'main/map.html';
        }
        if (page.startsWith('characters/')) return 'main/witnesses.html';
        if (page.startsWith('evidence/')) return 'main/clues.html';
        if (page.startsWith('desktop/')) return 'main/documents.html';
        return 'main/main.html';
    }

    const activeSection = currentSection();
    const header = document.createElement('header');
    header.className = 'case-header';
    header.innerHTML = `
        <div class="case-header-bar">
            <img width="924" height="126" alt="The Last Confession">
            <button type="button" class="case-back" aria-label="Назад"><span aria-hidden="true">←</span></button>
            <button type="button" class="case-menu-toggle" aria-label="Меню" aria-controls="case-navigation" aria-expanded="false"></button>
            <nav id="case-navigation" class="case-home-nav" aria-label="Разделы расследования" hidden>
                <button type="button" class="case-home-solve">Раскрыть преступление</button>
            </nav>
        </div>
        <dialog class="case-home-verdict" aria-labelledby="verdict-title">
            <h2 id="verdict-title">Раскрыть преступление</h2>
            <p>Вы еще не готовы раскрыть преступление, найдите все улики</p>
            <form method="dialog">
                <button type="submit" class="case-home-solve">Закрыть</button>
            </form>
        </dialog>`;
    header.querySelector('img').src = new URL('img/main/Top.png', root);
    const toggle = header.querySelector('.case-menu-toggle');
    const menu = header.querySelector('nav');
    const verdict = header.querySelector('dialog');
    const solve = menu.querySelector('button');
    const finalLink = document.createElement('a');
    finalLink.href = new URL(finalPage, root);
    finalLink.textContent = solve.textContent;
    if (activeSection === finalPage) finalLink.setAttribute('aria-current', page === ending ? 'location' : 'page');
    solve.setAttribute('aria-haspopup', 'dialog');
    for (const [path, title] of sections) {
        const link = document.createElement('a');
        link.href = new URL(path, root);
        link.textContent = title;
        if (path === activeSection) {
            link.setAttribute('aria-current', path === page ? 'page' : 'location');
        }
        menu.insertBefore(link, solve);
    }
    script.replaceWith(header);

    header.querySelector('.case-back').addEventListener('click', () => {
        const nav = window.navigation;
        const previous = nav?.entries()[nav.currentEntry?.index - 1];
        const fromGame = previous ? previous.url?.startsWith(root.href)
            : history.length > 1 && (document.referrer.startsWith(root.href) || location.protocol === 'file:');
        if (fromGame) {
            history.back();
        } else {
            location.replace(new URL(page === 'main/main.html' ? 'index.html' : 'main/main.html', root));
        }
    });

    function setMenu(open) {
        if (open) {
            const action = canSolve() ? finalLink : solve;
            if (action !== menu.lastElementChild) menu.lastElementChild.replaceWith(action);
        }
        menu.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', () => setMenu(menu.hidden));
    document.addEventListener('pointerdown', event => {
        if (!header.contains(event.target)) setMenu(false);
    });
    document.addEventListener('focusin', event => {
        if (!header.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !menu.hidden) {
            setMenu(false);
            toggle.focus();
        }
    });
    window.addEventListener('pagehide', () => setMenu(false));
    solve.addEventListener('click', () => {
        if (canSolve()) {
            location.assign(finalLink.href);
            return;
        }
        setMenu(false);
        toggle.focus();
        verdict.showModal();
    });
})();
