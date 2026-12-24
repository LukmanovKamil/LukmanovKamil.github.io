// Модалка стандартная
export function Modal(title, subtitle, yes, no) {
    const body = document.body;

    const modal = document.createElement("div");
    modal.id = "modal";

    const modalCard = document.createElement("div");
    modalCard.id = "modal-card";

    const modalTitles = document.createElement("div");
    modalTitles.id = "modal-titles";

    const modalTitle = document.createElement("div");
    modalTitle.id = "modal-title";

    const modalSubtitle = document.createElement("div");
    modalSubtitle.id = "modal-subtitle";

    const modalButtons = document.createElement("div");
    modalButtons.id = "modal-buttons";

    const modalYes = document.createElement("button");
    modalYes.id = "modal-yes";

    const modalNo = document.createElement("button");
    modalNo.id = "modal-no";

    document.body.append(modal);

    modal.append(modalCard);
    modalCard.append(modalTitles, modalButtons);
    modalTitles.append(modalTitle, modalSubtitle);
    modalButtons.append(modalYes, modalNo);

    return new Promise((resolve) => {

        modalTitle.innerHTML = title;
        modalSubtitle.innerHTML = subtitle;
        modalYes.textContent = yes;

        if (no) {
            modalNo.textContent = no;
        } else {
            modalNo.style.display = "none";
        }

        modal.style.display = "flex";

        function close(result) {
            body.style.overflow = "";
            modal.style.display = "none";

            modal.onclick = null;
            modalYes.onclick = null;
            modalNo.onclick = null;

            modal.remove();

            resolve(result);
        }

        modalYes.onclick = () => close(true);
        modalNo.onclick = () => close(false);

        modal.onclick = (e) => {
            if (e.target === modal) close(false);
        };
    });
}





// Модалка для чемпионатов
export function ModalChampionships(data = {}) {
    const body = document.body;

    const modal = document.createElement("div");
    modal.id = "modal";

    const modalCard = document.createElement("div");
    modalCard.id = "modal-card";

    const modalTitles = document.createElement("div");
    modalTitles.id = "modal-titles";

    const modalTitle = document.createElement("div");
    modalTitle.id = "modal-title";
    modalTitle.textContent = data.Имя ? "Редактировать чемпионат" : "Новый чемпионат";
    modalTitles.append(modalTitle);

    const form = document.createElement("form");
    form.id = "modal-form";

    const inputName = document.createElement("input");
    inputName.type = "text";
    inputName.id = "modal-name";
    inputName.required = true;
    if (data.Имя) inputName.value = data.Имя;

    const labelName = document.createElement("label");
    labelName.htmlFor = "modal-name";
    labelName.textContent = "Название";

    const wrapName = document.createElement("div");
    wrapName.className = "modal-input";
    wrapName.append(inputName, labelName);

    const inputCity = document.createElement("input");
    inputCity.type = "text";
    inputCity.id = "modal-city";
    if (data.Город) inputCity.value = data.Город;

    const labelCity = document.createElement("label");
    labelCity.htmlFor = "modal-city";
    labelCity.textContent = "Город";

    const wrapCity = document.createElement("div");
    wrapCity.className = "modal-input";
    wrapCity.append(inputCity, labelCity);

    const inputDate = document.createElement("input");
    inputDate.type = "date";
    inputDate.id = "modal-date";
    if (data.Дата) inputDate.value = data.Дата;

    const labelDate = document.createElement("label");
    labelDate.htmlFor = "modal-date";
    labelDate.textContent = "Дата";

    const wrapDate = document.createElement("div");
    wrapDate.className = "modal-input";
    wrapDate.append(inputDate, labelDate);

    const inputLink = document.createElement("input");
    inputLink.type = "text";
    inputLink.id = "modal-link";
    if (data.Ссылка) inputLink.value = data.Ссылка;

    const labelLink = document.createElement("label");
    labelLink.htmlFor = "modal-link";
    labelLink.textContent = "Ссылка";

    const wrapLink = document.createElement("div");
    wrapLink.className = "modal-input";
    wrapLink.append(inputLink, labelLink);

    const modalButtons = document.createElement("div");
    modalButtons.id = "modal-buttons";

    const modalYes = document.createElement("button");
    modalYes.id = "modal-yes";
    modalYes.type = "submit";
    modalYes.setAttribute("form", "modal-form");
    modalYes.textContent = "Сохранить";

    const modalNo = document.createElement("button");
    modalNo.id = "modal-no";
    modalNo.type = "button";
    modalNo.textContent = "Отмена";

    form.append(wrapName, wrapCity, wrapDate, wrapLink);
    document.body.append(modal);
    modal.append(modalCard);
    modalCard.append(modalTitles, form, modalButtons);
    modalButtons.append(modalYes, modalNo);

    return new Promise((resolve) => {

        function close(result) {
            body.style.overflow = "";
            modal.remove();
            resolve(result);
        }

        modal.addEventListener("submit", (e) => {
            e.preventDefault();

            close({
                Имя: inputName.value.trim(),
                Город: inputCity.value.trim(),
                Дата: inputDate.value,
                Ссылка: inputLink.value.trim()
            });
        });

        modalNo.onclick = () => close(null);

        modal.onclick = (e) => {
            if (e.target === modal) close(null);
        };

        modal.style.display = "flex";
    });
}





// Модалка для абониментов
export function ModalAbonements(title = "Изменить", data = {}) {
    const body = document.body;

    const modal = document.createElement("div");
    modal.id = "modal";

    const modalCard = document.createElement("div");
    modalCard.id = "modal-card";

    const modalTitles = document.createElement("div");
    modalTitles.id = "modal-titles";

    const modalTitle = document.createElement("div");
    modalTitle.id = "modal-title";
    modalTitle.textContent = title;
    modalTitles.append(modalTitle);

    const form = document.createElement("form");
    form.id = "modal-form";

    const inputName = document.createElement("input");
    inputName.type = "text";
    inputName.id = "modal-fio";
    inputName.maxLength = 40;
    if (data.Имя) inputName.value = data.Имя;

    const labelName = document.createElement("label");
    labelName.htmlFor = "modal-fio";
    labelName.textContent = "Имя";

    const wrapName = document.createElement("div");
    wrapName.className = "modal-input";
    wrapName.append(inputName, labelName);

    const modalButtons = document.createElement("div");
    modalButtons.id = "modal-buttons";

    const modalYes = document.createElement("button");
    modalYes.id = "modal-yes";
    modalYes.type = "submit";
    modalYes.setAttribute("form", "modal-form");
    modalYes.textContent = "Сохранить";

    const modalNo = document.createElement("button");
    modalNo.id = "modal-no";
    modalNo.type = "button";
    modalNo.textContent = "Отмена";

    form.append(wrapName);
    document.body.append(modal);
    modal.append(modalCard);
    modalCard.append(modalTitles, form, modalButtons);
    modalButtons.append(modalYes, modalNo);

    return new Promise((resolve) => {

        function close(result) {
            body.style.overflow = "";
            modal.remove();
            resolve(result);
        }

        modal.addEventListener("submit", (e) => {
            e.preventDefault();

            close({
                Имя: inputName.value.trim()
            });
        });

        modalNo.onclick = () => close(null);

        modal.onclick = (e) => {
            if (e.target === modal) close(null);
        };

        modal.style.display = "flex";
    });
}
