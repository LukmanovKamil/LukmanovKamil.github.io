import { Modal } from "/assets/components/modal.js";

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
const roles = ["admin", "teacher"];

// Запись в local
const setUser = user => localStorage.setItem("User", user);
const getUser = () => localStorage.getItem("User");
const setRole = role => localStorage.setItem("Role", role);
const getRole = () => localStorage.getItem("Role");
const clearUser = () => {
    localStorage.removeItem("User");
    localStorage.removeItem("Role");
    location.replace("/calendar/login.html");
};

// Проверка перенаправления
const loginPage = () =>
    location.pathname === "/" ||
    location.pathname.endsWith("/calendar/login.html");

if (loginPage()) {
    if (getUser() && roles.includes(getRole())) {
        location.replace("/calendar");
    }
} else {
    if (!getUser() || !roles.includes(getRole())) {
        location.replace("/calendar/login.html");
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
        location.replace("/calendar");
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
    const months = ["Января", "Февраля", "Марта", "Апреля", "Мая", "Июня", "Июля", "Августа", "Сентября", "Октября", "Ноября", "Декабря"];
    const daysFull = ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"];
    const week = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

    // 30 дней (начиная со вчера)
    const today = new Date();
    today.setDate(today.getDate() - 1);

    const days = Array.from({ length: 30 }, (_, i) => {
        const newDate = new Date(today);
        newDate.setDate(newDate.getDate() + i);

        return {
            date: newDate,
            dateDay: `${newDate.getDate()} ${months[newDate.getMonth()]}`,
            weekDay: week[newDate.getDay()],
        };
    });

    // Проверка сегодня
    const isToday = d => d.date.toDateString() === new Date().toDateString();
    const now = new Date();
    const currentSlot = `${String(now.getHours()).padStart(2, '0')}:${now.getMinutes() < 30 ? '00' : '30'}`;


    // Деление на нужные недели
    const weeks = [];

    for (const d of days) {
        if (d.date.getDay() === 1 || weeks.length === 0) weeks.push([]);
        weeks[weeks.length - 1].push(d);
    }

    // Генерация расписания
    function genCalendar() {
        const cardTables = document.querySelectorAll('.card-calendar.alt');

        cardTables.forEach((cardTable, hall) => {

            const timeDiv = document.createElement('div');
            timeDiv.className = 'card-calendar-time alt';
            timeDiv.textContent = 'Время';
            cardTable.appendChild(timeDiv);

            const dateDiv = document.createElement('div');
            dateDiv.className = 'card-calendar-date';
            dateDiv.textContent = 'Дата';
            cardTable.appendChild(dateDiv);

            // Недельные заголовки
            weeks.forEach(w => {
                const weekDiv = document.createElement('div');
                weekDiv.className = 'card-calendar-weeks';
                weekDiv.style.gridColumn = `span ${w.length}`;
                weekDiv.textContent = w.length === 1 ? w[0].dateDay : `с ${w[0].dateDay} по ${w[w.length - 1].dateDay}`;
                cardTable.appendChild(weekDiv);
            });

            const weeksList = cardTable.querySelectorAll('.card-calendar-weeks');
            weeksList[weeksList.length - 1].classList.add('weeks-last');

            // Дни
            days.forEach(d => {
                const dayDiv = document.createElement('div');
                dayDiv.className = 'card-calendar-days' + (isToday(d) ? ' today' : '');
                dayDiv.innerHTML = `
                <div>${d.weekDay}</div>
                <div style="font-size:13px">${d.dateDay}</div>
            `;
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
                days.forEach(d => {
                    const cell = document.createElement('div');
                    cell.className = 'card-calendar-cell open' + (isToday(d) ? ' today' : '') + (t === currentSlot && isToday(d) ? ' now' : '');
                    cell.dataset.day = d.dateDay;
                    cell.dataset.week = daysFull[d.date.getDay()];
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

    // Копия текущей ячейки в шапку зала
    function clone() {
        const nowDate = new Date();
        const todayDay = `${nowDate.getDate()} ${months[nowDate.getMonth()]}`;

        document.querySelectorAll('.card-calendar').forEach((cardTable) => {
            const slot = cardTable.parentElement.querySelector('.card-header-left-sell');
            if (!slot) return;

            slot.innerHTML = '';

            const cell = [...cardTable.querySelectorAll('.card-calendar-cell')]
                .find(c => c.dataset.time === currentSlot && c.dataset.day === todayDay);

            if (!cell || !cell.textContent) return;

            const clone = cell.cloneNode(true);
            clone.className = 'card-header-left-sell-clone';
            clone.style.cursor = 'auto';

            slot.appendChild(clone);
        });
    }




    // Календарь
    // Загрузка основных занятий
    async function loadCalendars() {
        const data = (await getDoc(doc(db, "Расписание", "Основные"))).data() || {};

        document.querySelectorAll('.card-calendar-cell').forEach(cell => {
            const name = data[`Зал ${cell.dataset.hall}`]?.[`${cell.dataset.week} ${cell.dataset.time}`] || '';

            const user = users.find(u => u.user === name);

            if (user) {
                cell.textContent = name;
                cell.classList.replace('open', 'locked');
                cell.style.background = user.color;
                cell.style.cursor = 'auto';
            } else if (name === 'Закрыто') {
                cell.textContent = 'Закрыто';
                cell.classList.replace('open', 'locked');
                cell.style.background = 'var(--dark)';
                cell.style.cursor = 'auto';
            }
        });
    }

    // Загрузка дополнительных занятий
    async function loadCalendarsСlosed() {
        const data = (await getDoc(doc(db, "Расписание", "Дополнительные"))).data() || {};

        document.querySelectorAll('.card-calendar-cell').forEach(cell => {
            const name = data[`Зал ${cell.dataset.hall}`]?.[`${cell.dataset.day} ${cell.dataset.time}`];
            if (!name) return;

            cell.textContent = name;
            cell.classList.remove('open');
            cell.classList.add('closed');
            cell.style.background = 'var(--grey)';
        });
    }

    // Сохранение дополнительных занятий
    async function saveCalendars(hall) {
        const calendar = document.querySelectorAll('.card-calendar')[hall - 1];

        await setDoc(doc(db, "Расписание", "Дополнительные"), {
            [`Зал ${hall}`]: [...calendar.querySelectorAll('.card-calendar-cell.closed')].reduce((slots, cell) => {
                slots[`${cell.dataset.day} ${cell.dataset.time}`] = cell.textContent;
                return slots;
            }, {})
        }, { mergeFields: [`Зал ${hall}`] });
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
                popupCalendarTitle.innerHTML = `Дата: «<b>${cell.dataset.day}</b>»`;
                popupCalendarSubtitle.innerHTML = `Время: «<b>${cell.dataset.time}</b>»`;

                const user = users.find(u => u.user === getUser());

                const button = document.createElement("button");
                button.id = "popup-calendar-button";
                button.textContent = user.user;
                button.style.background = user.color;

                button.onclick = () => {
                    cell.textContent = user.user;
                    cell.style.background = 'var(--grey)';
                    cell.classList.replace("open", "closed");
                    clone();

                    saveCalendars(cell.dataset.hall);
                    popupCalendar._cell.classList.remove("cell-active");
                    closePopupCalendar();
                };

                popupCalendarButtons.appendChild(button);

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
            if (cell.classList.contains("closed")) {

                if (cell.textContent !== getUser()) return;

                if (await Modal(
                    `Удалить занятие «${cell.textContent}»?`,
                    `Вы действительно хотите удалить «<b>${cell.dataset.day} в ${cell.dataset.time}</b>»?`,
                    "Да",
                    "Нет"
                )) {
                    cell.textContent = "";
                    cell.style.background = "";
                    cell.classList.replace("closed", "open");
                    clone();

                    saveCalendars(cell.dataset.hall);
                }

            }
            return;
        }

        if (!e.target.closest(".popup-calendar")) {
            popupCalendar._cell?.classList.remove("cell-active");
            closePopupCalendar();
        }
    });

    // Загрузчик
    const loader = document.createElement('div');
    loader.id = 'loader';
    loader.innerHTML = '<img id="loader-logo" src="/assets/icons/icon.png">';
    document.body.append(loader);

    function loading(promise) {
        loading.pending = (loading.pending || 0) + 1;
        promise.then(() => {
            loading.pending--;
            if (!loading.pending) setTimeout(() => loader.style.display = "none", 500);
        }).catch(() => { });
    }

    loading(loadCalendars());
    loading(loadCalendarsСlosed().then(clone));
}