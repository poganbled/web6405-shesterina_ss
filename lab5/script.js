class TeamRegistration {
    constructor(teamName, captainEmail, playersCount, discipline, isAgreed) {
        this.teamName = teamName;
        this.captainEmail = captainEmail;
        this.playersCount = playersCount;
        this.discipline = discipline;
        this.isAgreed = isAgreed;
        this.createdAt = new Date().toLocaleString('ru-RU');
    }

    logFormatted() {
        console.group('Новая заявка в Интеллектуальный клуб SSAU');
        console.log(`Команда: ${this.teamName}`);
        console.log(`Email капитана: ${this.captainEmail}`);
        console.log(`Состав: ${this.playersCount} человек`);
        console.log(`Дисциплина: ${this.discipline}`);
        console.log(`Согласие на обработку ПД: ${this.isAgreed ? 'Да' : 'Нет'}`);
        console.log(`Время подачи: ${this.createdAt}`);
        console.groupEnd();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('team-form');
    if (form) {

    const statusText = document.getElementById('form-status');
    const teamNameInput = document.getElementById('teamName');
    const captainEmailInput = document.getElementById('captainEmail');
    const playersCountInput = document.getElementById('playersCount');
    const consentInput = document.getElementById('consent');

    const showError = (input, errorId, message) => {
        document.getElementById(errorId).textContent = message;
        input.classList.toggle('form__input_invalid', Boolean(message));
        input.classList.toggle('form__input_valid', !message);
        return !message;
    };

    const checkName = () => showError(
        teamNameInput, 'teamName-error',
        teamNameInput.value.trim().length < 2 ? 'Введите минимум 2 символа' : ''
    );

    const checkEmail = () => showError(
        captainEmailInput, 'captainEmail-error',
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(captainEmailInput.value.trim()) ? 'Введите корректный email' : ''
    );

    const checkPlayers = () => {
        const count = Number(playersCountInput.value);
        return showError(
            playersCountInput, 'playersCount-error',
            (count < 1 || count > 6) ? 'От 1 до 6 игроков' : ''
        );
    };

    const checkConsent = () => showError(
        consentInput, 'consent-error',
        consentInput.checked ? '' : 'Необходимо согласие'
    );

    teamNameInput.addEventListener('input', checkName);
    captainEmailInput.addEventListener('input', checkEmail);
    playersCountInput.addEventListener('input', checkPlayers);
    consentInput.addEventListener('change', checkConsent);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const isValid = checkName() & checkEmail() & checkPlayers() & checkConsent();
        if (!isValid) {
            statusText.textContent = 'Исправьте ошибки в форме!';
            return;
        }

        const registration = new TeamRegistration(
            teamNameInput.value.trim(),
            captainEmailInput.value.trim(),
            Number(playersCountInput.value),
            document.getElementById('discipline').value,
            consentInput.checked
        );

        try {
            const response = await fetch('http://localhost:3000/registrations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(registration)
            });

            if (!response.ok) throw new Error(`Ошибка сервера: ${response.status}`);

            registration.logFormatted();
            statusText.textContent = `Заявка команды «${registration.teamName}» успешно отправлена!`;
            form.reset();
            form.querySelectorAll('.form__input_valid').forEach(el => el.classList.remove('form__input_valid'));
        } catch (error) {
            statusText.textContent = `Ошибка отправки: ${error.message}`;
        }
    });
    }


    async function loadRaiting() {
        const tbody = document.getElementById('raiting-tbody');
        const errorBox = document.getElementById('raiting-error');
        if (!tbody) return;

        try {
            errorBox.textContent = '';
            const response = await fetch('http://localhost:3000/raiting');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const raw = await response.json();
            const data = Array.isArray(raw) ? raw : raw.data;
            tbody.innerHTML = data.map((item, i) => `
                <tr class="raiting-table__row fade-in fade-in_delay-${Math.min(i + 1, 7)}">
                    <td class="raiting-table__td">${item.team}</td>
                    <td class="raiting-table__td raiting-table__td_center">${item.games}</td>
                    <td class="raiting-table__td raiting-table__td_right">${item.points}</td>
                </tr>
            `).join('');
        } catch (error) {
            errorBox.textContent = `Не удалось загрузить таблицу: ${error.message}`;
        }
    }

    loadRaiting();
    setInterval(loadRaiting, 5 * 60 * 1000);
});
