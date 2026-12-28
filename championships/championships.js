import { Modal, ModalChampionships } from "/assets/components/modal.js";

// Подключение к базе
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
    getFirestore,
    collection,
    doc,
    setDoc,
    addDoc,
    deleteDoc,
    getDocs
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
    location.replace("/championships/login.html");
};

// Проверка перенаправления
const loginPage = () =>
    location.pathname === "/" ||
    location.pathname.endsWith("/championships/login.html");

if (loginPage()) {
    if (getUser() && roles.includes(getRole())) {
        location.replace("/championships");
    }
} else {
    if (!getUser() || !roles.includes(getRole())) {
        location.replace("/championships/login.html");
    }
}

if (getRole() === "teacher") {
    document.body.classList.add("teachers");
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
        location.replace("/championships");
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
    const months = ["Января", "Февраля", "Марта", "Апреля", "Мая", "Июня", "Июля", "Августа", "Сентября", "Октября", "Ноября", "Декабря"];



    function fillRow(row, item) {
        row.querySelector(".name").textContent = item.Имя;
        row.querySelector(".city").textContent = item.Город;
        row.querySelector(".date").textContent = formatDate(item.Дата);
        applyDateClass(row.querySelector(".date"), item.Дата);

        const linkCell = row.querySelector(".link");
        linkCell.replaceChildren();

        if (item.Ссылка) {
            const link = document.createElement("a");
            link.href = item.Ссылка;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = item.Ссылка;
            linkCell.append(link);
        }
    }


    function buildRow(item) {
        const row = document.createElement("div");
        row.className = "card-table-item";
        row.item = item;
        row.innerHTML = `
        <div class="name"></div>
        <div class="city"></div>
        <div class="date"></div>
        <div class="link"></div>
        <div class="buttons">
            <button class="edit-champ"><img src="/assets/icons/edit.png"></button>
            <button class="delete-champ"><img src="/assets/icons/delete.png"></button>
        </div>`;
        fillRow(row, item);
        return row;
    }

    function formatDate(value) {
        if (!value) return "";
        const d = new Date(value);
        return isNaN(d) ? value : `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    }


    document.addEventListener("click", async (e) => {

        // --- Добавление ---
        if (e.target.closest(".add-champ")) {
            const data = await ModalChampionships();
            if (!data) return;

            await saveChamp(null, data);
            loadChamps();
            return;
        }

        // --- Редактирование ---
        const editBtn = e.target.closest(".edit-champ");
        if (editBtn) {
            const row = editBtn.closest(".card-table-item");

            const result = await ModalChampionships(row.item);
            if (!result) return;

            await saveChamp(row.item.id, result);
            loadChamps();
            return;
        }

        // --- Удаление ---
        const delBtn = e.target.closest(".delete-champ");
        if (delBtn) {
            const row = delBtn.closest(".card-table-item");
            const name = row.item.Имя || "без названия";

            if (await Modal(
                "Удалить чемпионат?",
                `Вы действительно хотите удалить "<b>${name}</b>"?`,
                "Да",
                "Нет"
            )) {
                await deleteDoc(doc(collection(db, "Чемпионаты"), row.item.id));
                loadChamps();
            }
            return;
        }
    });




    // Загрузка чемпионатов
    async function loadChamps() {
        const snap = await getDocs(collection(db, "Чемпионаты"));
        const addChamp = document.querySelector(".add-champ");
        if (!addChamp) return;

        addChamp.parentNode.querySelectorAll(".card-table-item").forEach(row => row.remove());

        const items = snap.docs.map(d => ({ ...d.data(), id: d.id }));
        sortChamps(items).forEach(item =>
            addChamp.before(buildRow(item))
        );
    }


    // Сохранение чемпионата
    async function saveChamp(id, champ) {
        if (id) {
            await setDoc(doc(collection(db, "Чемпионаты"), id), champ);
        } else {
            await addDoc(collection(db, "Чемпионаты"), champ);
        }
    }












    function sortChamps(items) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return items.sort((a, b) => {
            const dateA = a.Дата ? new Date(a.Дата + "T00:00:00") : null;
            const dateB = b.Дата ? new Date(b.Дата + "T00:00:00") : null;

            const pastA = !dateA || dateA < today;
            const pastB = !dateB || dateB < today;

            if (pastA !== pastB) return pastA ? 1 : -1;

            return dateA - dateB;
        });
    }

    function applyDateClass(cell, dateString) {
        cell.classList.remove("orange", "green", "red");
        if (!dateString) return;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const champDate = new Date(dateString + "T00:00:00");

        if (champDate < today) {
            cell.classList.add("red");
        } else {
            const diffDays = Math.round((champDate - today) / (24 * 60 * 60 * 1000));
            cell.classList.add(diffDays <= 30 ? "orange" : "green");
        }
    }


    // Клик повсей ячейки дат
    document.addEventListener("click", e => {
        const input = e.target.closest('input[type="date"]');
        if (!input) return;
        if (window.matchMedia("(hover: none)").matches) return;
        input.showPicker?.();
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

    loading(loadChamps());
}