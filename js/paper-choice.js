for (const choice of document.querySelectorAll('.paper-choice')) {
    const select = choice.querySelector('select');
    const value = choice.querySelector('.paper-value');
    const syncValue = () => {
        value.textContent = select.selectedOptions[0]?.textContent ?? '';
    };
    syncValue();
    select.addEventListener('change', syncValue);
    window.addEventListener('pageshow', syncValue);
}
