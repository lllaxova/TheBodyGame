function trackVisionButton(button) {
    const scene = button.closest('.vision-scene');
    const image = scene?.querySelector(':scope > picture > img, :scope > img');
    if (!image) throw new Error('Для кнопки видения нужна сцена с изображением.');
    const header = document.querySelector('.case-header');
    const visibleArea = window.visualViewport;

    function updatePosition() {
        const bounds = image.getBoundingClientRect();
        const frame = scene.getBoundingClientRect();
        const viewport = document.documentElement;
        const bottomInset = parseFloat(getComputedStyle(document.body).paddingBottom);
        const height = visibleArea?.height ?? viewport.clientHeight;
        // clientWidth округлен до целых CSS-пикселей, а границы PNG могут быть дробными.
        const tolerance = 0.5;
        const clipped = bounds.height > frame.height + tolerance
            || bounds.width > frame.width + tolerance
            || bounds.left < -tolerance
            || bounds.right > viewport.clientWidth + tolerance;
        // Считаем от начала страницы, чтобы прокрутка не меняла режим кнопки.
        const top = bounds.top + window.scrollY;
        const fits = bounds.height > 0 && !clipped && top >= -tolerance
            && top + bounds.height + bottomInset <= height + tolerance;
        button.classList.toggle('on-scene', fits);
        if (fits) button.style.setProperty('--vision-image-height', bounds.height + 'px');
    }

    const observer = new ResizeObserver(updatePosition);
    for (const element of [document.body, scene, image]) observer.observe(element);
    if (header) observer.observe(header);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('pageshow', updatePosition);
    visibleArea?.addEventListener('resize', updatePosition);
    image.addEventListener('load', updatePosition);
    updatePosition();
}

// Значение data-vision совпадает с id окна на текущей странице.
for (const trigger of document.querySelectorAll('[data-vision]')) {
    const dialog = document.getElementById(trigger.dataset.vision);
    if (!(dialog instanceof HTMLDialogElement)) {
        throw new Error('Не найдено окно видения: ' + trigger.dataset.vision);
    }

    const warning = trigger.dataset.warning && document.getElementById(trigger.dataset.warning);
    function openVision() {
        dialog.showModal();
        dialog.scrollTop = 0;
    }

    warning?.addEventListener('submit', event => {
        if (event.submitter?.value !== 'yes') return;
        event.preventDefault();
        warning.close();
        openVision();
    });

    if (trigger.classList.contains('vision-button')) trackVisionButton(trigger);
    trigger.addEventListener('click', () => {
        trigger.focus({ preventScroll: true });
        if (warning) {
            warning.showModal();
        } else {
            openVision();
        }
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
