const menuToggle = document.querySelector('.case-menu-toggle');
const navigation = document.getElementById('case-navigation');
const verdict = document.getElementById('verdict');

menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
});

document.addEventListener('pointerdown', (event) => {
    if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) {
        menuToggle.setAttribute('aria-expanded', 'false');
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.focus();
    }
});

document.getElementById('open-verdict').addEventListener('click', () => {
    verdict.showModal();
});
