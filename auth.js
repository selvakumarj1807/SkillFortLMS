document.querySelectorAll('[data-password-toggle]').forEach(button => {
    button.addEventListener('click', () => {
        const input = button.parentElement.querySelector('input');
        const showPassword = input.type === 'password';
        input.type = showPassword ? 'text' : 'password';
        button.textContent = showPassword ? 'Hide' : 'Show';
        button.setAttribute('aria-label', `${showPassword ? 'Hide' : 'Show'} password`);
        button.setAttribute('aria-pressed', String(showPassword));
    });
});

document.querySelectorAll('[data-auth-form]').forEach(form => {
    const message = form.closest('.auth-panel-inner').querySelector('[data-auth-message]');
    const password = form.elements.password;
    const confirmation = form.elements.confirmPassword;

    if (confirmation) {
        const validatePasswordMatch = () => {
            confirmation.setCustomValidity(
                confirmation.value && confirmation.value !== password.value
                    ? 'Passwords do not match.'
                    : ''
            );
        };
        password.addEventListener('input', validatePasswordMatch);
        confirmation.addEventListener('input', validatePasswordMatch);
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        message.textContent = form.dataset.authForm === 'register'
            ? 'Account creation is not connected to an authentication service yet.'
            : 'Sign-in is not connected to an authentication service yet.';
    });
});

document.querySelectorAll('[data-google-signin]').forEach(button => {
    button.addEventListener('click', () => {
        const message = button.closest('.auth-panel-inner').querySelector('[data-auth-message]');
        message.textContent = 'Google sign-in needs an OAuth client ID and server-side token verification before it can authenticate.';
    });
});
