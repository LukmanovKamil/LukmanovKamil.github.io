import { Modal } from "/assets/components/modal.js";
import { toPng } from 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.13/+esm';

// Подключение к базе
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
    getFirestore,
    collection,
    doc,
    setDoc,
    getDoc,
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
const roles = ["admin"];

// Запись в local
const setUser = user => localStorage.setItem("User", user);
const getUser = () => localStorage.getItem("User");
const setRole = role => localStorage.setItem("Role", role);
const getRole = () => localStorage.getItem("Role");
const clearUser = () => {
    localStorage.removeItem("User");
    localStorage.removeItem("Role");
    location.replace("/statistics/login.html");
};

// Режим просмотра: страница открыта с ?user=логин
const viewUser = new URLSearchParams(location.search).get('user') || '';
const viewTeacher = teachers.find(t => t.user === viewUser) || null;
// педагог — только свой режим, админ — свой или чей-то конкретный
const viewMode = Boolean(viewTeacher) &&
    (getRole() === 'teacher' || getRole() === 'admin');

// Проверка перенаправления
const loginPage = () =>
    location.pathname === "/" ||
    location.pathname.endsWith("/statistics/login.html");

if (loginPage()) {
    // уже вошедший педагог всегда попадает в свой режим просмотра
    if (getUser() && getRole() === "teacher") {
        location.replace(`/statistics/?user=${getUser()}`);
    } else if (getUser() && roles.includes(getRole())) {
        location.replace("/statistics");
    }
} else {
    // педагог уже в своём режиме просмотра — оставляем на месте
    const onOwnView = getRole() === "teacher" && viewTeacher && viewTeacher.user === getUser();

    if (!onOwnView && (!getUser() || !roles.includes(getRole()))) {
        if (getRole() === "teacher") {
            // педагог на общей странице? — сразу в его собственный режим
            location.replace(`/statistics/?user=${getUser()}`);
        } else {
            // гость — на логин, запомнив, чью статистику хотели посмотреть
            const query = viewTeacher ? `?user=${viewTeacher.user}` : "";
            location.replace("/statistics/login.html" + query);
        }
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

        if (!user.admin && !user.teacher) {
            document.querySelector(".error").classList.add("active");
            document.querySelector(".error").textContent = "Доступ запрещён";
            return;
        }

        setUser(user.user);
        // Role — старшая роль: есть админ, значит админ
        setRole(user.admin ? "admin" : "teacher");

        if (user.admin) {
            location.replace("/statistics");
        } else {
            // педагог без админки — всегда только своя статистика
            location.replace(`/statistics/?user=${user.user}`);
        }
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
    const resultName = ["Учеников", "Стоимость", "Оплачено", "Осталось", "Доход", "Расход"];
    const expenseName = ["Налог", "Аренда", "Процент", "Вода", "Ремонт"];

    // Поиск нужных мест
    const sections = document.querySelectorAll('section');
    const navigateTeachers = document.querySelector('.navigate-teachers');
    const cardTeacher = sections[1]?.querySelectorAll('.card')[0];
    const cardResults = sections[1]?.querySelectorAll('.card')[1];
    const cardExpenses = sections[1]?.querySelectorAll('.card')[2];

    // Индекс педагога в режиме просмотра
    const viewIdx = viewTeacher ? teachers.indexOf(viewTeacher) : -1;

    // Режим просмотра: прячем шапку и навигацию по педагогам,
    // подсвечиваем своего и красим заголовки в его цвет
    if (viewMode) {
        document.body.classList.add("view");

        sections[0].querySelectorAll('.card-header-left-title').forEach(title => {
            title.style.color = viewTeacher.color;
        });

        // шапку прячем прямо из JS — CSS-правило больше не нужно
        // document.querySelector('header')?.style.setProperty('display', 'none');
        // полку с месяцами (Общее / Сентябрь / ...) — это первый блок
        document.querySelector('.block')?.style.setProperty('display', 'none');
        // блок навигации по педагогам — спрятать целиком
        navigateTeachers.parentElement.style.display = 'none';
    }












    // Генерация педагогов в навигации
    teachers.forEach(teacher => {
        const teacherName = document.createElement('div');

        teacherName.className = 'navigate-teacher';
        teacherName.textContent = teacher.name;
        teacherName.style.background = teacher.color;

        // в режиме просмотра подсвечиваем своего педагога —
        // раньше это не срабатывало: навигация ещё не была сгенерирована
        if (viewMode) {
            [...navigateTeachers.querySelectorAll('.navigate-teacher')]
                .find(div => div.textContent === viewTeacher.name)
                ?.classList.add('active');
        }


        navigateTeachers.appendChild(teacherName);
    });

    // Генерация имен педагогов в карточке
    teachers.forEach(teacher => {
        const item = document.createElement("div");
        item.className = "card-table-item";

        const teacherName = document.createElement("div");
        teacherName.className = "teacher";
        teacherName.textContent = teacher.name;
        teacherName.style.background = teacher.color;

        item.append(teacherName);
        cardTeacher.querySelector(".card-table-footer").before(item);
    });

    // Генерация ячеек итоги
    teachers.forEach(() => {
        const item = document.createElement("div");
        item.className = "card-table-item";

        item.innerHTML = `
    <input type="number" readonly>
    <input type="number" readonly>
    <input type="number" readonly>
    <input type="number" readonly>
    <input type="number" readonly>
    <input type="number" readonly>
    `;

        cardResults.querySelector(".card-table-footer").before(item);
    });

    // Генерация ячеек расходы
    teachers.forEach(() => {
        const item = document.createElement("div");
        item.className = "card-table-item";

        item.innerHTML = `
    <input type="number" readonly>
    <input type="number" readonly>
    <input type="number" readonly>
    <input type="number" readonly>
    <input type="number" readonly>
    `;

        cardExpenses.querySelector(".card-table-footer").before(item);
    });





    // Переключение навигации месяцев
    sections[1].style.display = 'none';

    document.querySelector('.block').addEventListener('click', e => {
        const div = e.target.closest('.navigate div');
        if (!div) return;

        document.querySelector('.navigate .active')?.classList.remove('active');
        div.classList.add('active');

        if (div === document.querySelector('.navigate div')) {
            sections[0].style.display = '';
            sections[1].style.display = 'none';
            navigateTeachers.querySelector('.active')?.classList.remove('active');
            sections[0].querySelectorAll('.card-header-left-title').forEach(title => {
                title.style.color = '';
            });
        } else {
            sections[0].style.display = 'none';
            sections[1].style.display = '';
            sections[1].querySelector('.card-header-left-title').textContent = div.textContent;
            fillMonths(div.textContent);
        }
    });

    // Переключение навигации педагогов
    navigateTeachers.addEventListener('click', e => {
        const div = e.target.closest('.navigate-teacher');
        if (!div) return;

        if (div.classList.contains('active')) {
            div.classList.remove('active');
            sections[0].querySelectorAll('.card-header-left-title').forEach(title => {
                title.style.color = '';
            });
            return;
        }

        navigateTeachers.querySelector('.active')?.classList.remove('active');
        div.classList.add('active');

        const teacher = teachers.find(t => t.name === div.textContent);
        sections[0].querySelectorAll('.card-header-left-title').forEach(title => {
            title.style.color = teacher.color;
        });
    });


    // Расчёт снимка педагога из live-базы
    async function calcMonth(user) {
        const teacher = (await getDoc(doc(db, "Педагоги", user))).data() || {};

        const абонемент = teacher.Цена || 0;
        const аренда = teacher.Аренда || 0;
        const вода = teacher.Вода || 0;
        const ремонт = teacher.Ремонт || 0;
        const налогПроцент = (teacher.Налог || 0) / 100;
        const процентПроцент = (teacher.Процент || 0) / 100;

        let учеников = 0;
        let стоимость = 0;
        let оплачено = 0;
        let осталось = 0;

        const snapshot = await getDocs(collection(db, "Педагоги", user, "Абонементы"));
        snapshot.forEach(docSnap => {
            (docSnap.data().Ученики || []).forEach(ученик => {
                учеников++;
                стоимость += ученик.Стоимость || 0;
                оплачено += ученик.Оплачено || 0;
                осталось += (ученик.Стоимость || 0) - (ученик.Оплачено || 0);
            });
        });

        const налог = Math.round(оплачено * налогПроцент);
        const процент = учеников * абонемент * процентПроцент;
        const расход = налог + аренда + процент + вода + ремонт;
        const доход = оплачено - расход;

        return {
            Учеников: учеников,
            Стоимость: стоимость,
            Оплачено: оплачено,
            Осталось: осталось,
            Доход: доход,
            Расход: расход,
            Налог: налог,
            Аренда: аренда,
            Процент: процент,
            Вода: вода,
            Ремонт: ремонт
        };
    }


    document.addEventListener("click", async e => {
        if (viewMode) return; // в режиме просмотра сохранять нельзя
        const teacherName = e.target.closest(".teacher");
        if (!teacherName) return;

        const teacher = teachers.find(t => t.name === teacherName.textContent);
        if (!teacher) return;

        const month = sections[1].querySelector(".card-header-left-title").textContent;

        if (!await Modal(
            "Сохранить статистику?",
            `Вы действительно хотите сохранить "<b>${teacher.name}</b>" за <b>${month}</b>?`,
            "Сохранить",
            "Отмена"
        )) return;

        const save = await calcMonth(teacher.user);
        await setDoc(doc(db, "Главное", "Статистика", month, teacher.user), save);
        fillMonths(month);
    });




    async function fillMonths(month) {
        const saved = await getDocs(collection(db, "Главное", "Статистика", month));

        const data = {};
        saved.forEach(docSnap => data[docSnap.id] = docSnap.data());

        const resultRows = cardResults.querySelectorAll(".card-table-item");
        const expenseRows = cardExpenses.querySelectorAll(".card-table-item");

        teachers.forEach((teacher, i) => {
            const stats = data[teacher.user] || {};

            // в режиме просмотра чужие строки прячем и вообще не заполняем
            if (viewMode && teacher.user !== viewUser) {
                resultRows[i].style.display = 'none';
                expenseRows[i].style.display = 'none';
                return;
            }

            resultRows[i].querySelectorAll("input").forEach((input, j) => {
                input.value = stats[resultName[j]] ?? 0;
            });
            expenseRows[i].querySelectorAll("input").forEach((input, j) => {
                input.value = stats[expenseName[j]] ?? 0;
            });
        });
        calcCard(cardResults);
        calcCard(cardExpenses);
        updateRings();
        updateLines();
    }

    // Подсчет сумм в карточке
    function calcCard(card) {
        const rows = card.querySelectorAll(".card-table-item");
        const footerDivs = card.querySelectorAll(".card-table-footer div");

        footerDivs.forEach((footerDiv, j) => {
            let sum = 0;

            rows.forEach(row => {
                sum += Number(row.querySelectorAll("input")[j]?.value) || 0;
            });

            footerDiv.textContent = sum;
        });
    }

    // Кнопка «Скачать» — снимок того, что сейчас на экране
    const snapshotButton = document.querySelector('.snapshot');

    snapshotButton.addEventListener('click', async () => {
        // общая вкладка → только диаграммы, месяц → карточки + диаграммы
        const isCommon = sections[0].style.display !== 'none';
        const target = isCommon ? sections[0] : sections[1];

        // html-to-image видит только атрибуты, а не input.value — дублируем
        const inputs = target.querySelectorAll('input');
        inputs.forEach(input => input.setAttribute('value', input.value));

        await document.fonts.ready;

        // градиенты и тени колец живут в отдельном скрытом svg — на время снимка
        // переносим его внутрь снимаемого узла, иначе на PNG они потеряются
        const defsSvg = updateRings.defsSvg;
        const defsParent = defsSvg?.parentNode;
        if (defsSvg) target.appendChild(defsSvg);

        const targetBg = getComputedStyle(target).backgroundColor;
        const bodyBg = getComputedStyle(document.body).backgroundColor;
        const backgroundColor = targetBg === 'rgba(0, 0, 0, 0)' ? bodyBg : targetBg;

        try {
            // отступ вокруг снимка — как паддинг у main, чтобы карточки не липли к краю PNG
            const pad = parseFloat(getComputedStyle(document.querySelector('main')).paddingTop) || 30;

            const rect = target.getBoundingClientRect();
            const dataUrl = await toPng(target, {
                pixelRatio: 2,
                backgroundColor,
                style: {
                    padding: `${pad}px`,
                    boxSizing: 'border-box',
                },
                width: Math.round(rect.width + pad * 2),
                height: Math.round(rect.height + pad * 2),
            });

            // имя файла: на месяце — месяц, на общей — имя активного педагога, иначе «Общая»
            const name = isCommon
                ? navigateTeachers.querySelector('.active')?.textContent || 'Общая'
                : sections[1].querySelector('.card-header-left-title').textContent;


            const link = document.createElement('a');
            link.download = `${name}.png`;
            link.href = dataUrl;
            link.click();
        } finally {
            // возвращаем svg с defs на место и снимаем дублирующие атрибуты
            if (defsSvg && defsParent) defsParent.appendChild(defsSvg);
            inputs.forEach(input => input.removeAttribute('value'));
        }
    });





    // ===== КРУГОВЫЕ ДИАГРАММЫ (черновик) =====

    function updateRings() {
        if (viewMode) return; // в режиме просмотра кольца не рисуем
        const NS = 'http://www.w3.org/2000/svg';
        const el = (tag, attrs = {}, parent) => {
            const node = document.createElementNS(NS, tag);
            for (const key in attrs) node.setAttribute(key, attrs[key]);
            if (parent) parent.appendChild(node);
            return node;
        };

        const затемнить = (цвет, k) => {
            const n = parseInt(цвет.slice(1), 16);
            return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255]
                .map(v => Math.round(v * k).toString(16).padStart(2, '0')).join('');
        };

        const point = (cx, cy, r, a) => {
            const rad = a * Math.PI / 180;
            return [cx + Math.cos(rad) * r, cy + Math.sin(rad) * r];
        };

        const petal = (cx, cy, innerR, outerR, start, end) => {
            const gap = 1.1, corner = 9;
            start += gap / 2; end -= gap / 2;
            const ca = corner / outerR * 180 / Math.PI;
            const [x1, y1] = point(cx, cy, innerR, start);
            const [x2, y2] = point(cx, cy, outerR - corner, start);
            const [x3, y3] = point(cx, cy, outerR, start);
            const [x4, y4] = point(cx, cy, outerR, start + ca);
            const [x5, y5] = point(cx, cy, outerR, end - ca);
            const [x6, y6] = point(cx, cy, outerR, end);
            const [x7, y7] = point(cx, cy, outerR - corner, end);
            const [x8, y8] = point(cx, cy, innerR, end);
            const large = end - start > 180 ? 1 : 0;
            return `M ${x1} ${y1} L ${x2} ${y2} Q ${x3} ${y3} ${x4} ${y4}`
                + ` A ${outerR} ${outerR} 0 ${large} 1 ${x5} ${y5} Q ${x6} ${y6} ${x7} ${y7}`
                + ` L ${x8} ${y8} A ${innerR} ${innerR} 0 0 0 ${x1} ${y1} Z`;
        };

        if (!updateRings.defs) {
            const holder = el('svg', { width: 0, height: 0 }, document.body);
            const defs = el('defs', {}, holder);
            const filter = el('filter', { id: 'ringShadow', x: '-40%', y: '-40%', width: '180%', height: '190%' }, defs);
            el('feDropShadow', { dx: 0, dy: 7, stdDeviation: 7, 'flood-color': '#263b50', 'flood-opacity': 0.22 }, filter);

            const center = el('linearGradient', { id: 'ringCenter', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, defs);
            el('stop', { offset: '0%', 'stop-color': '#ffffff' }, center);
            el('stop', { offset: '100%', 'stop-color': '#e5edf5' }, center);

            teachers.forEach((t, i) => {
                const цвет = t.color || '#5b87c5';
                const grad = el('linearGradient', { id: 'ringGrad-' + i, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, defs);
                el('stop', { offset: '0%', 'stop-color': цвет }, grad);
                el('stop', { offset: '100%', 'stop-color': затемнить(цвет, 0.72) }, grad);
            });

            updateRings.defs = true;
            updateRings.defsSvg = holder; // <-- добавить (holder — тот самый svg с width: 0)

        }

        const read = card => {
            const rows = [...card.querySelectorAll('.card-table-item')];
            return j => rows.map(row => Number(row.querySelectorAll('input')[j]?.value) || 0);
        };
        const итоги = read(cardResults), расходы = read(cardExpenses);

        const metrics = [
            ['Ученики', итоги(0)], ['Стоимость', итоги(1)], ['Оплачено', итоги(2)],
            ['Осталось', итоги(3)], ['Доход', итоги(4)], ['Расход', итоги(5)],
            ['Налог', расходы(0)], ['Аренда', расходы(1)], ['Процент', расходы(2)],
        ];

        const draw = (container, values) => {
            container.innerHTML = '';

            const data = teachers.map((t, i) => ({
                idx: i,
                name: t.name,
                color: t.color || '#5b87c5',
                value: Math.max(0, values[i] || 0),
            })).sort((a, b) => b.value - a.value);

            const total = data.reduce((s, d) => s + d.value, 0);

            const cx = 600, cy = 480, innerR = 60, maxR = 380, minR = 185;
            const step = 270 / data.length;
            const maxValue = Math.max(...data.map(d => d.value), 0);
            const animStep = data.length > 1 ? 1400 / (data.length - 1) : 0;
            const groups = [];
            const hoverFast = 'opacity .18s ease';

            const hoverScale = 1.06;

            const setFocus = (active, on) => {
                data.forEach(d => {
                    const hot = on && d === active;
                    d.pathEl.style.transform = hot
                        ? `translate(${cx}px, ${cy}px) scale(${hoverScale}) translate(${-cx}px, ${-cy}px)`
                        : '';
                    d.pathEl.style.filter = on && !hot ? 'grayscale(1)' : '';
                    d.textG.style.transform = hot
                        ? `translate(${d.tx}px, ${d.ty}px) rotate(${d.rot}deg) scale(${hoverScale})`
                        : `translate(${d.tx}px, ${d.ty}px) rotate(${d.rot}deg)`;
                    d.textG.style.opacity = on && !hot ? '0.35' : '';
                    d.legG.style.opacity = on && !hot ? '0.3' : '';
                });
            };

            const svg = el('svg', { preserveAspectRatio: 'xMidYMid meet' }, container);
            svg.style.cssText = 'width:100%;height:auto;display:block';

            let prevR = Infinity;
            data.forEach((d, i) => {
                const middle = 180 + (i + 0.5) * step;
                const outerR = i === 0 ? maxR
                    : i === data.length - 1 ? minR
                        : Math.max(minR, Math.min(minR + (maxValue ? d.value / maxValue : 0) * (maxR - minR), prevR - 5));
                d.middle = middle;
                d.outerR = outerR;
                prevR = outerR;

                const g = el('g', {}, svg);
                const path = el('path', {
                    d: petal(cx, cy, innerR, outerR, middle - step / 2, middle + step / 2),
                    fill: `url(#ringGrad-${d.idx})`,
                    stroke: '#ffffff', 'stroke-width': 2, 'stroke-linejoin': 'round',
                }, g);
                d.pathEl = path;
                d.petalD = path.getAttribute('d');
                path.style.transition = 'transform .18s ease, filter .18s ease';
                g.style.opacity = 0;
                g.style.transition = `opacity .6s ease ${i * animStep}ms`;
                groups.push(g);
            });

            const inset = 16;
            data.forEach((d, i) => {
                const [x, y] = point(cx, cy, d.outerR - inset, d.middle);
                let rot = d.middle - 180;
                if (rot > 90) rot -= 180;
                if (rot < -90) rot += 180;
                const anchor = d.middle <= 270 ? 'start' : 'end';
                d.tx = x; d.ty = y; d.rot = rot;

                const g = el('g', {}, svg);
                g.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
                g.style.transition = `opacity .6s ease ${i * animStep}ms, transform .18s ease, opacity .18s ease`;
                g.style.pointerEvents = 'none';

                const value = el('text', { x: 0, y: -9, 'text-anchor': anchor, 'font-size': 27, 'font-weight': 700, fill: '#ffffff' }, g);
                value.textContent = d.value;

                const label = el('text', { x: 0, y: 14, 'text-anchor': anchor, 'font-size': 13, fill: '#ffffff' }, g);
                label.textContent = d.name;

                const percent = el('text', { x: 0, y: 33, 'text-anchor': anchor, 'font-size': 19, 'font-weight': 500, fill: '#ffffff' }, g);
                percent.textContent = total ? Math.round(d.value / total * 100) + '%' : '0%';

                d.textG = g;
                g.style.opacity = 0;
                groups.push(g);
            });

            const dotX = 560, startY = cy + innerR + 20, gapY = 40;
            const barRight = dotX - 28, barH = 28;
            const barLeft = cx - maxR;
            const barMaxW = barRight - barLeft;

            const divY = startY - 46;
            const divider = el('line', {
                x1: barLeft, y1: divY, x2: barRight, y2: divY,
                stroke: 'var(--grey)', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.25,
            }, svg);

            data.forEach((d, i) => {
                const y = startY + i * gapY;
                const ratio = maxValue ? d.value / maxValue : 0;
                const width = barMaxW * ratio;
                const g = el('g', {}, svg);
                d.legG = g;
                g.style.transition = `opacity .6s ease ${i * animStep}ms, opacity .18s ease`;
                g.style.cursor = 'pointer';

                if (width > 0) {
                    // ИЗМЕНЕНИЕ: opacity 0.35 вместо 0.16 — полоски стали заметно ярче
                    el('rect', {
                        x: barRight - width, y: y - barH / 2, width, height: barH,
                        rx: barH / 2, fill: d.color, opacity: 0.35,
                    }, g);
                }

                const label = el('text', { x: barRight - 14, y: y + 7, 'text-anchor': 'end', 'font-size': 20 }, g);
                label.style.fill = 'var(--grey)';
                label.textContent = d.name;
                el('circle', { cx: dotX, cy: y, r: 6, fill: d.color }, g);
                // зона наведения на всю высоту строки — убирает промежутки между педагогами
                const hitTop = i === 0 ? divY + 1 : y - gapY / 2;
                el('rect', {
                    x: barLeft, y: hitTop,
                    width: dotX - barLeft + 12, height: (y + gapY / 2) - hitTop,
                    fill: 'none', 'pointer-events': 'all',
                }, g);

                g.addEventListener('mouseenter', () => setFocus(d, true));
                g.addEventListener('mouseleave', () => setFocus(d, false));

                g.style.opacity = 0;
                groups.push(g);
            });

            const centerCircle = el('circle', { cx, cy, r: innerR, fill: 'url(#ringCenter)', filter: 'url(#ringShadow)' }, svg);
            centerCircle.style.pointerEvents = 'none';

            const totalText = el('text', {
                x: cx, y: cy, 'text-anchor': 'middle', 'dominant-baseline': 'central',
                'font-size': String(total).length <= 4 ? 26 : String(total).length <= 6 ? 20 : 16,
                'font-weight': 700, fill: 'var(--grey)',
            }, svg);
            totalText.textContent = total;
            totalText.style.fill = 'var(--grey)';
            totalText.style.pointerEvents = 'none';
            groups.push(totalText);

            data.forEach(d => {
                const hit = el('path', {
                    d: d.petalD,
                    fill: 'none', stroke: 'none',
                    'pointer-events': 'all', cursor: 'pointer',
                }, svg);
                hit.addEventListener('mouseenter', () => setFocus(d, true));
                hit.addEventListener('mouseleave', () => setFocus(d, false));
            });

            divider.style.opacity = 0;
            divider.style.transition = 'opacity .6s ease';
            groups.unshift(divider);
            requestAnimationFrame(() => groups.forEach(g => g.style.opacity = 1));

            setTimeout(() => {
                groups.forEach(g => g.style.transition = hoverFast);
            }, 600 + (data.length - 1) * animStep + 50);

            const legendBottom = startY + (data.length - 1) * gapY + barH / 2;
            const bottom = Math.max(cy + data[data.length - 1].outerR, legendBottom);
            svg.setAttribute('viewBox', [
                cx - maxR,
                cy - maxR,
                maxR * 2,
                bottom - (cy - maxR),
            ].join(' '));
        };

        metrics.forEach(([, values], k) => {
            draw(document.getElementById('table-ring-' + (k + 1)), values);
        });
    }




















    // ===== ЛИНЕЙНЫЕ ДИАГРАММЫ ОБЩЕЙ ВКЛАДКИ =====
    // Одна функция: читает базу по всем месяцам, строит девять графиков
    // и следит за переключением педагогов.
    // Без выбранного педагога — сумма всех за каждый месяц, цвет var(--purple-light).
    // С выбранным — его данные, его цвет во всём графике и в заголовках карточек.

    async function updateLines() {

        // рисуем только когда общая вкладка видна: в скрытом контейнере
        // getComputedTextLength() измеряет неверно, и таблички ломаются
        if (sections[0].style.display === 'none') return;

        // ждём шрифты, чтобы ширина цифр измерилась по настоящему шрифту
        await document.fonts.ready;

        // --- константы ---
        const NS = 'http://www.w3.org/2000/svg';
        const lineMonths = ["Сентябрь", "Октябрь", "Ноябрь", "Декабрь", "Январь", "Февраль", "Март", "Апрель", "Май"];
        const lineKeys = [
            "Учеников", "Стоимость", "Оплачено", "Осталось", "Доход", "Расход",
            "Налог", "Аренда", "Процент"
        ];

        const el = (tag, attrs = {}, parent) => {
            const node = document.createElementNS(NS, tag);
            for (const key in attrs) node.setAttribute(key, attrs[key]);
            if (parent) parent.appendChild(node);
            return node;
        };

        const ease = t => t < 0.5
            ? 4 * t * t * t
            : 1 - Math.pow(-2 * t + 2, 3) / 2;

        // --- данные из базы: месяц -> { user: снимок педагога } ---
        const perMonth = await Promise.all(lineMonths.map(async month => {
            const snapshot = await getDocs(collection(db, "Главное", "Статистика", month));
            const per = {};
            snapshot.forEach(docSnap => per[docSnap.id] = docSnap.data());
            return per;
        }));

        // --- активный педагог из навигации, если выбран ---
        const activeDiv = navigateTeachers.querySelector('.active');
        const teacher = activeDiv && teachers.find(t => t.name === activeDiv.textContent);
        // базовый цвет — CSS-переменная, цвет педагога — его hex.
        // Оба идут через style.*, потому что в SVG-атрибуты var() писать нельзя
        const цвет = teacher ? (teacher.color || 'var(--purple-light)') : 'var(--purple-light)';

        // заголовки карточек общей вкладки — под цвет активного педагога
        sections[0].querySelectorAll('.card-header-left-title').forEach(title => {
            title.style.color = teacher ? цвет : '';
        });

        // --- колонка значений по месяцам ---
        const column = key => perMonth.map(per => teacher
            ? Number(per[teacher.user]?.[key]) || 0
            : teachers.reduce((s, t) => s + (Number(per[t.user]?.[key]) || 0), 0));

        // --- отрисовка одного графика ---
        const draw = (container, values) => {
            container.innerHTML = '';

            const uid = container.id.replace(/\D/g, '');
            // отрицательные значения в диаграмме невозможны — прижимаем к нулю
            const data = values.map((value, i) => ({
                label: lineMonths[i],
                value: Math.max(0, Number(value) || 0)
            }));

            const W = 630, H = 300;
            const pad = { top: 40, bottom: 40, right: 40, left: 40 };
            const innerH = H - pad.top - pad.bottom;
            const innerW = W - pad.left - pad.right;
            const max = Math.max(...data.map(d => d.value)) || 1;
            const floorY = H - pad.bottom;
            const zeroGap = 10;
            const baseY = floorY - zeroGap;
            const monthsGap = 30;

            // точки
            const points = data.map((d, i) => ({
                x: pad.left + i * (innerW / (lineMonths.length - 1)),
                y: baseY - (d.value / max) * (innerH - zeroGap),
            }));

            const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet' }, container);
            svg.style.cssText = 'width:100%;height:auto;display:block';

            const ledge = 40;
            const extL = points[0].x - ledge;
            const extR = points[points.length - 1].x + ledge;

            // сглаженная кривая: кубические Безье между соседними точками
            let waveD = `M ${extL} ${points[0].y} L ${points[0].x} ${points[0].y}`;
            for (let i = 1; i < points.length; i++) {
                const prev = points[i - 1], p = points[i];
                const cx = (prev.x + p.x) / 2;
                waveD += ` C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
            }
            waveD += ` L ${extR} ${points[points.length - 1].y}`;

            // --- defs: градиент заливки, свечение линии, шторки анимации ---
            const defs = el('defs', {}, svg);

            const grad = el('linearGradient', { id: 'lineGrad-' + uid, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
            // цвет через style — var() в атрибуте stop-color не работает
            const gradTop = el('stop', { offset: '0%', 'stop-opacity': 0.4 }, grad);
            gradTop.style.stopColor = цвет;
            const gradBottom = el('stop', { offset: '100%', 'stop-opacity': 0 }, grad);
            gradBottom.style.stopColor = цвет;

            const glow = el('filter', { id: 'lineGlow-' + uid, x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
            el('feGaussianBlur', { stdDeviation: 4 }, glow);
            const merge = el('feMerge', {}, glow);
            el('feMergeNode', {}, merge);
            el('feMergeNode', { in: 'SourceGraphic' }, merge);

            const makeCurtain = id => {
                const clip = el('clipPath', { id }, defs);
                return el('rect', { x: extL, y: 0, width: 0, height: H }, clip);
            };
            const areaCurtain = makeCurtain('lineAreaClip-' + uid);
            const avgCurtain = makeCurtain('lineAvgClip-' + uid);

            // --- заливка под линией ---
            el('path', {
                d: waveD + ` L ${extR} ${baseY} L ${extL} ${baseY} Z`,
                fill: `url(#lineGrad-${uid})`,
                'clip-path': `url(#lineAreaClip-${uid})`,
            }, svg);

            // --- белые вертикали от точек к полу ---
            const guides = points.map(p => {
                const guide = el('line', {
                    x1: p.x, y1: p.y, x2: p.x, y2: floorY,
                    stroke: '#ffffff', 'stroke-width': 1,
                }, svg);
                guide.style.opacity = '0';
                guide.style.transition = 'opacity .25s';
                return guide;
            });

            // --- линия графика ---
            const path = el('path', {
                d: waveD,
                fill: 'none',
                'stroke-width': 2.5,
                'stroke-linejoin': 'round',
                'stroke-linecap': 'round',
                filter: `url(#lineGlow-${uid})`,
            }, svg);
            path.style.stroke = цвет;

            // --- точки, таблички со значениями, месяцы ---
            // табличка вставляется ПЕРЕД текстом значения — цифра поверх плашки
            const dotEls = [];
            points.forEach((p, i) => {
                const dot = el('circle', {
                    cx: p.x, cy: p.y, r: 4.5,
                    fill: '#ffffff', 'stroke-width': 2,
                }, svg);
                dot.style.stroke = цвет;
                dot.style.opacity = '0';
                dot.style.transition = 'opacity .25s';

                const value = el('text', {
                    x: p.x, y: p.y - 15, 'text-anchor': 'middle',
                    'font-size': 13, 'font-weight': 700,
                }, svg);
                value.style.fill = цвет;
                value.textContent = data[i].value;
                value.style.opacity = '0';
                value.style.transition = 'opacity .25s';

                const textW = value.getComputedTextLength();
                const badge = el('rect', {
                    x: p.x - (textW / 2 + 7), y: p.y - 16 - 14,
                    width: textW + 14, height: 20, rx: 10,
                    fill: '#ffffff', 'stroke-width': 1.5,
                }, svg);
                badge.style.stroke = цвет;
                badge.style.opacity = '0';
                badge.style.transition = 'opacity .25s';
                svg.insertBefore(badge, value); // цифра поверх таблички

                dotEls.push([badge, value, dot]);
            });

            const monthEls = points.map((p, i) => {
                const label = el('text', {
                    x: p.x, y: floorY + monthsGap, 'text-anchor': 'middle',
                    'font-size': 15,
                }, svg);
                label.style.fill = цвет;
                label.textContent = lineMonths[i];
                label.style.opacity = '0';
                label.style.transition = 'opacity .25s';
                return label;
            });

            // --- пол с месяцами ---
            const floor = el('line', {
                x1: extL, y1: floorY, x2: extR, y2: floorY,
                'stroke-width': 1,
            }, svg);
            floor.style.stroke = цвет;
            const floorLen = Math.ceil(extR - extL);
            floor.setAttribute('stroke-dasharray', String(floorLen));
            floor.setAttribute('stroke-dashoffset', String(floorLen));

            // --- среднее значение: только реальные месяцы, нули (будущее) не участвуют ---
            const real = data.filter(d => d.value > 0);
            const avg = real.length
                ? real.reduce((s, d) => s + d.value, 0) / real.length
                : 0;
            const avgY = baseY - (avg / max) * (innerH - zeroGap);

            const avgLine = el('line', {
                x1: extL, y1: avgY, x2: extR, y2: avgY,
                'stroke-width': 1, 'stroke-dasharray': '10 10',
                'clip-path': `url(#lineAvgClip-${uid})`,
            }, svg);
            avgLine.style.stroke = 'var(--grey)';
            avgLine.style.opacity = '0';

            // среднее — под линией графика, но над белыми вертикалями
            svg.insertBefore(avgLine, path);

            // среднее — в правую часть хидера карточки, всегда серое
            const card = container.closest('.card');
            const valueEl = card && card.querySelector('.card-header-right-value');
            if (valueEl) {
                valueEl.textContent = String(Math.round(avg));
                valueEl.style.transition = 'none';
                valueEl.style.opacity = '0';
                void valueEl.offsetWidth;
                valueEl.style.transition = 'opacity 0.3s';
            }

            // --- наведение: активная точка с табличкой чуть увеличивается,
            // остальные точки, вертикали и месяцы тускнеют; увёл курсор — всё вернулось ---
            const hoverScale = 1.15;

            const setFocus = (active, on) => {
                points.forEach((p, k) => {
                    if (!shown[k]) return; // точка ещё не проявилась анимацией — не трогаем

                    const [badge, value, dot] = dotEls[k];
                    const hot = on && k === active;
                    const dim = on && !hot;

                    badge.style.opacity = dim ? '0.3' : '1';
                    value.style.opacity = dim ? '0.3' : '1';
                    dot.style.opacity = dim ? '0.3' : '1';
                    guides[k].style.opacity = dim ? '0.3' : '1';
                    monthEls[k].style.opacity = dim ? '0.3' : '1';

                    if (hot) {
                        // растут вокруг центра таблички — цифра и плашка вместе
                        badge.style.transformBox = 'view-box';
                        badge.style.transformOrigin = `${p.x}px ${p.y - 6}px`;
                        value.style.transformBox = 'view-box';
                        value.style.transformOrigin = `${p.x}px ${p.y - 6}px`;
                        dot.style.transformBox = 'view-box';
                        dot.style.transformOrigin = `${p.x}px ${p.y - 6}px`;
                        badge.style.transform = `scale(${hoverScale})`;
                        value.style.transform = `scale(${hoverScale})`;
                        dot.style.transform = `scale(${hoverScale})`;
                    } else {
                        badge.style.transform = '';
                        value.style.transform = '';
                        dot.style.transform = '';
                    }
                });
            };

            dotEls.forEach((els, k) => {
                const [badge, value, dot] = els;
                [badge, value, dot].forEach(el => {
                    el.style.transition = 'opacity .25s, transform .18s ease';
                    el.style.cursor = 'pointer';
                    el.addEventListener('mouseenter', () => setFocus(k, true));
                    el.addEventListener('mouseleave', () => setFocus(k, false));
                });
            });

            // колонки наведения по месяцам: сплошные зоны без промежутков,
            // ловят мышь по всей высоте графика — от верха до самих месяцев
            const stepX = innerW / (lineMonths.length - 1);
            points.forEach((p, k) => {
                const left = k === 0 ? 0 : p.x - stepX / 2;
                const right = k === lineMonths.length - 1 ? W : p.x + stepX / 2;
                const zone = el('rect', {
                    x: left, y: 0,
                    width: right - left, height: floorY + monthsGap,
                    fill: 'none', 'pointer-events': 'all',
                }, svg);
                zone.style.cursor = 'pointer';
                zone.addEventListener('mouseenter', () => setFocus(k, true));
                zone.addEventListener('mouseleave', () => setFocus(k, false));
            });



            // --- анимация ---
            const lineDur = 2000, avgDur = 1000;
            const len = path.getTotalLength();
            path.setAttribute('stroke-dasharray', String(Math.ceil(len)));
            path.setAttribute('stroke-dashoffset', String(len));

            const shown = data.map(() => false);
            let phase = 'line';
            const start = performance.now();
            let avgStart = 0;

            const showDot = k => {
                shown[k] = true;
                dotEls[k].forEach(e => e.style.opacity = '1');
                guides[k].style.opacity = '1';
                monthEls[k].style.opacity = '1';
            };

            function frame(now) {
                if (phase === 'line') {
                    const t = Math.max((now - start) / lineDur, 0);
                    const e = ease(Math.min(t, 1));
                    const drawn = len * e;

                    path.setAttribute('stroke-dashoffset', String(len - drawn));
                    areaCurtain.setAttribute('width', String((extR - extL) * e));

                    const tip = path.getPointAtLength(drawn);
                    points.forEach((p, k) => {
                        if (!shown[k] && tip.x >= p.x) showDot(k);
                    });

                    const drawnX = Math.max(Math.min(tip.x, extR), extL) - extL;
                    floor.setAttribute('stroke-dashoffset', String(floorLen - drawnX));

                    if (t >= 1) {
                        shown.forEach((s, k) => { if (!s) showDot(k); });
                        path.setAttribute('stroke-dashoffset', '0');
                        floor.setAttribute('stroke-dashoffset', '0');
                        phase = 'avg';
                        avgStart = now;
                    }
                } else if (phase === 'avg') {
                    avgLine.style.opacity = '1';
                    const t = Math.min((now - avgStart) / avgDur, 1);
                    avgCurtain.setAttribute('width', String((extR - extL) * ease(t)));
                    if (t >= 1) {
                        if (valueEl) valueEl.style.opacity = '1';
                        phase = 'done';
                    }
                }
                if (phase !== 'done') requestAnimationFrame(frame);
            }
            requestAnimationFrame(frame);
        };

        // --- отрисовка всех девяти графиков ---
        lineKeys.forEach((key, k) => {
            draw(document.getElementById('table-line-' + (k + 1)), column(key));
        });
    }


    // Клик по педагогу: твой слушатель успевает поставить active раньше —
    // этот добавлен позже и видит уже актуальное состояние.
    // На скрытой вкладке updateLines выйдет по охране и ничего не испортит
    navigateTeachers.addEventListener('click', () => updateLines());

    // Возврат на «Общую»: твой слушатель уже переключил вкладки, этот добавлен
    // позже и видит актуальное состояние — дорисовываем графики заново
    document.querySelector('.block').addEventListener('click', e => {
        if (e.target.closest('.navigate div')?.textContent === 'Общая') updateLines();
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

    loading(updateLines());
}