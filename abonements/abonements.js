import { Modal, ModalAbonements } from "/assets/components/modal.js";

// Подключение к базе
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
    getFirestore,
    collection,
    doc,
    setDoc,
    getDoc,
    getDocs,
    deleteDoc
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
const roles = ["teacher"];

// Запись в local
const setUser = user => localStorage.setItem("User", user);
const getUser = () => localStorage.getItem("User");
const setRole = role => localStorage.setItem("Role", role);
const getRole = () => localStorage.getItem("Role");
const clearUser = () => {
    localStorage.removeItem("User");
    localStorage.removeItem("Role");
    location.replace("/abonements/login.html");
};

// Проверка перенаправления
const loginPage = () =>
    location.pathname === "/" ||
    location.pathname.endsWith("/abonements/login.html");

if (loginPage()) {
    if (getUser() && roles.includes(getRole())) {
        location.replace("/abonements");
    }
} else {
    if (!getUser() || !roles.includes(getRole())) {
        location.replace("/abonements/login.html");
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
        location.replace("/abonements");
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


    // Загрузка данных педагога
    const teacher = loginPage() ? {} : (await getDoc(doc(db, "Педагоги", getUser()))).data() || {};

    // Логика для main
    if (!loginPage()) {
        const teacher = users.find(u => u.teacher && u.user === getUser());
        if (teacher) {
            document.querySelector(".teacher-avatar").src = teacher.avatar;
            document.querySelector(".teacher-name").textContent = teacher.name;
            document.querySelector(".teacher-direction").innerHTML = `Направление «<b>${teacher.direction}</b>» `;
        } else {
            clearUser();
        }
    }

    // Установка времени
    const today = document.querySelector(".card-header-center-date");
    if (today) {
        today.textContent = new Date().toLocaleDateString("ru-RU", { dateStyle: "long" });
    }





    // Определения сенсорных экранов
    const isTouch = matchMedia("(hover: none)").matches;

    // Нажатие по всей ячейки даты
    document.addEventListener("click", e => {
        if (isTouch) return;
        e.target.closest('input[type="date"]')?.showPicker();
    });

    // Настройка цветов для дат
    function colorDate() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        document.querySelectorAll('input[type="date"]').forEach(input => {
            input.classList.remove("orange", "red", "green");
            if (!input.value) return;

            const [y, m, d] = input.value.split("-");
            const date = new Date(y, m - 1, d);

            if (date.getTime() === today.getTime()) {
                input.classList.add("orange");
            } else if (date < today) {
                input.classList.add("red");
            } else {
                input.classList.add("green");
            }
        });
    }

    // Счётчики дат для свернутых групп
    function updateCardCounts() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const block = document.querySelector(".block");
        block.querySelectorAll(".card").forEach(card => {

            let red = 0;
            let orange = 0;
            let green = 0;

            card.querySelectorAll(".card-table-item .date1, .card-table-item .date2").forEach(input => {
                if (!input.value) return;

                const d = new Date(input.value);
                d.setHours(0, 0, 0, 0);

                if (d.getTime() === today.getTime()) orange++;
                else if (d < today) red++;
                else green++;
            });

            const counts = card.querySelector(".card-header-left-counts");
            if (!counts) return;

            counts.innerHTML = `
            <p class="count red" ${red ? "" : "hidden"}>${red}</p>
            <p class="count orange" ${orange ? "" : "hidden"}>${orange}</p>
            <p class="count green" ${green ? "" : "hidden"}>${green}</p>
        `;
        });
    }





    // Инпут date и number
    document.addEventListener("change", e => {
        if (e.target.type === "date") {
            colorDate();
            updateCardCounts();
            saveCard(e.target.closest(".card"));
            if (!isTouch) e.target.blur();
        }

        if (e.target.type === "number") {
            saveCard(e.target.closest(".card"));
        }
    });





    // Инпут number
    document.addEventListener("input", e => {
        if (e.target.type !== "number") return;
        const number = e.target;

        const digits = number.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 4);
        number.value = digits;

        total();
    });





    // Подсчет осталось
    function calcNumber() {
        document.querySelectorAll(".card-table-item").forEach(item => {
            const number1 = item.querySelector(".number1");
            const number2 = item.querySelector(".number2");
            const number3 = item.querySelector(".number3");

            if (number1.value === "") {
                number2.value = "";
            }

            if (number1.value === "" && number2.value === "") {
                number3.value = "";
                return;
            }

            if (+number2.value > +number1.value) number2.value = +number1.value;

            number3.value = +number1.value - +number2.value;

            if (item.matches(":focus-within")) {
                number3.classList.add("highlight");
                setTimeout(() => number3.classList.remove("highlight"), 300);
            }
        });
    }

    // Подсчет сумм в карточке
    function calcCard() {
        const n = v => parseFloat(v) || 0;

        const block = document.querySelector(".block");

        block.querySelectorAll(".card").forEach(card => {
            let number1Sum = 0;
            let number2Sum = 0;
            let number3Sum = 0;

            card.querySelectorAll(".card-table-item").forEach(item => {
                number1Sum += n(item.querySelector(".number1")?.value);
                number2Sum += n(item.querySelector(".number2")?.value);
                number3Sum += n(item.querySelector(".number3")?.value);
            });

            const summarys = card.querySelector(".card-header-left-summarys");
            if (summarys) {
                const sum = v => v.toLocaleString("ru-RU") + " ₽";
                summarys.innerHTML = `
                <p class="summary green">Оплачено: ${sum(number2Sum)}</p>
                <p class="summary red">Осталось: ${sum(number3Sum)}</p>
            `;
            }

            const numberSum = card.querySelector(".card-table-footer");
            numberSum.querySelector(".sum-number1").textContent = number1Sum ? number1Sum + " ₽" : "";
            numberSum.querySelector(".sum-number2").textContent = number2Sum ? number2Sum + " ₽" : "";
            numberSum.querySelector(".sum-number3").textContent = number3Sum ? number3Sum + " ₽" : "";

            const itemSum = card.querySelectorAll(".card-table-item").length;
            card.querySelector(".card-header-left-abonemets").innerHTML = `Учеников: <b>${itemSum}</b>`;
        });
    }

    // Подсчет правой части
    function calcTotal() {
        const n = v => parseFloat(v) || 0;

        const абонемент = teacher.Цена;
        const аренда = teacher.Аренда;
        const вода = teacher.Вода;
        const ремонт = teacher.Ремонт;
        const налогПроцент = teacher.Налог / 100;
        const процентПроцент = teacher.Процент / 100;

        let учеников = 0;
        let стоимость = 0;
        let оплачено = 0;
        let осталось = 0;

        document.querySelectorAll(".card-table-item").forEach(item => {
            учеников++;
            стоимость += n(item.querySelector(".number1")?.value);
            оплачено += n(item.querySelector(".number2")?.value);
            осталось += n(item.querySelector(".number3")?.value);
        });

        const налог = Math.round(оплачено * налогПроцент);
        const процент = учеников * абонемент * процентПроцент;
        const СуммаПРВР = процент + вода + ремонт;
        const расход = налог + аренда + процент + вода + ремонт;
        const доход = оплачено - расход;


        document.querySelector(".results-number1-value").textContent = учеников;
        document.querySelector(".results-number2-value").textContent = стоимость + " ₽";
        document.querySelector(".results-number3-value").textContent = оплачено + " ₽";
        document.querySelector(".results-number4-value").textContent = осталось + " ₽";
        document.querySelector(".results-number5-value").textContent = доход + " ₽";
        document.querySelector(".results-number6-value").textContent = расход + " ₽";

        document.querySelector(".expenses-number1-value").textContent = налог + " ₽";
        document.querySelector(".expenses-number2-value").textContent = аренда + " ₽";
        document.querySelector(".expenses-number3-value").textContent = процент + " ₽";
        document.querySelector(".expenses-number4-value").textContent = вода + " ₽";
        document.querySelector(".expenses-number5-value").textContent = ремонт + " ₽";
        document.querySelector(".expenses-number6-value").textContent = СуммаПРВР + " ₽";
    }





    // Нажатие на кнопку создание ученика
    document.addEventListener("click", e => {
        const btn = e.target.closest(".add-stu");
        if (!btn) return;

        const card = btn.closest(".card");
        const idItem = card.querySelectorAll(".card-table-item").length + 1;

        createItem(card, idItem);

        total();
        saveCard(card);
    });

    // Создание ученика в карточке
    function createItem(card, idItem) {
        const cardTable = card.querySelector(".card-table");
        const cardTableFooter = cardTable.querySelector(".card-table-footer");

        const cardTableItem = document.createElement("div");
        cardTableItem.className = "card-table-item";
        cardTableItem.dataset.idItem = idItem;

        cardTableItem.innerHTML = `
        <div class="number">${idItem}</div>
        <div class="fio" data-placeholder="Введите имя"></div>
        <input class="date1" type="date" required>
        <input class="number1" type="number" inputmode="numeric" placeholder="">
        <input class="number2" type="number" inputmode="numeric" placeholder="">
        <input class="number3" type="number" inputmode="numeric" placeholder="" readonly>
        <input class="date2" type="date" required>
        <div class="buttons">
            <button class="edit-stu">
                <img src="/assets/icons/edit.png">
            </button>
            <button class="delete-stu">
                <img src="/assets/icons/delete.png">
            </button>
        </div>
    `;

        cardTableFooter.before(cardTableItem);

        return cardTableItem;
    }

    // Изменение имени ученика через иконку
    document.addEventListener("click", async e => {
        const btn = e.target.closest(".edit-stu");
        if (!btn) return;

        const item = btn.closest(".card-table-item");
        const fio = item.querySelector(".fio");

        const data = await ModalAbonements("Изменить ученика", { Имя: fio.textContent.trim() });
        if (!data) return;

        fio.textContent = data.Имя;
        saveCard(item.closest(".card"));
    });


    // Удаление ученика и обновление порядка номеров
    document.addEventListener("click", async (e) => {
        const btn = e.target.closest(".delete-stu");
        if (!btn) return;

        const item = btn.closest(".card-table-item");
        const fio = item.querySelector(".fio").textContent.trim() || "без имени";
        const card = item.closest(".card");

        if (await Modal(
            "Удалить ученика?",
            `Вы действительно хотите удалить "<b>${fio}</b>"?`,
            "Да",
            "Нет"
        )) {
            item.remove();
            card.querySelectorAll(".card-table-item").forEach((item, index) => {
                item.querySelector(".number").textContent = index + 1;
                item.dataset.idItem = index + 1;
            });
            total();
            updateCardCounts();
            saveCard(card);
        }
    });





    // Нажатие на кнопку создание группы
    document.addEventListener("click", e => {
        if (!e.target.closest(".add-gro")) return;

        const block = document.querySelector(".block");
        const idCard = block.querySelectorAll(".card").length + 1;
        const card = createCard(idCard);
        const idItem = card.querySelectorAll(".card-table-item").length + 1;

        createItem(card, idItem);
        total();
        saveCard(card);
    });

    // Создание группы
    function createCard(idCard) {
        const block = document.querySelector(".block");

        const card = document.createElement("div");
        card.className = "card";
        card.dataset.idCard = idCard;
        card.innerHTML = `
            <div class="card-header">
                <div class="card-header-left">
                    <div class="card-header-left-title" data-placeholder="Введите название"></div>
                    <div class="card-header-left-abonemets">Учеников:</div>
                    <div class="card-header-left-counts"></div>
                    <div class="card-header-left-summarys"></div>
                </div>
                <div class="card-header-right">
                    <button class="add-stu">
                        <img src="/assets/icons/add.png">
                    </button>
                    <button class="edit-title">
                        <img src="/assets/icons/edit.png">
                    </button>
                    <button class="delete-gro">
                        <img src="/assets/icons/delete.png">
                    </button>
                </div>
            </div>
            <div class="card-table">
                <div class="card-table-header">
                    <div>№</div>
                    <div>ФИО</div>
                    <div>Активен до</div>
                    <div>Стоимость</div>
                    <div>Оплачено</div>
                    <div>Осталось</div>
                    <div>Оплата до</div>
                    <div></div>
                </div>
                <div class="card-table-footer">
                    <div></div>
                    <div class="sum">Сумма:</div>
                    <div></div>
                    <div class="sum-number1"></div>
                    <div class="sum-number2" style="color: var(--green);"></div>
                    <div class="sum-number3" style="color: var(--red);"></div>
                    <div></div>
                    <div></div>
                </div>
            </div>`;
        block.append(card);

        return card;
    }

    // Изменение имени группы через иконку
    document.addEventListener("click", async e => {
        const btn = e.target.closest(".edit-title");
        if (!btn) return;

        const card = btn.closest(".card");
        const cardTitle = card.querySelector(".card-header-left-title");

        const data = await ModalAbonements("Изменить группу", { Имя: cardTitle.textContent.trim() });
        if (!data) return;

        cardTitle.textContent = data.Имя;
        saveCardTitle(card)
    });

    // Удаление группы
    document.addEventListener("click", async (e) => {
        const btn = e.target.closest(".delete-gro");
        if (!btn) return;

        const card = btn.closest(".card");
        const cardTitle = card.querySelector(".card-header-left-title").textContent.trim() || "без названия";

        const block = document.querySelector(".block");
        const items = card.querySelectorAll(".card-table-item");

        if (items.length >= 1) {
            if (await Modal(
                "Удалить группу нельзя!",
                "Сначала удалите всех учеников из группы!",
                "Понятно"
            )) { }
        } else {
            if (await Modal(
                "Удалить группу?",
                `Вы действительно хотите удалить "<b>${cardTitle}</b>"?`,
                "Да",
                "Нет"
            )) {
                card.remove();
                block.querySelectorAll(".card").forEach((card, index) => {
                    card.dataset.idCard = index + 1;
                });
                saveCards()
            }
        }
    });





    // Сохранение карточки целиком
    function saveCard(card) {
        setDoc(doc(db, "Педагоги", getUser(), "Абонементы", String(card.dataset.idCard)), {
            Название: card.querySelector(".card-header-left-title").textContent.trim() || "",
            Ученики: [...card.querySelectorAll(".card-table-item")].map(item => ({
                Имя: item.querySelector(".fio").textContent.trim() || "",
                АктивенДо: item.querySelector(".date1").value,
                Стоимость: +item.querySelector(".number1").value || 0,
                Оплачено: +item.querySelector(".number2").value || 0,
                ОплатаДо: item.querySelector(".date2").value
            }))
        }, { merge: true });
    }

    // Сохранение всех карточек
    async function saveCards() {
        const cardsRef = collection(db, "Педагоги", getUser(), "Абонементы");

        const snap = await getDocs(cardsRef);
        await Promise.all(snap.docs.map(d => deleteDoc(doc(cardsRef, d.id))));

        document.querySelectorAll(".block:first-child .card").forEach(card => {
            setDoc(doc(cardsRef, String(card.dataset.idCard)), {
                Название: card.querySelector(".card-header-left-title").textContent.trim(),
                Ученики: [...card.querySelectorAll(".card-table-item")].map(item => ({
                    Имя: item.querySelector(".fio").textContent.trim(),
                    АктивенДо: item.querySelector(".date1").value,
                    Стоимость: +item.querySelector(".number1").value || 0,
                    Оплачено: +item.querySelector(".number2").value || 0,
                    ОплатаДо: item.querySelector(".date2").value
                }))
            });
        });
    }

    // Сохранение названия группы
    function saveCardTitle(card) {
        setDoc(doc(db, "Педагоги", getUser(), "Абонементы", String(card.dataset.idCard)), {
            Название: card.querySelector(".card-header-left-title").textContent.trim()
        }, { merge: true });
    }





    // Загрузка абонементов из базы
    async function loadAbonements() {
        const snapshot = await getDocs(collection(db, "Педагоги", getUser(), "Абонементы"));

        snapshot.forEach(doc => {
            const группа = doc.data();

            const card = createCard(+doc.id);
            card.querySelector(".card-header-left-title").textContent = группа.Название || "";

            (группа.Ученики || []).forEach((ученик, j) => {
                const item = createItem(card, j + 1);

                item.querySelector(".fio").textContent = ученик.Имя || "";
                item.querySelector(".date1").value = ученик.АктивенДо || "";
                item.querySelector(".number1").value = ученик.Стоимость || "";
                item.querySelector(".number2").value = ученик.Оплачено || "";
                item.querySelector(".number3").value =
                    (ученик.Стоимость || 0) - (ученик.Оплачено || 0) || "";
                item.querySelector(".date2").value = ученик.ОплатаДо || "";
            });
        });

        colorDate();
        total();
        updateCardCounts()
    }

    document.querySelector(".stat").addEventListener("click", () => {
        const user = localStorage.getItem("User");
        location.href = user
            ? `/statistics/?user=${user}`
            : "/statistics/login.html";
    });



    // Сворачивание групп и абонементов на телефоне
    const isMobile = () => window.matchMedia("(max-width: 480px)").matches;

    document.addEventListener("click", e => {
        if (!isMobile()) return;

        const card = e.target.closest(".card");
        if (!card) return;

        const item = e.target.closest(".card-table-item");
        if (item) {
            if (e.target.closest("button")) return;

            card.querySelectorAll(".card-table-item.open").forEach(r => {
                if (r !== item) r.classList.remove("open");
            });

            if (e.target.closest("input")) {
                item.classList.add("open");
            } else {
                item.classList.toggle("open");
            }
            return;
        }

        if (e.target.closest("button, input")) return;

        const block = document.querySelector(".block")
        block.querySelectorAll(".card").forEach(c => {
            if (c !== card) {
                c.classList.remove("open");
                c.querySelectorAll(".card-table-item.open").forEach(r => r.classList.remove("open"));
            }
        });

        const wasOpen = card.classList.contains("open");
        card.classList.toggle("open");
        if (wasOpen) {
            card.querySelectorAll(".card-table-item.open").forEach(r => r.classList.remove("open"));
        }
    });





    function total() {
        calcNumber();
        calcCard();
        calcTotal();
    }


    // Загрузчик
    const loader = document.querySelector("#loader");

    function loading(promise) {
        loading.pending = (loading.pending || 0) + 1;
        promise.then(() => {
            loading.pending--;
            if (!loading.pending) setTimeout(() => loader.style.display = "none", 500);
        }).catch(() => { });
    }

    loading(loadAbonements());
}