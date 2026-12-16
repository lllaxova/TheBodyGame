(() => {
    const prefix = 'killcritic.clue.';
    const key = id => prefix + id;
    const start = document.querySelector('.start-game-link');

    if (start) {
        const dialog = document.getElementById('start-dialog');
        const error = document.getElementById('restart-error');
        const clueKeys = () => Object.keys(localStorage).filter(name => name.startsWith(prefix));

        start.addEventListener('click', event => {
            try {
                if (!clueKeys().some(name => localStorage.getItem(name) === '1')) return;
            } catch {
                return;
            }
            event.preventDefault();
            error.hidden = true;
            dialog.showModal();
        });

        function enterGame() {
            dialog.close();
            if (window.gameLoading) window.gameLoading.goTo(start.href);
            else location.assign(start.href);
        }

        document.getElementById('continue-game').addEventListener('click', enterGame);
        document.getElementById('restart-game').addEventListener('click', () => {
            try {
                for (const name of clueKeys()) localStorage.removeItem(name);
            } catch {
                error.hidden = false;
                return;
            }
            enterGame();
        });
        return;
    }

    const from = new URLSearchParams(location.search).get('from');

    for (const room of document.querySelectorAll('.map-scene a.room-hotspot')) {
        room.search = '?from=map';
    }

    const locationWarning = document.getElementById('location-warning');
    for (const button of document.querySelectorAll('.map-locked')) {
        button.addEventListener('click', () => {
            button.focus({ preventScroll: true });
            locationWarning.showModal();
        });
    }

    if (from === 'map') {
        for (const item of document.querySelectorAll('.room-frame .room-hotspot:not(.chapel-box)')) {
            item.search = '?from=room';
        }
    }

    function isFound(id) {
        try {
            return localStorage.getItem(key(id)) === '1';
        } catch {
            console.warn('Хранилище улик недоступно.');
            return false;
        }
    }

    const box = document.getElementById('confession-box');
    let fromChapel = false;
    if (box) {
        const chapel = new URL('../main/chapel.html', location.href);
        const previous = window.navigation?.entries()[window.navigation.currentEntry?.index - 1];
        const source = document.referrer || previous?.url;
        const cameFromChapel = source
            ? new URL(source).href.split(/[?#]/)[0] === chapel.href
            : location.protocol === 'file:';
        fromChapel = from === 'chapel' && cameFromChapel;
        if (!fromChapel && !history.state?.fromChapel && !isFound(box.id)) {
            location.replace(chapel);
            return;
        }
        box.hidden = false;
    }

    const emilyFile = '../characters/emily.html';
    const isEmilyFile = location.pathname === new URL(emilyFile, location.href).pathname;
    if (fromChapel || (from === 'room' && (isEmilyFile || location.pathname.includes('/evidence/')))) {
        const id = isEmilyFile ? 'emily-case-file' : location.pathname.split('/').pop().replace(/\.html$/, '');

        history.replaceState({ fromRoom: true, fromChapel: Boolean(fromChapel) }, '', location.pathname + location.hash);
        try {
            localStorage.setItem(key(id), '1');
        } catch {
            console.warn('Не удалось сохранить найденную улику.');
        }
    }

    const back = document.querySelector('.room-return');
    if (back && history.state?.fromRoom) back.search = '?from=map';

    const warning = document.getElementById('locked-clue-dialog');
    if (!warning) return;

    const warningTitle = document.getElementById('locked-clue-title');
    const defaultWarning = warningTitle.textContent;
    const finalButton = document.querySelector('.final-clue');
    const confession = document.getElementById('last-confession');
    const rows = Array.from(document.querySelectorAll('[data-clue]'));

    function allFound() {
        return rows.length > 0 && rows.every(row => isFound(row.dataset.clue));
    }

    for (const button of document.querySelectorAll('.locked-clue, .final-clue')) {
        button.addEventListener('click', () => {
            button.focus({ preventScroll: true });
            if (button === finalButton && allFound()) {
                confession.showModal();
                try {
                    localStorage.setItem(key('last-confession'), '1');
                    refreshClues();
                } catch {
                    console.warn('Не удалось сохранить открытие последней исповеди.');
                }
                const story = document.getElementById('confession-story');
                story.scrollTop = 0;
                const offset = Math.max(0, (confession.clientHeight - story.offsetHeight) / 2);
                confession.scrollTop = story.offsetTop - offset;
                return;
            }
            warningTitle.textContent = button === finalButton
                ? 'Улика станет доступна после раскрытия остальных улик'
                : defaultWarning;
            warning.showModal();
        });
    }

    function refreshClues() {
        const available = allFound();
        const viewed = available && isFound('last-confession');
        finalButton.classList.toggle('is-viewed', viewed);
        let label = 'Последняя исповедь — улика еще не раскрыта';
        if (available) label = 'Открыть последнюю исповедь';
        if (viewed) label = 'Последняя исповедь — просмотрено, открыть снова';
        finalButton.setAttribute('aria-label', label);
        if (!available && confession.open) confession.close();
        for (const row of rows) {
            const id = row.dataset.clue;
            const found = isFound(id);
            const link = row.querySelector('a');
            const button = row.querySelector('.locked-clue');
            button.hidden = found;
            if (found && !link) {
                const action = document.createElement('a');
                action.href = id === 'emily-case-file' ? emilyFile : '../evidence/' + id + '.html';
                action.setAttribute('aria-label', button.getAttribute('aria-label').split(' — ')[0]);
                row.append(action);
            } else if (!found && link) {
                link.remove();
            }
        }
    }

    refreshClues();
    window.addEventListener('pageshow', refreshClues);
    window.addEventListener('storage', refreshClues);
})();
