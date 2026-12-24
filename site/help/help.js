const block = document.querySelectorAll(".help-title");

function help() {
    block.forEach(item => {
        item.classList.remove('active');
        item.nextElementSibling.classList.remove('active');
    });

    this.classList.add('active');
    this.nextElementSibling.classList.add('active');
}

block.forEach(item => item.addEventListener('click', help));