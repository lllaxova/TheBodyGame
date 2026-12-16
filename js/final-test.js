(() => {
    const quiz = document.querySelector('.final-test');
    const check = quiz.querySelector('button');
    const retry = document.getElementById('final-retry');
    const questions = [
        ['Кто напал на Клэр?', ['Аня', 'Грейс', 'Рэйчел', 'Сестра Тереза'], 3],
        ['Кто рассылал анонимные письма?', ['Эмили', 'Рэйчел', 'Грейс', 'Сестра Тереза'], 4],
        ['Кому предназначалось письмо, найденное в часовне?', ['Клэр', 'Рэйчел', 'Ане', 'Грейс'], 2],
        ['Почему Рэйчел напала на Клэр?', [
            'Хотела скрыть правду о травле Эмили', 'Действовала по просьбе Терезы',
            'Хотела получить исповеди', 'Мстила за Грейс'
        ], 1],
        ['Почему Тереза начала рассылать письма?', [
            'Хотела защитить школу', 'Хотела отомстить за свою внучку',
            'Хотела обвинить Клэр', 'Выполняла поручение администрации'
        ], 2]
    ];

    questions.forEach(([title, options], index) => {
        const group = document.createElement('fieldset');
        group.setAttribute('aria-label', title);
        options.forEach((text, option) => {
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'question-' + index;
            radio.value = option + 1;
            radio.setAttribute('aria-label', text);
            group.append(radio);
        });
        quiz.insertBefore(group, check);
    });

    trackVisionButton(check);
    quiz.addEventListener('submit', event => {
        event.preventDefault();
        const answers = new FormData(quiz);
        if (!questions.every((question, i) => Number(answers.get('question-' + i)) === question[2])) {
            check.focus({ preventScroll: true });
            retry.showModal();
            return;
        }
        localStorage.setItem('killcritic.clue.final-test', '1');
        if (window.gameLoading) window.gameLoading.goTo('final.html');
        else location.assign('final.html');
    });
})();
