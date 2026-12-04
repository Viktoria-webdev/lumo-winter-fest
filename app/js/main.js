const hamburgerIcon = document.querySelector('.menu-mob__icon');

const hamburgerIconOff = document.querySelector('.menu-mob__icon-off');
const menuItems = document.querySelector('.menu-mob-list');

hamburgerIcon.addEventListener('click', function() {
    menuItems.classList.toggle('show');
});

hamburgerIconOff.addEventListener('click', function() {
    menuItems.classList.toggle('show');
});
