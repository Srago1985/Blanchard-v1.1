import Toastify from 'toastify-js';
import * as JustValidateLib from './just-validate.min.js';

const JustValidate = JustValidateLib.default || JustValidateLib.JustValidate || window.JustValidate;
const form = document.querySelector('#form');

const showNotification = (text, backgroundColor) => {
    Toastify({
        text,
        duration: 5000,
        close: true,
        position: 'left',
        stopOnFocus: true,
        style: {
            background: backgroundColor,
        },
    }).showToast();
};

if (form && JustValidate) {
    const submitButton = form.querySelector('[type="submit"]');
    const validation = new JustValidate(form, {
        errorFieldCssClass: 'is-invalid',
        errorFieldStyle: {
            border: '1px solid red',
        },
        errorLabelCssClass: 'is-label-invalid',
        errorLabelStyle: {
            color: 'red',
        },
        focusInvalidField: true,
        lockForm: true,
    });

    validation
        .addField('#name', [
            {
                rule: 'required',
                errorMessage: 'Введите имя',
            },
            {
                rule: 'customRegexp',
                value: /^[A-zА-яЁё_ ]+$/i,
                errorMessage: 'Недопустимый формат',
            },
        ])
        .addField('#phone', [
            {
                rule: 'required',
                errorMessage: 'Введите телефон',
            },
            {
                rule: 'customRegexp',
                value: /^((8|\+7)[\- ]?)?(\(?\d{3}\)?[\- ]?)?[\d\- ]{7,10}$/,
                errorMessage: 'Номер телефона должен состоять из 10 цифр'
            },
        ])
        .onSuccess(async (event) => {
            event.preventDefault();

            if (submitButton) {
                submitButton.disabled = true;
            }

            try {
                const response = await fetch('https://formspree.io/f/xbjwjjdz', {
                    method: 'POST',
                    body: new FormData(form),
                    headers: {
                        Accept: 'application/json'
                    }
                });

                if (!response.ok) {
                    throw new Error(`Form submission failed with status ${response.status}`);
                }

                form.reset();
                showNotification('Заявка успешно отправлена!', '#9d5cd0');
            } catch (error) {
                console.error('Failed to submit the contact form', error);
                showNotification('Не удалось отправить заявку. Попробуйте ещё раз.', '#b00020');
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                }
            }
        });
}
