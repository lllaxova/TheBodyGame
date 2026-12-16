const phoneLock = document.getElementById('phone-lock');
const phonePin = document.getElementById('phone-pin');
const phoneStatus = document.getElementById('phone-status');
const phoneScreen = document.getElementById('phone-screen');
const phoneVision = document.querySelector('[data-vision="phone-vision"]');
const chatNav = document.querySelector('.phone-chats');
const caseMenu = document.getElementById('case-navigation');
const chats = [
    {
        image: 'claries-phone2.webp',
        title: 'Переписка с Грейс',
        text: 'Грейс: «Я сохранила письмо Эмили. Она отдала его мне перед тем, как уехать». Клэр: «Почему ты никому не рассказала?» Грейс: «Она просила меня молчать. После всего, что произошло, она просто хотела, чтобы ее оставили в покое. Но теперь я думаю, что молчать было неправильно».'
    },
    {
        image: 'claries-phone3.webp',
        title: 'Переписка с Эмили',
        text: 'Клэр: «Грейс рассказала мне, что с тобой случилось. Ты готова поговорить об этом?» Эмили: «Я пыталась рассказать еще тогда. Никто мне не поверил. Рэйчел сказала, что я все придумала. Остальные подтвердили ее слова». Клэр: «Если ты разрешишь, я попробую добиться, чтобы твою жалобу рассмотрели снова». Эмили: «Да. Я больше не хочу молчать».'
    },
    {
        image: 'claries-phone4.webp',
        title: 'Переписка с Рэйчел',
        text: 'Клэр: «Я разговаривала с Эмили. Теперь я знаю, что произошло». Рэйчел: «Что тебе от меня нужно?» Клэр: «Встретимся сегодня в часовне. В 19:00. Я хочу услышать твою версию, прежде чем расскажу остальным». Рэйчел: «Хорошо. Я приду».'
    },
    {
        image: 'claries-phone5.webp',
        title: 'Фотография на телефоне Клэр',
        text: 'Две девушки улыбаются, обнявшись.',
        hasVision: true
    }
];
let currentChat = 0;
let pendingChat = 0;
let pendingImage;

function unlockPhone() {
    if (phonePin.readOnly) return;
    if (phonePin.value !== '2505') {
        phoneStatus.textContent = phonePin.value.length < 4 ? 'Введите 4 цифры' : 'Неверный PIN-код';
        phonePin.setAttribute('aria-invalid', 'true');
        phonePin.focus();
        phonePin.select();
        return;
    }

    phonePin.readOnly = true;
    phonePin.blur();
    phoneStatus.textContent = '';
    showChat(0);
}

function showChat(index) {
    const chat = chats[index];
    const nextScreen = new Image(1044, 1507);
    pendingImage = nextScreen;
    pendingChat = index;
    const finish = window.gameLoading?.begin();
    nextScreen.onload = () => {
        finish?.();
        if (pendingImage !== nextScreen) return;
        const unlocking = !phoneLock.hidden;
        currentChat = index;
        phoneScreen.src = nextScreen.src;
        phoneScreen.alt = chat.title + '. ' + chat.text;
        phoneVision.hidden = !chat.hasVision;
        phoneLock.hidden = true;
        chatNav.hidden = false;
        phoneStatus.classList.add('chat-announcement');
        phoneStatus.textContent = chat.title;
        if (unlocking) {
            phoneScreen.tabIndex = -1;
            phoneScreen.focus({ preventScroll: true });
            window.scrollTo(0, 0);
        }
    };
    nextScreen.onerror = () => {
        finish?.();
        if (pendingImage !== nextScreen) return;
        pendingChat = currentChat;
        phoneStatus.classList.remove('chat-announcement');
        phoneStatus.textContent = 'Не удалось загрузить экран. Повторите попытку.';
        if (!phoneLock.hidden) phonePin.readOnly = false;
    };
    nextScreen.src = '../img/evidence/' + chat.image;
}

function changeChat(step) {
    showChat((pendingChat + step + chats.length) % chats.length);
}

for (const arrow of chatNav.querySelectorAll('button')) {
    arrow.addEventListener('click', () => changeChat(Number(arrow.dataset.step)));
}

document.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (chatNav.hidden || !caseMenu.hidden || document.querySelector('dialog[open]') || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    changeChat(event.key === 'ArrowLeft' ? -1 : 1);
});

phonePin.addEventListener('input', () => {
    phonePin.value = phonePin.value.replace(/[^0-9]/g, '');
    phonePin.removeAttribute('aria-invalid');
    phoneStatus.textContent = '';
    if (phonePin.value.length === 4) unlockPhone();
});

phoneLock.addEventListener('submit', event => {
    event.preventDefault();
    unlockPhone();
});
