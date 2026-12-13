(() => {
    const quiz = document.getElementById('confession-quiz');
    const retry = document.getElementById('confession-retry');
    const vision = document.getElementById('confession-vision');
    const answers = ['Грейс', 'Аня', 'Рэйчел', 'Клэр'];
    const notes = Array.from(quiz.querySelectorAll('select'), (select, index) => ({
        select,
        answer: answers[index],
        mark: select.nextElementSibling,
        description: document.getElementById(select.getAttribute('aria-describedby'))
    }));

    for (const { select, mark, description } of notes) {
        select.addEventListener('change', () => {
            select.removeAttribute('aria-invalid');
            mark.textContent = '';
            description.textContent = '';
        });
    }

    quiz.addEventListener('submit', event => {
        event.preventDefault();
        let allCorrect = true;
        for (const { select, answer, mark, description } of notes) {
            const correct = select.value === answer;
            if (!correct) allCorrect = false;
            select.setAttribute('aria-invalid', String(!correct));
            if (!select.value) {
                mark.textContent = '!';
                description.textContent = 'Выберите имя';
            } else if (correct) {
                mark.textContent = '✓';
                description.textContent = 'Верно';
            } else {
                mark.textContent = '×';
                description.textContent = 'Неверно';
            }
        }

        const dialog = allCorrect ? vision : retry;
        event.submitter?.focus({ preventScroll: true });
        dialog.showModal();
        dialog.scrollTop = 0;
    });
})();
