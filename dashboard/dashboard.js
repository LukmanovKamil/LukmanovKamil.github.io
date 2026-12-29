import { Modal } from "/assets/components/modal.js";
import { toPng } from 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.13/+esm';

// Подключение к базе
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDXTquXzAgbDRGl337rgTCuUZbHSvkmnjQ",
    authDomain: "freemotion-74.firebaseapp.com",
    projectId: "freemotion-74",
    storageBucket: "freemotion-74.firebasestorage.app",
    messagingSenderId: "1031571526786",
    appId: "1:1031571526786:web:b8c0112f9fe629a0c1109b"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Загрузка Users
const data = await (await fetch('/assets/users.json')).json();
const users = data.users;
const teachers = users.filter(u => u.teacher);

// Роли, допущенные на эту страницу
const roles = ["admin"];

// Запись в local
const setUser = user => localStorage.setItem("User", user);
const getUser = () => localStorage.getItem("User");
const setRole = role => localStorage.setItem("Role", role);
const getRole = () => localStorage.getItem("Role");
const clearUser = () => {
    localStorage.removeItem("User");
    localStorage.removeItem("Role");
    location.replace("/dashboard/login.html");
};

// Проверка перенаправления
const loginPage = () =>
    location.pathname === "/" ||
    location.pathname.endsWith("/dashboard/login.html");

if (loginPage()) {
    if (getUser() && roles.includes(getRole())) {
        location.replace("/dashboard");
    }
} else {
    if (!getUser() || !roles.includes(getRole())) {
        location.replace("/dashboard/login.html");
    }
}

// Проверка входа
if (loginPage()) {
    const form = document.querySelector("form");
    form.addEventListener("submit", e => {
        e.preventDefault();
        const login = document.querySelector(".login").value.trim();
        const password = document.querySelector(".password").value;
        const user = users.find(u => u.user === login && u.password === password);

        if (!user) {
            document.querySelector(".error").classList.add("active");
            document.querySelector(".error").textContent = "Неверный логин или пароль";
            return;
        }

        if (!roles.includes(user.admin ? "admin" : "teacher")) {
            document.querySelector(".error").classList.add("active");
            document.querySelector(".error").textContent = "Доступ запрещён";
            return;
        }

        setUser(user.user);
        setRole(user.admin ? "admin" : "teacher");
        location.replace("/dashboard");
    });

    // Исчезновение ошибки
    document.addEventListener("input", (e) => {
        if (e.target.matches(".login, .password")) {
            document.querySelector(".error").classList.remove("active");
        }
    });
};

// Выход из аккаунта
if (!loginPage()) {
    document.querySelectorAll(".logo").forEach(logo =>
        logo.addEventListener("click", async () => {
            if (await Modal(
                "Выход из системы",
                "Вы действительно хотите выйти?",
                "Да",
                "Нет"
            )) {
                clearUser();
            }
        })
    );
}

// Сайт
if (!loginPage()) {

    // Данные
    const times = ["10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"];
    const days = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];

    // Генерация педагогов
    function genTeachers() {
        const block = document.querySelectorAll('.block')[1];
        if (!block) return;
        const tables = [...block.querySelectorAll('.card-table')];

        teachers.forEach(teacher => {

            // Имена
            [tables[0]].forEach(table => {
                const userDiv = document.createElement('div');
                userDiv.className = 'card-table-item';
                userDiv.innerHTML = `<div class="user" style="background:${teacher.color}">${teacher.name}</div>`;
                table.insertBefore(userDiv, table.lastElementChild);
            });

            // Залы и всего
            [tables[1], tables[2], tables[3]].forEach(table => {
                const div = document.createElement('div');
                div.className = 'card-table-item';
                div.innerHTML = `
            <input type="number" inputmode="numeric" readonly>
            <input type="number" inputmode="numeric" readonly>`;
                table.insertBefore(div, table.lastElementChild);
            });

            // Данные
            [tables[4]].forEach(table => {
                const div = document.createElement('div');
                div.className = 'card-table-item';
                div.innerHTML = `
        <div class="price"></div>
        <input type="number" inputmode="numeric" readonly>
        <input type="number" inputmode="numeric">
        <input type="number" inputmode="numeric">
        <input type="number" inputmode="numeric">
        <input type="number" inputmode="numeric">
        `;
                table.insertBefore(div, table.lastElementChild);
            });
        });
    }

    genTeachers();





    // Генерация расписания
    function genCalendar() {
        const cardTables = document.querySelectorAll('.card-calendar');

        cardTables.forEach((cardTable, hall) => {

            // Время (слово)
            const timeDiv = document.createElement('div');
            timeDiv.className = 'card-calendar-time';
            timeDiv.textContent = 'Время';
            cardTable.appendChild(timeDiv);

            // Дни недели
            days.forEach(day => {
                const dayDiv = document.createElement('div');
                dayDiv.className = 'card-calendar-days';
                dayDiv.textContent = day;
                cardTable.appendChild(dayDiv);
            });

            const daysList = cardTable.querySelectorAll('.card-calendar-days');
            daysList[daysList.length - 1].classList.add('days-last');

            // Время
            times.forEach(t => {
                const timesDiv = document.createElement('div');
                timesDiv.className = 'card-calendar-times';
                timesDiv.textContent = t;
                cardTable.appendChild(timesDiv);

                // Ячейки
                days.forEach(day => {
                    const cell = document.createElement('div');
                    cell.className = 'card-calendar-cell open';
                    cell.dataset.day = day;
                    cell.dataset.time = t;
                    cell.dataset.hall = hall + 1;
                    cardTable.appendChild(cell);
                });
            });

            const timesList = cardTable.querySelectorAll('.card-calendar-times');
            timesList[timesList.length - 1].classList.add('times-last');

            // Перекрестье
            const cells = cardTable.querySelectorAll('[data-time]');
            const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

            if (canHover) {
                cardTable.addEventListener('mouseover', e => {
                    const cell = e.target.closest('.card-calendar-cell');
                    if (!cell) return;

                    cells.forEach(el => {
                        if (el.classList.contains('locked')) return;
                        if (el.classList.contains('closed')) return;

                        if (el.dataset.time === cell.dataset.time || el.dataset.day === cell.dataset.day) {
                            el.style.backgroundImage = 'linear-gradient(var(--glass), var(--glass))';
                        } else {
                            el.style.backgroundImage = '';
                        }
                    });
                });

                cardTable.addEventListener('mouseleave', () => {
                    cells.forEach(el => el.style.backgroundImage = '');
                });
            }
        });
    }

    genCalendar();





    // Генерация alt-педагогов
    function genAltTeachers() {
        const block = document.querySelector('.block.alt');
        if (!block) return;
        const tables = [...block.querySelectorAll('.card-table.alt')];

        teachers.forEach(teacher => {

            // Имена
            [tables[0]].forEach(table => {
                const userDiv = document.createElement('div');
                userDiv.className = 'card-table-item alt';
                userDiv.innerHTML = `<div class="user alt" style="background:${teacher.color}">${teacher.name}</div>`;
                table.appendChild(userDiv);
            });

            // Абонементы
            [tables[1]].forEach(table => {
                const subDiv = document.createElement('div');
                subDiv.className = 'card-table-item alt';
                subDiv.innerHTML = `
            <div class="price alt"></div>
            <input type="number" inputmode="numeric" readonly>`;
                table.appendChild(subDiv);
            });

            // Расходы
            [tables[2]].forEach(table => {
                const costsDiv = document.createElement('div');
                costsDiv.className = 'card-table-item alt';
                costsDiv.innerHTML = `
            <input type="number" inputmode="numeric" readonly>
            <input type="number" inputmode="numeric" readonly>
            <input type="number" inputmode="numeric" readonly>
            <input type="number" inputmode="numeric" readonly>
            <input type="number" inputmode="numeric" readonly>
            `;
                table.appendChild(costsDiv);
            });

            // Удержание
            [tables[3]].forEach(table => {
                const beDiv = document.createElement('div');
                beDiv.className = 'card-table-item alt';
                beDiv.innerHTML = `
            <input type="number" inputmode="numeric">
            <input type="number" inputmode="numeric">`;
                table.appendChild(beDiv);
            });
        });

        // Выйти в ноль
        [tables[4]].forEach(table => {
            teachers.forEach(() => {
                const div = document.createElement('div');
                div.className = 'card-table-item alt';
                div.innerHTML = `
            <input type="number" inputmode="numeric" readonly style="color: var(--red); background: var(--red-back); border: 1px solid var(--red);">
            <input type="number" inputmode="numeric" readonly style="color: var(--red); background: var(--red-back); border: 1px solid var(--red);">
            <input type="number" inputmode="numeric" readonly style="color: var(--red);">
            <input type="number" inputmode="numeric" readonly style="color: var(--red);">
            <input type="number" inputmode="numeric" readonly style="color: var(--red);">
            <input type="number" inputmode="numeric" readonly style="color: var(--red);">
            <input type="number" inputmode="numeric" readonly style="color: var(--red);">
            <input type="number" inputmode="numeric" readonly style="color: var(--red); background: var(--red-back); border: 1px solid var(--red);">
            <input type="number" inputmode="numeric" readonly style="color: var(--red); background: var(--red-back); border: 1px solid var(--red);">`;
                table.appendChild(div);
            });
        });

        // Выйти в ноль - удержание
        [tables[5], tables[6]].forEach(table => {
            teachers.forEach(() => {
                const div = document.createElement('div');
                div.className = 'card-table-item alt';
                div.innerHTML = `
            <input type="number" inputmode="numeric" readonly style="color: var(--red);">
            <input type="number" inputmode="numeric" readonly style="color: var(--red);">`;
                table.appendChild(div);
            });
        });

        // Нормально
        [tables[7]].forEach(table => {
            teachers.forEach(() => {
                const div = document.createElement('div');
                div.className = 'card-table-item alt';
                div.innerHTML = `
            <input type="number" inputmode="numeric">
            <input type="number" inputmode="numeric" readonly style="color: var(--orange); background: var(--orange-back); border: 1px solid var(--orange);">
            <input type="number" inputmode="numeric" readonly style="color: var(--orange);">
            <input type="number" inputmode="numeric" readonly style="color: var(--orange);">
            <input type="number" inputmode="numeric" readonly style="color: var(--orange);">
            <input type="number" inputmode="numeric" readonly style="color: var(--orange);">
            <input type="number" inputmode="numeric" readonly style="color: var(--orange);">
            <input type="number" inputmode="numeric" readonly style="color: var(--orange); background: var(--orange-back); border: 1px solid var(--orange);">
            <input type="number" inputmode="numeric" readonly style="color: var(--orange); background: var(--orange-back); border: 1px solid var(--orange);">`;
                table.appendChild(div);
            });
        });

        // Нормально - удержание
        [tables[8], tables[9]].forEach(table => {
            teachers.forEach(() => {
                const div = document.createElement('div');
                div.className = 'card-table-item alt';
                div.innerHTML = `
            <input type="number" inputmode="numeric" readonly style="color: var(--orange);">
            <input type="number" inputmode="numeric" readonly style="color: var(--orange);">`;
                table.appendChild(div);
            });
        });

        // Отлично
        [tables[10]].forEach(table => {
            teachers.forEach(() => {
                const div = document.createElement('div');
                div.className = 'card-table-item alt';
                div.innerHTML = `
            <input type="number" inputmode="numeric">
            <input type="number" inputmode="numeric" readonly style="color: var(--green); background: var(--green-back); border: 1px solid var(--green);">
            <input type="number" inputmode="numeric" readonly style="color: var(--green);">
            <input type="number" inputmode="numeric" readonly style="color: var(--green);">
            <input type="number" inputmode="numeric" readonly style="color: var(--green);">
            <input type="number" inputmode="numeric" readonly style="color: var(--green);">
            <input type="number" inputmode="numeric" readonly style="color: var(--green);">
            <input type="number" inputmode="numeric" readonly style="color: var(--green); background: var(--green-back); border: 1px solid var(--green);">
            <input type="number" inputmode="numeric" readonly style="color: var(--green); background: var(--green-back); border: 1px solid var(--green);">`;
                table.appendChild(div);
            });
        });

        // Отлично - удержание
        [tables[11], tables[12]].forEach(table => {
            teachers.forEach(() => {
                const div = document.createElement('div');
                div.className = 'card-table-item alt';
                div.innerHTML = `
            <input type="number" inputmode="numeric" readonly style="color: var(--green);">
            <input type="number" inputmode="numeric" readonly style="color: var(--green);">`;
                table.appendChild(div);
            });
        });
    }

    genAltTeachers();





    // Переключение разделов
    const links = document.querySelectorAll('header .right a');
    const sections = document.querySelectorAll('main > section');

    // Активная секция для статистики
    const activeIndex = Math.max(0, [...links].findIndex(
        l => l.textContent.trim() === decodeURIComponent(location.hash.slice(1))
    ));

    sections.forEach((section, i) => {
        section.style.display = i === activeIndex ? '' : 'none';
    });

    links.forEach((link, i) => {
        link.classList.toggle('active', i === activeIndex);

        link.addEventListener('click', () => {
            links.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            sections.forEach((section, j) => {
                section.style.display = i === j ? '' : 'none';
            });

            history.replaceState(null, '', '#' + link.textContent.trim());
        });
    });






    // Размеры
    // Загрузка
    async function loadSizes() {
        const block = document.querySelectorAll('.block')[0];
        const card = block.querySelectorAll('.card')[1]
        const items = card.querySelectorAll('.card-table-item')[0]
        const inputs = items.querySelectorAll('input[type="number"]');

        const data = (await getDoc(doc(db, "Главное", "Настройки"))).data();
        inputs[1].value = data?.Зал1 || 0;
        inputs[2].value = data?.Зал2 || 0;
        inputs[3].value = data?.Раздевалка || 0;

        calcSizes();

        // Нажатие
        inputs.forEach(input => {
            input.addEventListener("input", saveSizes);
            input.addEventListener("input", calcSizes);
            input.addEventListener("input", calcRent);
            input.addEventListener("input", calcHours);
            input.addEventListener("input", saveTeachersRent);
        });
    }

    // Сохранение
    async function saveSizes() {
        const block = document.querySelectorAll('.block')[0];
        const card = block.querySelectorAll('.card')[1]
        const items = card.querySelectorAll('.card-table-item')[0]
        const inputs = items.querySelectorAll('input[type="number"]');

        await setDoc(doc(db, "Главное", "Настройки"), {
            Зал1: +inputs[1].value || 0,
            Зал2: +inputs[2].value || 0,
            Раздевалка: +inputs[3].value || 0
        }, { merge: true });
    }

    // Подсчет
    function calcSizes() {
        const block = document.querySelectorAll('.block')[0];
        const card = block.querySelectorAll('.card')[1]
        const items = card.querySelectorAll('.card-table-item')[0]
        const inputs = items.querySelectorAll('input[type="number"]');

        inputs[0].value = +inputs[1].value + +inputs[2].value + +inputs[3].value;
        inputs[4].value = +inputs[1].value + inputs[3].value / 2;
        inputs[5].value = +inputs[2].value + inputs[3].value / 2;
    }





    // Аренда
    // Загрузка
    async function loadRent() {
        const block = document.querySelectorAll('.block')[0];
        const card = block.querySelectorAll('.card')[0]
        const items = card.querySelectorAll('.card-table-item')[0]
        const inputs = items.querySelectorAll('input[type="number"]');

        const data = (await getDoc(doc(db, "Главное", "Настройки"))).data();
        inputs[0].value = data?.Аренда || 0;

        calcRent();

        // Нажатие
        inputs.forEach(input => {
            input.addEventListener("input", saveRent);
            input.addEventListener("input", calcRent);
            input.addEventListener("input", calcHours);
            input.addEventListener("input", saveTeachersRent);
        });
    }

    // Сохранение
    async function saveRent() {
        const block = document.querySelectorAll('.block')[0];
        const card = block.querySelectorAll('.card')[0]
        const items = card.querySelectorAll('.card-table-item')[0]
        const inputs = items.querySelectorAll('input[type="number"]');

        await setDoc(doc(db, "Главное", "Настройки"), {
            Аренда: +inputs[0].value || 0,
        }, { merge: true });
    }

    // Подсчет
    function calcRent() {
        const block = document.querySelectorAll('.block')[0];
        const card = block.querySelectorAll('.card')[0]
        const items = card.querySelectorAll('.card-table-item')[0]
        const inputs = items.querySelectorAll('input[type="number"]');

        const blockSizes = document.querySelectorAll('.block')[0];
        const cardSizes = blockSizes.querySelectorAll('.card')[1];
        const itemsSizes = cardSizes.querySelectorAll('.card-table-item')[0];
        const inputsSizes = itemsSizes.querySelectorAll('input[type="number"]');

        inputs[1].value = +inputs[0].value / (+inputsSizes[0].value || 1);
        inputs[2].value = +inputs[1].value * +inputsSizes[4].value;
        inputs[3].value = +inputs[1].value * +inputsSizes[5].value;
    }





    // Цены
    // Загрузка
    async function loadPrices() {
        const block = document.querySelectorAll('.block')[0];
        const card = block.querySelectorAll('.card')[2];
        const names = [...card.querySelectorAll('.card-table-header div')].map(d => d.textContent);
        const inputs = card.querySelectorAll('.card-table-item input[type="number"]');

        const data = (await getDoc(doc(db, "Главное", "Настройки"))).data();
        inputs.forEach((input, i) => {
            input.value = data?.[names[i]] || 0;
        });

        // Нажатие
        inputs.forEach(input => {
            input.addEventListener("input", savePrices);
        });
    }

    // Сохранение
    async function savePrices() {
        const block = document.querySelectorAll('.block')[0];
        const card = block.querySelectorAll('.card')[2];
        const names = [...card.querySelectorAll('.card-table-header div')].map(d => d.textContent);
        const inputs = card.querySelectorAll('.card-table-item input[type="number"]');

        const data = {};
        inputs.forEach((input, i) => {
            data[names[i]] = +input.value || 0;
        });

        await setDoc(doc(db, "Главное", "Настройки"), data, { merge: true });
    }





    // Календарь
    // Загрузка календарей
    async function loadCalendars() {
        const data = (await getDoc(doc(db, "Расписание", "Основные"))).data() || {};

        document.querySelectorAll('.card-calendar-cell').forEach(cell => {
            const name = data[`Зал ${cell.dataset.hall}`]?.[`${cell.dataset.day} ${cell.dataset.time}`] || '';

            const user = users.find(u => u.user === name);

            if (user) {
                cell.textContent = name;
                cell.classList.replace('open', 'locked');
                cell.style.background = user.color;
            } else if (name === 'Закрыто') {
                cell.textContent = 'Закрыто';
                cell.classList.replace('open', 'locked');
                cell.style.background = 'var(--dark)';
            }
        });

        calcHours();
    }

    // Сохранение
    async function saveCalendars(hall) {
        const block = document.querySelectorAll('.block')[2];
        const calendar = block.querySelectorAll('.card-calendar')[hall - 1];

        await setDoc(doc(db, "Расписание", "Основные"), {
            [`Зал ${hall}`]: [...calendar.querySelectorAll('.card-calendar-cell')].reduce((slots, cell) => {
                slots[`${cell.dataset.day} ${cell.dataset.time}`] = cell.textContent;
                return slots;
            }, {})
        }, { merge: true });
    }





    // Попап календарь
    // Создание попап
    const popupCalendar = (() => {
        const popup = document.createElement("div");
        popup.id = "popup-calendar";
        popup.style.display = "none";
        popup.innerHTML = `
        <div id="popup-calendar-card">
            <div id="popup-calendar-titles">
                <div id="popup-calendar-title"></div>
                <div id="popup-calendar-subtitle"></div>
            </div>
            <div id="popup-calendar-buttons"></div>
        </div>`;

        document.body.appendChild(popup);

        return popup;
    })();

    const popupCalendarCard = popupCalendar.querySelector("#popup-calendar-card");
    const popupCalendarTitle = popupCalendar.querySelector("#popup-calendar-title");
    const popupCalendarSubtitle = popupCalendar.querySelector("#popup-calendar-subtitle");
    const popupCalendarButtons = popupCalendar.querySelector("#popup-calendar-buttons");

    // Закрытие попапа
    function closePopupCalendar() {
        popupCalendar.style.display = "none";
        popupCalendar._cell = null;
    }

    // Открытие попапа
    document.addEventListener("click", async (e) => {
        const cell = e.target.closest(".card-calendar-cell");

        if (cell) {

            if (cell.classList.contains("open")) {
                if (popupCalendar._cell === cell) {
                    cell.classList.remove("cell-active");
                    closePopupCalendar();
                    return;
                }
                if (popupCalendar._cell) popupCalendar._cell.classList.remove("cell-active");
                popupCalendar._cell = cell;
                cell.classList.add("cell-active");

                popupCalendarButtons.innerHTML = "";
                popupCalendarTitle.innerHTML = `День: «<b>${cell.dataset.day}</b>»`;
                popupCalendarSubtitle.innerHTML = `Время: «<b>${cell.dataset.time}</b>»`;

                users.forEach((user) => {
                    const button = document.createElement("button");
                    button.id = "popup-calendar-button";
                    button.textContent = user.user;
                    button.style.background = user.color;

                    button.onclick = () => {
                        cell.textContent = user.user;
                        cell.style.background = user.color;
                        cell.classList.replace("open", "locked");

                        saveCalendars(cell.dataset.hall);
                        calcHours();
                        saveTeachersRent();
                        popupCalendar._cell.classList.remove("cell-active");
                        closePopupCalendar();
                    };

                    popupCalendarButtons.appendChild(button);
                });

                const forbidden = document.createElement("button");
                forbidden.id = "popup-calendar-forbidden";
                forbidden.textContent = "Закрыто";

                forbidden.onclick = () => {
                    cell.textContent = "Закрыто";
                    cell.style.background = "var(--dark)";
                    cell.classList.replace("open", "locked");

                    saveCalendars(cell.dataset.hall);
                    popupCalendar._cell.classList.remove("cell-active");
                    closePopupCalendar();
                };

                popupCalendarButtons.appendChild(forbidden);

                const cancel = document.createElement("button");
                cancel.id = "popup-calendar-cancel";
                cancel.textContent = "Отмена";

                cancel.onclick = () => {
                    popupCalendar._cell.classList.remove("cell-active");
                    closePopupCalendar();
                };

                popupCalendarButtons.appendChild(cancel);

                popupCalendar.style.display = "flex";

                popupCalendarCard.style.top = "0px";
                const rect = cell.getBoundingClientRect();
                popupCalendarCard.style.left = rect.left + window.scrollX + rect.width / 2 - popupCalendarCard.offsetWidth / 2 + "px";
                let top = rect.bottom + window.scrollY + 6;
                if (top + popupCalendarCard.offsetHeight > document.documentElement.scrollHeight) {
                    top = rect.top + window.scrollY - popupCalendarCard.offsetHeight - 6;
                }
                popupCalendarCard.style.top = Math.max(0, top) + "px";
                return;
            }


            // Клик по занятой ячейке — подтверждение удаления
            if (cell.classList.contains("locked")) {
                if (await Modal(
                    `Удалить занятие «${cell.textContent}»?`,
                    `Вы действительно хотите удалить «<b>${cell.dataset.day} в ${cell.dataset.time}</b>»?`,
                    "Да",
                    "Нет"
                )) {
                    cell.textContent = "";
                    cell.style.background = "";
                    cell.classList.replace("locked", "open");

                    saveCalendars(cell.dataset.hall);
                    calcHours();
                    saveTeachersRent();
                }

            }
            return;
        }

        if (!e.target.closest(".popup-calendar")) {
            popupCalendar._cell?.classList.remove("cell-active");
            closePopupCalendar();
        }
    });





    // Часы
    // Подсчет
    function calcHours() {
        const block = document.querySelectorAll('.block')[1];
        const cards = block.querySelectorAll('.card');
        const hall1 = cards[1];
        const hall2 = cards[2];
        const total = cards[3];

        const blockCalendars = document.querySelectorAll('.block')[2];
        const calendars = blockCalendars.querySelectorAll('.card-calendar');

        const rentInputs = document.querySelectorAll('.block')[0].querySelectorAll('.card')[0].querySelectorAll('input');

        // Часы каждого педагога
        teachers.forEach((teacher, i) => {
            const cells1 = [...calendars[0].querySelectorAll('.card-calendar-cell')];
            const cells2 = [...calendars[1].querySelectorAll('.card-calendar-cell')];

            const hours1 = cells1.filter(cell => cell.textContent === teacher.user).length * 2;
            const hours2 = cells2.filter(cell => cell.textContent === teacher.user).length * 2;

            hall1.querySelectorAll('.card-table-item')[i].querySelector('input').value = hours1;
            hall2.querySelectorAll('.card-table-item')[i].querySelector('input').value = hours2;
            total.querySelectorAll('.card-table-item')[i].querySelector('input').value = hours1 + hours2;
        });

        // Сумма часов по залам
        const rows1 = hall1.querySelectorAll('.card-table-item');
        const rows2 = hall2.querySelectorAll('.card-table-item');
        const sum1 = [...rows1].reduce((sum, row) => sum + +row.querySelectorAll('input')[0].value, 0);
        const sum2 = [...rows2].reduce((sum, row) => sum + +row.querySelectorAll('input')[0].value, 0);

        hall1.querySelector('.card-table-footer').children[0].textContent = sum1;
        hall2.querySelector('.card-table-footer').children[0].textContent = sum2;
        total.querySelector('.card-table-footer').children[0].textContent = sum1 + sum2;

        // Аренда каждого зала
        const rent1 = +rentInputs[2].value;
        const rent2 = +rentInputs[3].value;

        // Цена часа: аренда делится на часы, пустой календарь — цена ноль
        const price1 = sum1 > 0 ? rent1 / sum1 : 0;
        const price2 = sum2 > 0 ? rent2 / sum2 : 0;

        hall1.querySelector('.card-header-right-value').textContent = price1;
        hall2.querySelector('.card-header-right-value').textContent = price2;

        // Стоимость каждой строки: часы строки умножаются на цену часа
        hall1.querySelectorAll('.card-table-item').forEach(row => {
            const inputs = row.querySelectorAll('input');
            inputs[1].value = +inputs[0].value * price1;
        });

        hall2.querySelectorAll('.card-table-item').forEach(row => {
            const inputs = row.querySelectorAll('input');
            inputs[1].value = +inputs[0].value * price2;
        });

        // Аренда в подвал каждого зала
        hall1.querySelector('.card-table-footer').children[1].textContent = rent1;
        hall2.querySelector('.card-table-footer').children[1].textContent = rent2;

        // Всего: сумма стоимостей двух залов, округлённая до сотни вверх
        total.querySelectorAll('.card-table-item').forEach((row, i) => {
            const cost1 = +rows1[i].querySelectorAll('input')[1].value;
            const cost2 = +rows2[i].querySelectorAll('input')[1].value;
            row.querySelectorAll('input')[1].value = Math.ceil((cost1 + cost2) / 100) * 100;
        });

        // Подвал «Всего»: сумма стоимостей его строк
        const rowsTotal = total.querySelectorAll('.card-table-item');
        const sumTotal = [...rowsTotal].reduce((sum, row) => sum + +row.querySelectorAll('input')[1].value, 0);
        total.querySelector('.card-table-footer').children[1].textContent = sumTotal;

        priceTableAlt();
        calcColor()
        formatOutputs()
    }

    // Сохранение
    function saveTeachersRent() {
        const block = document.querySelectorAll('.block')[1];
        const card = block.querySelectorAll('.card')[3];
        const items = card.querySelectorAll('.card-table-item');

        items.forEach((item, i) => {
            setDoc(doc(db, "Педагоги", teachers[i].user), {
                Аренда: Number(item.querySelectorAll('input')[1].value) || 0
            }, { merge: true });
        });
    }





    // Красивые числа
    function formatOutputs() {
        document.querySelectorAll('input').forEach(input => {
            if (input.value === '' || document.activeElement === input) return;
            input.value = +(+input.value.replace(',', '.')).toFixed(2);
        });

        const block = document.querySelectorAll('.block')[1];

        block.querySelectorAll('.card')[1].querySelector('.card-header-right-value').textContent =
            +(+block.querySelectorAll('.card')[1].querySelector('.card-header-right-value').textContent).toFixed(2);
        block.querySelectorAll('.card')[2].querySelector('.card-header-right-value').textContent =
            +(+block.querySelectorAll('.card')[2].querySelector('.card-header-right-value').textContent).toFixed(2);

        block.querySelectorAll('.card')[1].querySelectorAll('.card-table-footer div').forEach(el => {
            el.textContent = +(+el.textContent).toFixed(2);
        });
        block.querySelectorAll('.card')[2].querySelectorAll('.card-table-footer div').forEach(el => {
            el.textContent = +(+el.textContent).toFixed(2);
        });
    }





    // Педагоги
    // Загрузка
    async function loadUsers() {
        const block = document.querySelectorAll('.block')[1];
        const cards = block.querySelectorAll('.card')[4]
        const items = cards.querySelectorAll('.card-table-item');

        await Promise.all(teachers.map(async (teacher, i) => {
            const data = (await getDoc(doc(db, "Педагоги", teachers[i].user))).data();
            const inputs = items[i]?.querySelectorAll('input[type="number"]');
            const price = items[i]?.querySelector('.price');

            price.textContent = data?.Занятия || '';
            inputs[0].value = data?.Цена || 0;
            inputs[1].value = data?.Налог || 0;
            inputs[2].value = data?.Процент || 0;
            inputs[3].value = data?.Вода || 0;
            inputs[4].value = data?.Ремонт || 0;

            calcData();
            loadUsersAlt();

            inputs.forEach(input => {
                input.addEventListener("input", () => saveUsers(i));
                input.addEventListener("input", calcData);
                input.addEventListener("input", fillTableAlt());
                input.addEventListener("input", calcColor());
            });
        }));
    }

    // Сохранение
    async function saveUsers(i) {
        const block = document.querySelectorAll('.block')[1];
        const card = block.querySelectorAll('.card')[4];
        const items = card.querySelectorAll('.card-table-item');
        const inputs = items[i]?.querySelectorAll('input[type="number"]');
        const price = items[i]?.querySelector('.price');

        await setDoc(doc(db, "Педагоги", teachers[i].user), {
            Занятия: price?.textContent || '',
            Цена: +inputs[0].value || 0,
            Налог: +inputs[1].value || 0,
            Процент: +inputs[2].value || 0,
            Вода: +inputs[3].value || 0,
            Ремонт: +inputs[4].value || 0
        }, { merge: true });
    }

    // Подсчет ремонта и воды
    function calcData() {
        const block = document.querySelectorAll('.block')[1];
        const card = block.querySelectorAll('.card')[4];
        const items = card.querySelectorAll('.card-table-item');
        const water = [...items].reduce((sum, row) => sum + +row.querySelectorAll('input')[3].value, 0);
        const repairs = [...items].reduce((sum, row) => sum + +row.querySelectorAll('input')[4].value, 0);

        card.querySelector('.card-table-footer').children[4].textContent = water;
        card.querySelector('.card-table-footer').children[5].textContent = repairs;
    }





    // Попап прайс
    // Создание попап
    const popupPrice = (() => {
        const popup = document.createElement("div");
        popup.id = "popup-price";
        popup.style.display = "none";
        popup.innerHTML = `
        <div id="popup-price-card">
            <div id="popup-price-titles">
                <div id="popup-price-title">Выбери абонемент</div>
            </div>
            <div id="popup-price-buttons"></div>
        </div>`;

        document.body.appendChild(popup);

        return popup;
    })();

    const popupPriceCard = popupPrice.querySelector("#popup-price-card");
    const popupPriceButtons = popupPrice.querySelector("#popup-price-buttons");

    // Закрытие попапа
    function closePopupPrice() {
        popupPrice.style.display = "none";
        popupPrice._cell = null;
    }

    // Поиск данных цены
    function readPrice() {
        const card = document.querySelectorAll(".card")[2];

        const names = [...card.querySelectorAll(".card-table-header div")]
            .map(d => d.textContent.trim());
        const inputs = [...card.querySelectorAll(".card-table-item input")];

        return names.map((name, i) => ({
            name,
            price: Number(inputs[i]?.value) || 0
        }));
    }

    // Открытие попапа
    document.addEventListener("click", (e) => {
        const cell = e.target.closest(".price:not(.alt)");

        if (cell) {

            if (popupPrice._cell === cell) {
                closePopupPrice();
                return;
            }

            popupPrice._cell = cell;

            const price = readPrice();

            popupPriceButtons.innerHTML = "";

            price.forEach(price => {
                const button = document.createElement("button");
                button.id = "popup-price-button";
                button.textContent = `${price.name} - ${price.price} ₽`;

                button.onclick = () => {
                    cell.textContent = price.name;

                    const row = cell.closest(".card-table-item");
                    const priceInput = row.querySelector('input[type="number"]');
                    priceInput.value = price.price;

                    const rows = [...document.querySelectorAll('.card')[7].querySelectorAll('.card-table-item')];
                    const i = rows.indexOf(row);

                    saveUsers(i);
                    closePopupPrice();
                };



                popupPriceButtons.appendChild(button);
            });

            const cancel = document.createElement("button");

            cancel.id = "popup-price-cancel";
            cancel.textContent = "Отмена";

            cancel.onclick = () => {
                closePopupPrice();
            };

            popupPriceButtons.appendChild(cancel);

            popupPrice.style.display = "flex";
            const rect = cell.getBoundingClientRect();

            popupPriceCard.style.left =
                rect.left + window.scrollX +
                rect.width / 2 -
                popupPriceCard.offsetWidth / 2 + "px";

            popupPriceCard.style.top =
                rect.bottom + window.scrollY + 6 + "px";

            return;
        }

        if (!e.target.closest("#popup-price")) {
            closePopupPrice();
        }
    });





    // Заполнение: цена, занятия, налог, процент, ремонт
    function fillTableAlt() {
        const block = document.querySelector('.block.alt');
        const cards = block.querySelectorAll('.card');
        const allCards = document.querySelectorAll('.card');
        const dataRows = allCards[7].querySelectorAll('.card-table-item');

        const subscriptionTable = cards[1].querySelectorAll('.card-table')[0];
        const subscriptionRows = subscriptionTable.querySelectorAll('.card-table-item.alt');
        const expensesTable = cards[1].querySelectorAll('.card-table')[1];
        const expensesRows = expensesTable.querySelectorAll('.card-table-item.alt');

        teachers.forEach((teacher, i) => {
            const dataInputs = dataRows[i]?.querySelectorAll('input[type="number"]');
            if (!dataInputs?.length) return;

            // Абонементы: цена и занятия
            const subscriptionCells = subscriptionRows?.[i]?.querySelectorAll('input, .price');
            const subscriptionValues = [
                dataRows[i]?.querySelector('.price')?.textContent || '',
                +dataInputs[0].value || 0
            ];
            subscriptionValues.forEach((value, j) => {
                const cell = subscriptionCells?.[j];
                if (!cell) return;
                if (cell.tagName === 'INPUT') cell.value = value;
                else cell.textContent = value;
            });

            // Расходы: налог, процент, ремонт (аренда отдельно)
            const expensesCells = expensesRows?.[i]?.querySelectorAll('input, .price');
            const expensesIndices = [0, 2, 3, 4];
            const expensesValues = [
                +dataInputs[1].value || 0,
                +dataInputs[2].value || 0,
                +dataInputs[3].value || 0,
                +dataInputs[4].value || 0
            ];
            expensesValues.forEach((value, j) => {
                const cell = expensesCells?.[expensesIndices[j]];
                if (!cell) return;
                if (cell.tagName === 'INPUT') cell.value = value;
                else cell.textContent = value;
            });
        });
    }





    // Аренда
    function priceTableAlt() {
        const block = document.querySelector('.block.alt');
        const cards = block.querySelectorAll('.card');
        const allCards = document.querySelectorAll('.card');
        const totalRows = allCards[6].querySelectorAll('.card-table-item');

        const expensesTable = cards[1].querySelectorAll('.card-table')[1];
        const expensesRows = expensesTable.querySelectorAll('.card-table-item.alt');

        teachers.forEach((teacher, i) => {
            const cell = expensesRows?.[i]?.querySelectorAll('input, .price')[1];
            if (!cell) return;
            const value = +totalRows[i]?.querySelectorAll('input')[1].value || 0;
            if (cell.tagName === 'INPUT') cell.value = value;
            else cell.textContent = value;
        });
    }





    // Поиск таблицы: номер карточки в блоке alt и номер таблицы в ней
    function getTableAlt(cardIndex, tableIndex) {
        const block = document.querySelector('.block.alt');
        const cards = block.querySelectorAll('.card');
        const tables = cards[cardIndex]?.querySelectorAll('.card-table');
        return tables?.[tableIndex];
    }

    // Загрузка ручных данных всех педагогов
    async function loadUsersAlt() {
        const percents = getTableAlt(1, 2)?.querySelectorAll('.card-table-item.alt');
        const orange = getTableAlt(3, 0)?.querySelectorAll('.card-table-item.alt');
        const green = getTableAlt(4, 0)?.querySelectorAll('.card-table-item.alt');

        await Promise.all(teachers.map(async (teacher, i) => {
            const percentsInputs = percents?.[i]?.querySelectorAll('input');
            const orangeInputs = orange?.[i]?.querySelectorAll('input');
            const greenInputs = green?.[i]?.querySelectorAll('input');

            const data = (await getDoc(doc(db, "Педагоги", teachers[i].user))).data();

            percentsInputs[0].value = data?.Текущее || 0;
            percentsInputs[1].value = data?.Улучшение || 0;
            orangeInputs[0].value = data?.Нормально || 0;
            greenInputs[0].value = data?.Отлично || 0;

            calcColor();

            [percentsInputs[0], percentsInputs[1], orangeInputs[0], greenInputs[0]].forEach(input => {
                input.addEventListener("input", () => saveUsersAlt(i));
                input.addEventListener("input", calcColor);
            });
        }));
    }

    // Сохранение ручных данных педагога
    async function saveUsersAlt(i) {
        const percentsInputs = getTableAlt(1, 2)?.querySelectorAll('.card-table-item.alt')?.[i]?.querySelectorAll('input');
        const orangeInputs = getTableAlt(3, 0)?.querySelectorAll('.card-table-item.alt')?.[i]?.querySelectorAll('input');
        const greenInputs = getTableAlt(4, 0)?.querySelectorAll('.card-table-item.alt')?.[i]?.querySelectorAll('input');

        await setDoc(doc(db, "Педагоги", teachers[i].user), {
            Текущее: +percentsInputs[0].value || 0,
            Улучшение: +percentsInputs[1].value || 0,
            Нормально: +orangeInputs[0].value || 0,
            Отлично: +greenInputs[0].value || 0
        }, { merge: true });
    }





    // Общая функция цветов
    function calcColor() {
        calcRed();
        calcOrange();
        calcGreen();
    }

    // Карточка «Выйти в ноль» — красная
    function calcRed() {
        const mainRows = getTableAlt(2, 0)?.querySelectorAll('.card-table-item.alt');
        const toJuneRows = getTableAlt(2, 1)?.querySelectorAll('.card-table-item.alt');
        const trialRows = getTableAlt(2, 2)?.querySelectorAll('.card-table-item.alt');
        const retentionRows = getTableAlt(1, 2)?.querySelectorAll('.card-table-item.alt');

        const cards = document.querySelectorAll('.card');
        const dataRows = cards[7].querySelectorAll('.card-table-item');
        const totalRows = cards[6].querySelectorAll('.card-table-item');

        teachers.forEach((teacher, i) => {
            const dataInputs = dataRows[i]?.querySelectorAll('input');
            if (!dataInputs.length) return;

            const price = parseFloat(dataInputs[0].value) || 0;
            const tax = (parseFloat(dataInputs[1].value) || 0) / 100;
            const percent = (parseFloat(dataInputs[2].value) || 0) / 100;
            const water = parseFloat(dataInputs[3].value) || 0;
            const repair = parseFloat(dataInputs[4].value) || 0;
            const rent = parseFloat(totalRows[i]?.querySelectorAll('input')[1].value) || 0;

            // делитель цены на ноль не делим — пока цена не загрузилась, ученики ноль
            const divisor = price * (1 - tax - percent);
            const students = divisor > 0 ? Math.ceil((rent + repair) / divisor) : 0;

            // Основная таблица карточки
            const inputs = mainRows?.[i]?.querySelectorAll('input');
            if (inputs) {
                const revenue = students * price;
                const taxSum = revenue * tax;
                const percentSum = revenue * percent;
                const expenses = taxSum + rent + percentSum + water + repair;

                inputs[0].value = students;
                inputs[1].value = revenue;
                inputs[2].value = taxSum;
                inputs[3].value = rent;
                inputs[4].value = percentSum;
                inputs[5].value = water;
                inputs[6].value = repair;
                inputs[7].value = expenses;
                inputs[8].value = revenue - expenses;
            }

            // «с удержанием до июня»
            const retention = retentionRows?.[i]?.querySelectorAll('input');
            const current = parseFloat(retention?.[0].value) || 0;
            const improved = parseFloat(retention?.[1].value) || 0;

            const toJune = toJuneRows?.[i]?.querySelectorAll('input');
            if (toJune) {
                toJune[0].value = current ? Math.ceil(students * 100 / current) : 0;
                toJune[1].value = improved ? Math.ceil(students * 100 / improved) : 0;
            }

            // «на пробное до июня»
            const trial = trialRows?.[i]?.querySelectorAll('input');
            if (trial) {
                trial[0].value = Math.ceil((parseFloat(toJune?.[0].value) || 0) * 1.2);
                trial[1].value = Math.ceil((parseFloat(toJune?.[1].value) || 0) * 1.2);
            }
        });
    }

    // Карточка «Нормально» — оранжевая
    function calcOrange() {
        const mainRows = getTableAlt(3, 0)?.querySelectorAll('.card-table-item.alt');
        const toJuneRows = getTableAlt(3, 1)?.querySelectorAll('.card-table-item.alt');
        const trialRows = getTableAlt(3, 2)?.querySelectorAll('.card-table-item.alt');
        const retentionRows = getTableAlt(1, 2)?.querySelectorAll('.card-table-item.alt'); // удержание

        const cards = document.querySelectorAll('.card');
        const dataRows = cards[7].querySelectorAll('.card-table-item');
        const totalRows = cards[6].querySelectorAll('.card-table-item');

        teachers.forEach((teacher, i) => {
            const dataInputs = dataRows[i]?.querySelectorAll('input');
            if (!dataInputs.length) return;

            const price = parseFloat(dataInputs[0].value) || 0;
            const tax = (parseFloat(dataInputs[1].value) || 0) / 100;
            const percent = (parseFloat(dataInputs[2].value) || 0) / 100;
            const water = parseFloat(dataInputs[3].value) || 0;
            const repair = parseFloat(dataInputs[4].value) || 0;
            const rent = parseFloat(totalRows[i]?.querySelectorAll('input')[1].value) || 0;

            // Ученики — из ручного ввода в первый инпут, объявляем заранее, чтобы было видно ниже
            const inputs = mainRows?.[i]?.querySelectorAll('input');
            const students = parseInt(inputs?.[0].value) || 0;

            // Основная таблица карточки
            if (inputs) {
                const revenue = students * price;
                const taxSum = revenue * tax;
                const percentSum = revenue * percent;
                const expenses = taxSum + rent + percentSum + water + repair;

                inputs[1].value = revenue;
                inputs[2].value = taxSum;
                inputs[3].value = rent;
                inputs[4].value = percentSum;
                inputs[5].value = water;
                inputs[6].value = repair;
                inputs[7].value = expenses;
                inputs[8].value = revenue - expenses;
            }

            // «с удержанием до июня»
            const retention = retentionRows?.[i]?.querySelectorAll('input');
            const current = parseFloat(retention?.[0].value) || 0;
            const improved = parseFloat(retention?.[1].value) || 0;

            const toJune = toJuneRows?.[i]?.querySelectorAll('input');
            if (toJune) {
                toJune[0].value = current ? Math.ceil(students * 100 / current) : 0;
                toJune[1].value = improved ? Math.ceil(students * 100 / improved) : 0;
            }

            // «на пробное до июня»
            const trial = trialRows?.[i]?.querySelectorAll('input');
            if (trial) {
                trial[0].value = Math.ceil((parseFloat(toJune?.[0].value) || 0) * 1.2);
                trial[1].value = Math.ceil((parseFloat(toJune?.[1].value) || 0) * 1.2);
            }
        });
    }

    // Карточка «Отлично» — зелёная
    function calcGreen() {
        const mainRows = getTableAlt(4, 0)?.querySelectorAll('.card-table-item.alt');
        const toJuneRows = getTableAlt(4, 1)?.querySelectorAll('.card-table-item.alt');
        const trialRows = getTableAlt(4, 2)?.querySelectorAll('.card-table-item.alt');
        const retentionRows = getTableAlt(1, 2)?.querySelectorAll('.card-table-item.alt'); // удержание

        const cards = document.querySelectorAll('.card');
        const dataRows = cards[7].querySelectorAll('.card-table-item');
        const totalRows = cards[6].querySelectorAll('.card-table-item');

        teachers.forEach((teacher, i) => {
            const dataInputs = dataRows[i]?.querySelectorAll('input');
            if (!dataInputs.length) return;

            const price = parseFloat(dataInputs[0].value) || 0;
            const tax = (parseFloat(dataInputs[1].value) || 0) / 100;
            const percent = (parseFloat(dataInputs[2].value) || 0) / 100;
            const water = parseFloat(dataInputs[3].value) || 0;
            const repair = parseFloat(dataInputs[4].value) || 0;
            const rent = parseFloat(totalRows[i]?.querySelectorAll('input')[1].value) || 0;

            // Ученики — из ручного ввода в первый инпут, объявляем заранее, чтобы было видно ниже
            const inputs = mainRows?.[i]?.querySelectorAll('input');
            const students = parseInt(inputs?.[0].value) || 0;

            // Основная таблица карточки
            if (inputs) {
                const revenue = students * price;
                const taxSum = revenue * tax;
                const percentSum = revenue * percent;
                const expenses = taxSum + rent + percentSum + water + repair;

                inputs[1].value = revenue;
                inputs[2].value = taxSum;
                inputs[3].value = rent;
                inputs[4].value = percentSum;
                inputs[5].value = water;
                inputs[6].value = repair;
                inputs[7].value = expenses;
                inputs[8].value = revenue - expenses;
            }

            // «с удержанием до июня»
            const retention = retentionRows?.[i]?.querySelectorAll('input');
            const current = parseFloat(retention?.[0].value) || 0;
            const improved = parseFloat(retention?.[1].value) || 0;

            const toJune = toJuneRows?.[i]?.querySelectorAll('input');
            if (toJune) {
                toJune[0].value = current ? Math.ceil(students * 100 / current) : 0;
                toJune[1].value = improved ? Math.ceil(students * 100 / improved) : 0;
            }

            // «на пробное до июня»
            const trial = trialRows?.[i]?.querySelectorAll('input');
            if (trial) {
                trial[0].value = Math.ceil((parseFloat(toJune?.[0].value) || 0) * 1.2);
                trial[1].value = Math.ceil((parseFloat(toJune?.[1].value) || 0) * 1.2);
            }
        });
    }





    // Создание картинки целей педагогов
    const VISIT_HTML = `
    <div class="card_visit">
        <div class="card_visit-header">
            <div class="card_visit-header-top">
                <img class="card_visit-header-top-avatar" src="/assets/icons/logo.png">
                <div class="card_visit-header-top-user">Free Motion</div>
            </div>
            <img class="card_visit-logo" src="/assets/icons/logo.png">
            <div class="card_visit-header-bottom">
                <div class="card_visit-header-bottom-title">Удержание</div>
                <div class="card_visit-header-bottom-table">
                    <div class="card_visit-header-bottom-table-item">
                        <div class="card_visit-header-bottom-table-item-title">Текущее</div>
                        <div class="card_visit-header-bottom-table-item-value">0%</div>
                    </div>
                    <div class="card_visit-header-bottom-table-item">
                        <div class="card_visit-header-bottom-table-item-title">Улучшение</div>
                        <div class="card_visit-header-bottom-table-item-value">0%</div>
                    </div>
                </div>
            </div>
        </div>
        <div class="card_visit-body">
            <div class="card_visit-body-top">
                <div class="card_visit-body-title">Цели</div>
                <div class="card_visit-body-table">
                    <div class="card_visit-body-table-header">
                        <div class="card_visit-body-table-header-title"></div>
                        <div class="card_visit-body-table-header-title" style="background: var(--red); border-radius: var(--radius-small) 0 0 0;">Выйти в ноль</div>
                        <div class="card_visit-body-table-header-title" style="background: var(--orange)">Нормально</div>
                        <div class="card_visit-body-table-header-title" style="background: var(--green); border-radius: 0 var(--radius-small) 0 0;">Отлично</div>
                    </div>
                    <div class="card_visit-body-table-items">
                        <div class="card_visit-body-table-items-titles">
                            <div class="card_visit-body-table-items-titles-title">Ученики</div>
                            <div class="card_visit-body-table-items-titles-title">Выручка</div>
                            <div class="card_visit-body-table-items-titles-title">Налог</div>
                            <div class="card_visit-body-table-items-titles-title">Аренда</div>
                            <div class="card_visit-body-table-items-titles-title">Процент</div>
                            <div class="card_visit-body-table-items-titles-title">Вода</div>
                            <div class="card_visit-body-table-items-titles-title">Ремонт</div>
                            <div class="card_visit-body-table-items-titles-title">Расходы</div>
                            <div class="card_visit-body-table-items-titles-title">Чистый доход</div>
                        </div>
                        <div class="card_visit-body-table-items-items">
                            <div class="card_visit-body-table-items-items-item red">0</div>
                            <div class="card_visit-body-table-items-items-item red">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--red);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--red);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--red);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--red);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--red);">0</div>
                            <div class="card_visit-body-table-items-items-item red">0</div>
                            <div class="card_visit-body-table-items-items-item red">0</div>
                        </div>
                        <div class="card_visit-body-table-items-items">
                            <div class="card_visit-body-table-items-items-item orange">0</div>
                            <div class="card_visit-body-table-items-items-item orange">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--orange);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--orange);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--orange);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--orange);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--orange);">0</div>
                            <div class="card_visit-body-table-items-items-item orange">0</div>
                            <div class="card_visit-body-table-items-items-item orange">0</div>
                        </div>
                        <div class="card_visit-body-table-items-items">
                            <div class="card_visit-body-table-items-items-item green">0</div>
                            <div class="card_visit-body-table-items-items-item green">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--green);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--green);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--green);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--green);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--green);">0</div>
                            <div class="card_visit-body-table-items-items-item green">0</div>
                            <div class="card_visit-body-table-items-items-item green">0</div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="card_visit-body-bottom">
                <div class="card_visit-body-title">Прогноз до июня</div>
                <div class="card_visit-body-table-bottom">
                    <div class="card_visit-body-table-title">С удержанием учеников</div>
                    <div class="card_visit-body-table-items">
                        <div class="card_visit-body-table-items-titles">
                            <div class="card_visit-body-table-items-titles-title">Текущее</div>
                            <div class="card_visit-body-table-items-titles-title">Улучшение</div>
                        </div>
                        <div class="card_visit-body-table-items-items">
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--red);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--red);">0</div>
                        </div>
                        <div class="card_visit-body-table-items-items">
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--orange);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--orange);">0</div>
                        </div>
                        <div class="card_visit-body-table-items-items">
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--green);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--green);">0</div>
                        </div>
                    </div>
                </div>
                <div class="card_visit-body-table-bottom">
                    <div class="card_visit-body-table-title">С удержанием учеников на пробное</div>
                    <div class="card_visit-body-table-items">
                        <div class="card_visit-body-table-items-titles">
                            <div class="card_visit-body-table-items-titles-title">Текущее</div>
                            <div class="card_visit-body-table-items-titles-title">Улучшение</div>
                        </div>
                        <div class="card_visit-body-table-items-items">
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--red);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--red);">0</div>
                        </div>
                        <div class="card_visit-body-table-items-items">
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--orange);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--orange);">0</div>
                        </div>
                        <div class="card_visit-body-table-items-items">
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--green);">0</div>
                            <div class="card_visit-body-table-items-items-item" style="background: var(--light); border: 1px solid var(--glass); color: var(--green);">0</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>`;

    function buildVisit() {
        const visit = document.createElement('div');
        visit.style.position = 'fixed';
        visit.innerHTML = VISIT_HTML;
        document.body.appendChild(visit);
        return visit;
    }

    function fillVisit(visit, i) {
        const teacher = teachers[i];

        const header = visit.querySelector('.card_visit-header');
        header.style.background = `linear-gradient(10deg, ${teacher.color}, var(--purple-light))`;

        visit.querySelector('.card_visit-header-top-user').textContent = teacher.name;
        visit.querySelector('.card_visit-header-top-avatar').src = teacher.avatar;

        const retention = getTableAlt(1, 2)
            ?.querySelectorAll('.card-table-item.alt')?.[i]?.querySelectorAll('input');
        const retValues = visit.querySelectorAll('.card_visit-header-bottom-table-item-value');
        retValues[0].textContent = `${retention?.[0]?.value || 0}%`;
        retValues[1].textContent = `${retention?.[1]?.value || 0}%`;

        const mainRows = visit.querySelector('.card_visit-body-table')
            .querySelectorAll('.card_visit-body-table-items-items');
        const forecastBlocks = visit.querySelectorAll('.card_visit-body-table-bottom');

        [2, 3, 4].forEach((t, p) => {
            const main = getTableAlt(t, 0)
                ?.querySelectorAll('.card-table-item.alt')?.[i]?.querySelectorAll('input');
            if (main) {
                const cells = mainRows[p].querySelectorAll('.card_visit-body-table-items-items-item');
                main.forEach((input, j) => cells[j].textContent = input.value);
            }

            forecastBlocks.forEach((block, k) => {
                const rows = getTableAlt(t, k + 1)
                    ?.querySelectorAll('.card-table-item.alt')?.[i]?.querySelectorAll('input');
                if (rows) {
                    const cells = block.querySelectorAll('.card_visit-body-table-items-items')[p]
                        .querySelectorAll('.card_visit-body-table-items-items-item');
                    rows.forEach((input, j) => cells[j].textContent = input.value);
                }
            });
        });
    }


    async function saveVisitCard(i) {
        const visit = buildVisit();

        fillVisit(visit, i);

        await Promise.all([...visit.querySelectorAll('img')].map(img =>
            img.complete ? Promise.resolve() : new Promise(r => {
                img.onload = r;
                img.onerror = r;
            })
        ));

        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

        const card = visit.querySelector('.card_visit');

        const dataUrl = await toPng(card, {
            pixelRatio: 2,
        });

        const link = document.createElement('a');
        link.download = `${teachers[i].user}.png`;
        link.href = dataUrl;
        link.click();

        visit.remove();
    }

    document.addEventListener('click', (event) => {
        const user = event.target.closest('.user.alt');
        if (!user) return;

        const rows = [...document.querySelectorAll('.card-table-item.alt')];
        const i = rows.findIndex(row => row.contains(user));
        if (i < 0) return;

        console.log('Сохраняю визитку для:', teachers[i]?.name);
        saveVisitCard(i);
    });





    // Загрузчик
    const loader = document.querySelector("#loader");

    function loading(promise) {
        loading.pending = (loading.pending || 0) + 1;
        promise.then(() => {
            loading.pending--;
            if (!loading.pending) setTimeout(() => loader.style.display = "none", 500);
        }).catch(() => { });
    }

    loading(loadSizes());
    loading(loadRent());
    loading(loadPrices());
    loading(loadCalendars());
    loading(loadUsers());
}