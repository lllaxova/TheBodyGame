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
            location.assign(start.href);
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

    for (const room of document.querySelectorAll('.map-scene .room-hotspot')) {
        room.search = '?from=map';
    }

    if (from === 'map') {
        for (const item of document.querySelectorAll('.room-frame .room-hotspot')) {
            item.search = '?from=room';
        }
    }

    if (from === 'room' && location.pathname.includes('/evidence/')) {
        const id = location.pathname.split('/').pop().replace(/\.html$/, '');

        history.replaceState({ fromRoom: true }, '', location.pathname + location.hash);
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

    for (const button of document.querySelectorAll('.locked-clue')) {
        button.addEventListener('click', () => {
            button.focus({ preventScroll: true });
            warning.showModal();
        });
    }

    const rows = document.querySelectorAll('[data-clue]');

    function refreshClues() {
        for (const row of rows) {
            const id = row.dataset.clue;
            let found = false;
            try {
                found = localStorage.getItem(key(id)) === '1';
            } catch {
                console.warn('Хранилище улик недоступно.');
            }
            const link = row.querySelector('a');
            const button = row.querySelector('.locked-clue');
            button.hidden = found;
            if (found && !link) {
                const action = document.createElement('a');
                action.href = '../evidence/' + id + '.html';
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
