const data = await(await fetch('/assets/users.json')).json();
const users = data.users;
const teachers = users.filter(u => u.teacher);

const mainTitles = document.querySelector('.main-titles');

// Создание блок с педагогами
const directions = document.createElement('div');
directions.className = 'directions';
mainTitles.after(directions);

function createTeacherCards(teacher) {
    const teacherCard = document.createElement('div');
    teacherCard.className = 'teacher';

    // Генерация фото
    const teacherImg = document.createElement('div');
    teacherImg.className = 'teacher-img';

    const card1 = document.createElement('img');
    card1.src = teacher['card1'];
    teacherImg.appendChild(card1);

    const card2 = document.createElement('img');
    card2.src = teacher['card2'];
    teacherImg.appendChild(card2);

    // Генерация имен
    const teacherTitles = document.createElement('div');
    teacherTitles.className = 'teacher-titles';

    const direction = document.createElement('p');
    direction.innerHTML = 'Направление «<b>' + teacher['direction'] + '</b>»';
    teacherTitles.appendChild(direction);

    const name = document.createElement('p');
    name.textContent = teacher['name'];
    teacherTitles.appendChild(name);

    // Обработчик клика
    teacherCard.addEventListener('click', () => {
        // 1. Снимаем active со всех карточек
        const teacherCards = directions.querySelectorAll('.teacher');
        teacherCards.forEach(c => c.classList.remove('active'));

        // 2. Ставим active текущей
        teacherCard.classList.add('active');

        // 3. Рендерим инфо для этого педагога
        createTeacherInfo(teacher);

        // 4. Плавная прокрутка к блоку с инфо
        teacherInfo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    teacherCard.appendChild(teacherImg);
    teacherCard.appendChild(teacherTitles);
    return teacherCard;
}

// Рендер карточек-превью
teachers.forEach((teacher) => {
    const card = createTeacherCards(teacher);
    directions.appendChild(card);
});

// Создание блока с информацией
const teacherInfo = document.createElement('div');
teacherInfo.className = 'teacher-info';
directions.after(teacherInfo);

function createTeacherInfo(teacher) {
    teacherInfo.textContent = '';

    // 1. Верхняя картинка
    const infoImg = document.createElement('img');
    infoImg.src = teacher['info'];
    teacherInfo.appendChild(infoImg);

    // 2. Блок с именем и ссылкой
    const infoTitle = document.createElement('div');

    const teacherName = document.createElement('p');
    teacherName.className = 'teacher-name';
    teacherName.textContent = teacher['name'];
    infoTitle.appendChild(teacherName);

    const link = document.createElement('a');
    link.href = teacher['link1'];
    link.target = '_blank';
    infoTitle.appendChild(link);

    const teacherLink = document.createElement('p');
    teacherLink.className = 'teacher-link';
    teacherLink.textContent = 'личная страница в ВКонтакте';
    link.appendChild(teacherLink);

    teacherInfo.appendChild(infoTitle);

    // 3. Текстовые блоки
    const teacherText1 = document.createElement('p');
    teacherText1.className = 'teacher-text';
    teacherText1.textContent = teacher['text1'];
    teacherInfo.appendChild(teacherText1);

    const teacherText2 = document.createElement('p');
    teacherText2.className = 'teacher-text';
    teacherText2.textContent = teacher['text2'];
    teacherInfo.appendChild(teacherText2);

    const teacherText3 = document.createElement('p');
    teacherText3.className = 'teacher-text';
    teacherText3.textContent = teacher['text3'];
    teacherInfo.appendChild(teacherText3);

    // 4. Видео
    if (teacher['poster'] && teacher['video']) {
        const video = document.createElement('video');
        video.controls = true;
        video.poster = teacher['poster'];

        const source = document.createElement('source');
        source.src = teacher['video'];
        video.appendChild(source);

        source.addEventListener('error', () => video.remove());
        video.addEventListener('error', () => video.remove());

        teacherInfo.appendChild(video);
    }

    // 5. Текстовые блоки
    const teacherText4 = document.createElement('p');
    teacherText4.className = 'teacher-text';
    teacherText4.innerHTML = 'Прямо сейчас напишите мне слово «<b>ТАНЦЫ</b>» — и я поделюсь с вами секретом, как попасть ко мне на бесплатное занятие. <a target="_blank" href="' + (teacher['link1']) + '"><b>Вся магия — по этой ссылке!</b></a>';
    teacherInfo.appendChild(teacherText4);

    const teacherText5 = document.createElement('p');
    teacherText5.className = 'teacher-text';
    teacherText5.innerHTML = 'А ещё можно глянуть танцевальное видео педагога и ближе познакомиться с нами — <a target="_blank" href="' + (teacher['link2']) + '"><b>смотреть видео</b>!</a>';
    teacherInfo.appendChild(teacherText5);

    return teacherInfo;
}

const firstCard = directions.querySelector('.teacher');
firstCard.classList.add('active');
createTeacherInfo(teachers[0]);