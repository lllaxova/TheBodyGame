// Значение data-vision совпадает с id окна на текущей странице.
for (const trigger of document.querySelectorAll('[data-vision]')) {
    const dialog = document.getElementById(trigger.dataset.vision);
    if (!(dialog instanceof HTMLDialogElement)) {
        throw new Error('Не найдено окно видения: ' + trigger.dataset.vision);
    }

    trigger.addEventListener('click', () => {
        trigger.focus({ preventScroll: true });
        dialog.showModal();
        dialog.scrollTop = 0;
    });
}

for (const story of document.querySelectorAll('.vision-story')) {
    const dialog = story.closest('dialog');
    dialog.addEventListener('scroll', () => {
        dialog.classList.toggle('is-scrolled', dialog.scrollTop > 0);
    });

    function fitStory() {
        if (!dialog.open) return;
        // Подбираем размер по фактическим переносам строк в рамке.
        let low = 1;
        let high = story.clientHeight;
        while (high - low > 0.1) {
            const size = (low + high) / 2;
            story.style.setProperty('--story-size', size + 'px');
            if (story.scrollHeight > story.clientHeight || story.scrollWidth > story.clientWidth) {
                high = size;
            } else {
                low = size;
            }
        }
        story.style.setProperty('--story-size', low + 'px');
    }

    new ResizeObserver(fitStory).observe(story);
    document.fonts.addEventListener('loadingdone', fitStory);
}
