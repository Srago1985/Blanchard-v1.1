class Modal {
    constructor(options) {
        const defaultOptions = {
            isOpen: () => {},
            isClose: () => {},
        };

        this.options = Object.assign(defaultOptions, options);
        this.modal = document.querySelector('.modal');
        this.speed = 300;
        this.animation = 'fade';
        this.isOpen = false;
        this.modalContainer = null;
        this.previousActiveElement = null;
        this.fixBlocks = document.querySelectorAll('.fix-block');
        this.focusElements = [
            'a[href]',
            'input:not([disabled])',
            'button:not([disabled])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            '[tabindex]:not([tabindex="-1"])'
        ];
        this.events();
    }

    events() {
        if (!this.modal) {
            return;
        }

        document.addEventListener('click', (event) => {
            const clickedElement = event.target.closest('[data-btn]');

            if (clickedElement) {
                this.openFromTrigger(clickedElement);
                return;
            }

            if (event.target.closest('.modal__close')) {
                this.close();
            }
        });

        document.addEventListener('keydown', (event) => {
            const trigger = event.target.closest('[data-btn]');

            if (trigger && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                this.openFromTrigger(trigger);
                return;
            }

            if (!this.isOpen) {
                return;
            }

            if (event.key === 'Escape') {
                event.preventDefault();
                this.close();
                return;
            }

            if (event.key === 'Tab') {
                this.focusCatch(event);
            }
        });

        this.modal.addEventListener('click', (event) => {
            if (!event.target.closest('.modal__container') && this.isOpen) {
                this.close();
            }
        });
    }

    openFromTrigger(trigger) {
        const target = trigger.dataset.btn;
        const container = document.querySelector(`[data-window="${target}"]`);

        if (!container) {
            return;
        }

        this.animation = trigger.dataset.animation || 'fade';
        this.speed = Number.parseInt(trigger.dataset.speed, 10) || 300;
        this.modalContainer = container;
        this.open();
    }

    open() {
        if (!this.modalContainer || this.isOpen) {
            return;
        }

        this.previousActiveElement = document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;

        this.modal.style.setProperty('--transition-time', `${this.speed / 1000}s`);
        this.modal.classList.add('is-open');
        this.modal.setAttribute('aria-hidden', 'false');
        this.disableScroll();

        this.modalContainer.classList.add('modal-open', this.animation);
        this.modalContainer.setAttribute('aria-hidden', 'false');
        this.isOpen = true;

        window.setTimeout(() => {
            if (!this.isOpen || !this.modalContainer) {
                return;
            }

            this.options.isOpen(this);
            this.modalContainer.classList.add('animate-open');
            this.focusTrap();
        }, this.speed);
    }

    close() {
        if (!this.modalContainer || !this.isOpen) {
            return;
        }

        const container = this.modalContainer;
        container.classList.remove('animate-open', this.animation, 'modal-open');
        container.setAttribute('aria-hidden', 'true');
        this.modal.classList.remove('is-open');
        this.modal.setAttribute('aria-hidden', 'true');

        this.enableScroll();
        this.options.isClose(this);
        this.isOpen = false;
        this.modalContainer = null;
        this.restoreFocus();
    }

    getFocusableElements() {
        if (!this.modalContainer) {
            return [];
        }

        return Array.from(this.modalContainer.querySelectorAll(this.focusElements))
            .filter((element) => !element.hasAttribute('hidden'));
    }

    focusCatch(event) {
        const focusable = this.getFocusableElements();

        if (!focusable.length) {
            event.preventDefault();
            return;
        }

        const firstElement = focusable[0];
        const lastElement = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
        }
    }

    focusTrap() {
        const [firstFocusableElement] = this.getFocusableElements();

        if (firstFocusableElement) {
            firstFocusableElement.focus();
        } else if (this.modalContainer) {
            this.modalContainer.setAttribute('tabindex', '-1');
            this.modalContainer.focus();
        }
    }

    restoreFocus() {
        if (this.previousActiveElement && document.contains(this.previousActiveElement)) {
            this.previousActiveElement.focus();
        }

        this.previousActiveElement = null;
    }

    disableScroll() {
        const pagePosition = window.scrollY;
        this.lockPadding();
        document.body.classList.add('disable-scroll');
        document.body.dataset.position = pagePosition;
        document.body.style.top = `-${pagePosition}px`;
    }

    enableScroll() {
        const pagePosition = Number.parseInt(document.body.dataset.position, 10) || 0;
        this.unlockPadding();
        document.body.style.top = 'auto';
        document.body.classList.remove('disable-scroll');
        window.scroll({ top: pagePosition, left: 0 });
        document.body.removeAttribute('data-position');
    }

    lockPadding() {
        const paddingOffset = `${window.innerWidth - document.body.offsetWidth}px`;

        this.fixBlocks.forEach((element) => {
            element.style.paddingRight = paddingOffset;
        });
        document.body.style.paddingRight = paddingOffset;
    }

    unlockPadding() {
        this.fixBlocks.forEach((element) => {
            element.style.paddingRight = '0px';
        });
        document.body.style.paddingRight = '0px';
    }
}

new Modal();
