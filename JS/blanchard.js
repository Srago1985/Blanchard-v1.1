const getSearchElements = () => ({
    input: document.querySelector('.header__search-input'),
    mobileIcon: document.querySelector('.header__search-pic320'),
    search: document.querySelector('.header__search'),
    icon: document.querySelector('.header__search-pic'),
    button: document.querySelector('.header__search-button'),
    close: document.querySelector('.header__search-close'),
});

const setSearchState = (isOpen) => {
    const { input, mobileIcon, search, icon, button, close } = getSearchElements();

    if (!input || !mobileIcon || !search || !icon || !button) {
        return;
    }

    input.classList.toggle('show', isOpen);
    mobileIcon.classList.toggle('show', isOpen);
    search.classList.toggle('open', isOpen);
    icon.classList.toggle('close', isOpen);
    button.classList.toggle('show', isOpen);

    if (close && document.documentElement.clientWidth < 993) {
        close.classList.toggle('show', isOpen);
    }
};

const resetSearch = () => {
    const { input } = getSearchElements();

    if (input) {
        input.value = '';
    }
};

const header2Menus = document.querySelectorAll('.header2__menu-container');
const header2Heads = document.querySelectorAll('.header2__item-title');
let openHeader2Menu = null;

const closeHeader2Menus = () => {
    header2Menus.forEach((menu) => menu.classList.remove('header2__menu-container--open'));
    header2Heads.forEach((item) => item.classList.remove('header2__item-title--open'));
    openHeader2Menu = null;
};

const handleHeader2MenuClick = (target) => {
    const headBtn = target.closest('.header2__item-title');

    if (openHeader2Menu && (target === openHeader2Menu || openHeader2Menu.contains(target))) {
        return;
    }

    if (!headBtn) {
        closeHeader2Menus();
        return;
    }

    const index = Array.from(header2Heads).indexOf(headBtn);

    if (index === -1) {
        return;
    }

    const menuToToggle = header2Menus[index];
    const shouldOpen = menuToToggle && !menuToToggle.classList.contains('header2__menu-container--open');

    closeHeader2Menus();

    if (shouldOpen) {
        menuToToggle.classList.add('header2__menu-container--open');
        headBtn.classList.add('header2__item-title--open');
        openHeader2Menu = menuToToggle;
    }
};

const changeHidden = () => {
    document.querySelectorAll('.events__card-hidden').forEach((element) => element.classList.toggle('hidden'));
};

const changeText = () => {
    const more = document.querySelector('.events__btn');

    if (!more) {
        return;
    }

    more.classList.toggle('turn');
    more.textContent = more.classList.contains('turn') ? 'Свернуть' : 'Все события';
};

const toggleClass = (selector, className) => {
    const element = document.querySelector(selector);

    if (element) {
        element.classList.toggle(className);
    }
};

const smoothScroll = (selector) => {
    const element = document.querySelector(selector);

    if (element) {
        window.scrollTo({
            top: element.offsetTop,
            behavior: 'smooth'
        });
    }
};

document.addEventListener('click', (event) => {
    handleHeader2MenuClick(event.target);

    const searchToggle = event.target.closest('.header__search-pic');
    const searchClose = event.target.closest('.header__search-close');

    if (searchToggle) {
        const { search } = getSearchElements();
        setSearchState(!search?.classList.contains('open'));
        return;
    }

    if (searchClose) {
        setSearchState(false);
        resetSearch();
        return;
    }

    if (!event.target.closest('.header__search')) {
        setSearchState(false);
    }

    const eventsButton = event.target.closest('.events__btn');
    if (eventsButton) {
        const wasExpanded = eventsButton.classList.contains('turn');
        changeHidden();
        changeText();

        if (wasExpanded) {
            smoothScroll('.events');
        }
    }

    if (event.target.closest('.js-check-heading')) {
        toggleClass('.js-check-heading', 'is-active');
    }

    const anchor = event.target.closest('a[href^="#"]');
    if (anchor) {
        const href = anchor.getAttribute('href');

        if (href && href !== '#') {
            event.preventDefault();
            smoothScroll(href);
        }
    }

    if (event.target.closest('.hero__subscribe')) {
        smoothScroll('.contacts');
    }
});
