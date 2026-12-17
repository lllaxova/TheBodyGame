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
    const printedSectionCount = sections.length;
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
        </div>
        <div class="case-menu-window">
            <nav id="case-navigation" class="case-home-nav" aria-label="Разделы расследования" hidden>
                <div class="case-menu-sheet">
                    <img width="851" height="1849" alt="">
                    <button type="button" class="case-menu-close" aria-label="Закрыть меню"></button>
                    <button type="button" class="case-home-solve"><span class="print-text">Раскрыть преступление</span></button>
                </div>
            </nav>
        </div>
        <dialog class="warning-dialog" aria-labelledby="verdict-message">
            <div class="warning-copy">
                <p class="print-text" id="verdict-message">Вы еще не готовы раскрыть преступление, найдите все улики</p>
            </div>
            <form class="warning-actions" method="dialog">
                <button type="submit" autofocus>Закрыть</button>
            </form>
            <form method="dialog">
                <button class="warning-close" type="submit" aria-label="Закрыть"></button>
            </form>
        </dialog>`;
    header.querySelector('img').src = new URL('img/main/top.webp', root);
    const toggle = header.querySelector('.case-menu-toggle');
    const menu = header.querySelector('nav');
    const sheet = menu.querySelector('.case-menu-sheet');
    const artwork = sheet.querySelector('img');
    artwork.addEventListener('load', () => sheet.classList.add('is-ready'));
    const verdict = header.querySelector('dialog');
    const solve = sheet.querySelector('.case-home-solve');
    const closeMenu = sheet.querySelector('.case-menu-close');
    const menuWindow = menu.parentElement;
    let scene;
    const resizeMenu = () => {
        const bounds = scene.getBoundingClientRect();
        menuWindow.style.width = bounds.height * 851 / 1849 + 'px';
        menuWindow.style.right = header.getBoundingClientRect().right - bounds.right + 'px';
        menuWindow.style.height = bounds.height + 'px';
    };
    const menuObserver = new ResizeObserver(resizeMenu);
    const finalLink = document.createElement('a');
    finalLink.href = new URL(finalPage, root);
    finalLink.append(solve.firstElementChild.cloneNode(true));
    if (activeSection === finalPage) finalLink.setAttribute('aria-current', page === ending ? 'location' : 'page');
    solve.setAttribute('aria-haspopup', 'dialog');
    for (const [index, [path, title]] of sections.entries()) {
        const link = document.createElement('a');
        link.href = new URL(path, root);
        const label = document.createElement('span');
        label.className = 'print-text';
        label.textContent = title;
        link.append(label);
        if (path === activeSection) {
            link.setAttribute('aria-current', path === page ? 'page' : 'location');
        }
        if (index >= printedSectionCount) {
            menu.append(link);
        } else {
            sheet.insertBefore(link, solve);
        }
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
            const fallback = new URL(page === 'main/main.html' ? 'index.html' : 'main/main.html', root);
            if (window.gameLoading) window.gameLoading.goTo(fallback, true);
            else location.replace(fallback);
        }
    });

    function setMenu(open) {
        if (open) {
            if (!artwork.hasAttribute('src')) artwork.src = new URL('img/main/menu.webp?v=273fca01', root);
            scene ??= document.querySelector('.case-home-scene, .final-scene, .room-frame');
            if (scene) {
                resizeMenu();
                menuObserver.observe(scene);
                menuObserver.observe(header);
            }
            const action = canSolve() ? finalLink : solve;
            if (action !== sheet.lastElementChild) sheet.lastElementChild.replaceWith(action);
        } else {
            menuObserver.disconnect();
        }
        menu.hidden = !open;
        if (open) menu.scrollTop = 0;
        toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', () => setMenu(menu.hidden));
    closeMenu.addEventListener('click', () => {
        setMenu(false);
        toggle.focus();
    });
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
            if (window.gameLoading) window.gameLoading.goTo(finalLink.href);
            else location.assign(finalLink.href);
            return;
        }
        setMenu(false);
        toggle.focus();
        verdict.showModal();
    });
})();
