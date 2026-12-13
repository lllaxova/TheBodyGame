function trackVisionButton(button) {
    const scene = button.closest('.vision-scene');
    const image = scene?.querySelector(':scope > picture > img, :scope > img');
    if (!image) throw new Error('Для кнопки видения нужна сцена с изображением.');

    function updatePosition() {
        const bounds = image.getBoundingClientRect();
        const frame = scene.getBoundingClientRect();
        const viewport = document.documentElement;
        const bottomInset = parseFloat(getComputedStyle(document.body).paddingBottom);
        // Положение от начала страницы учитывает шапку и не меняется при прокрутке.
        const fits = bounds.height > 0 && bounds.height <= frame.height
            && bounds.width <= frame.width && bounds.left >= 0 && bounds.right <= viewport.clientWidth
            && bounds.top + window.scrollY >= 0
            && bounds.bottom + window.scrollY + bottomInset <= viewport.clientHeight;
        button.classList.toggle('on-scene', fits);
        if (fits) button.style.setProperty('--vision-image-height', bounds.height + 'px');
    }

    const observer = new ResizeObserver(updatePosition);
    for (const element of [document.body, scene, image]) observer.observe(element);
    window.addEventListener('resize', updatePosition);
    image.addEventListener('load', updatePosition);
    updatePosition();
}

// Значение data-vision совпадает с id окна на текущей странице.
for (const trigger of document.querySelectorAll('[data-vision]')) {
    const dialog = document.getElementById(trigger.dataset.vision);
    if (!(dialog instanceof HTMLDialogElement)) {
        throw new Error('Не найдено окно видения: ' + trigger.dataset.vision);
    }

    if (trigger.classList.contains('vision-button')) trackVisionButton(trigger);
    trigger.addEventListener('click', () => {
        trigger.focus({ preventScroll: true });
        dialog.showModal();
        dialog.scrollTop = 0;
    });
}

for (const dialog of document.querySelectorAll('.vision-dialog')) {
    dialog.addEventListener('scroll', () => {
        dialog.classList.toggle('is-scrolled', dialog.scrollTop > 0);
    });

    const story = dialog.querySelector('.vision-story');
    if (!story) continue;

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
