const introButton = document.querySelector('.intro-vision');
if (introButton) {
    const scene = introButton.closest('.intro-scene');
    const image = scene.querySelector('picture img');
    const header = document.querySelector('.case-mobile-header');

    function positionIntroButton() {
        const page = getComputedStyle(document.body);
        const available = document.documentElement.clientHeight
            - parseFloat(page.paddingTop) - parseFloat(page.paddingBottom);
        const height = image.getBoundingClientRect().height;
        const fits = height > 0 && height <= scene.getBoundingClientRect().height
            && height + header.getBoundingClientRect().height <= available;
        introButton.classList.toggle('on-scene', fits);
    }

    const observer = new ResizeObserver(positionIntroButton);
    for (const element of [document.body, header, scene, image]) observer.observe(element);
    window.addEventListener('resize', positionIntroButton);
    image.addEventListener('load', positionIntroButton);
    positionIntroButton();
}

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
