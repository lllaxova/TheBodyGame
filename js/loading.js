(() => {
    const overlay = document.createElement('div');
    overlay.className = 'game-loading';
    overlay.hidden = true;
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-label', 'Загрузка');
    const gems = document.createElement('div');
    gems.className = 'loading-gems';
    overlay.append(gems);
    document.body.append(overlay);

    const pending = new Set();
    let timer;

    function begin() {
        const job = Symbol();
        pending.add(job);
        if (pending.size === 1) {
            timer = setTimeout(() => {
                overlay.hidden = false;
            }, 120);
        }
        return () => {
            if (!pending.delete(job) || pending.size) return;
            clearTimeout(timer);
            overlay.hidden = true;
        };
    }

    let transition;

    async function prepareScene(url, signal) {
        const response = await fetch(url, { signal, mode: 'same-origin' });
        if (!response.ok) return;
        // Шаблон не запускает скрипты и не скачивает обе версии сцены.
        const template = document.createElement('template');
        template.innerHTML = await response.text();
        const scene = template.content.querySelector('img[fetchpriority="high"]');
        if (!scene) return;
        const sources = scene.closest('picture')?.querySelectorAll('source') ?? [];
        const source = Array.from(sources).find(item => matchMedia(item.media).matches);
        const image = new Image();
        image.fetchPriority = 'high';
        image.src = new URL(source?.srcset || scene.getAttribute('src'), response.url);
        await image.decode();
    }

    async function goTo(href, replace = false) {
        const url = new URL(href, location.href);
        transition?.abort();
        const controller = new AbortController();
        transition = controller;
        const finish = begin();
        let timeout;
        const limit = new Promise(resolve => {
            timeout = setTimeout(resolve, 8000);
            controller.signal.addEventListener('abort', resolve, { once: true });
        });
        try {
            if (url.protocol !== 'file:') {
                await Promise.race([prepareScene(url, controller.signal), limit]);
            }
        } catch {
            // Страница сама обработает недоступное изображение.
        } finally {
            clearTimeout(timeout);
            finish();
        }
        if (transition !== controller) return;
        transition = null;
        controller.abort();
        if (replace) location.replace(url);
        else location.assign(url);
    }

    window.gameLoading = { begin, goTo };
    window.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey
            || event.shiftKey || event.altKey || location.protocol === 'file:') return;
        const link = event.target.closest?.('a[href]');
        if (!link || link.target || link.hasAttribute('download')) return;
        const url = new URL(link.href);
        if (url.origin !== location.origin || !url.pathname.endsWith('.html')
            || url.pathname === location.pathname) return;
        event.preventDefault();
        goTo(url);
    });

    window.addEventListener('pagehide', () => {
        transition?.abort();
        transition = null;
    });

    if (document.readyState !== 'complete') {
        window.addEventListener('load', begin(), { once: true });
    }

    // Показываем индикатор и во время ожидания HTML следующей страницы.
    window.navigation?.addEventListener('navigate', event => {
        if (event.destination.sameDocument || event.downloadRequest != null) return;
        transition?.abort();
        transition = null;
        const finish = begin();
        event.signal.addEventListener('abort', finish, { once: true });
        window.addEventListener('pagehide', finish, { once: true });
    });
})();
