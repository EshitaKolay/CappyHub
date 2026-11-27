/* =========================================
   CAPPYHUB LOGIN / REGISTER
========================================= */


/* =========================
   ELEMENTS
========================= */

const loginContainer =
    document.getElementById("login-container");

const registerContainer =
    document.getElementById("register-container");


const showRegister =
    document.getElementById("show-register");

const showLogin =
    document.getElementById("show-login");


const loginForm =
    document.getElementById("login-form");

const registerForm =
    document.getElementById("register-form");


const infoMessage =
    document.getElementById("info-message");

const messageTitle =
    document.getElementById("message-title");

const messageText =
    document.getElementById("message-text");


const passwordRules =
    document.getElementById("password-rules");


/* =========================
   PASSWORD INPUT
========================= */

const registerPassword =
    document.getElementById("register-password");


/* =========================
   SHOW LOGIN
========================= */

function showLoginForm() {

    loginContainer.classList.remove("hidden");

    registerContainer.classList.add("hidden");

    passwordRules.classList.remove("show");


    setMessage(
        "Welcome Back!",
        "Login to continue to CappyHub.",
        "info"
    );

}


/* =========================
   SHOW REGISTER
========================= */

function showRegisterForm() {

    loginContainer.classList.add("hidden");

    registerContainer.classList.remove("hidden");

    passwordRules.classList.add("show");


    setMessage(
        "Create your account",
        "Enter your details to get started with CappyHub.",
        "info"
    );

}


showRegister.addEventListener(
    "click",
    showRegisterForm
);


showLogin.addEventListener(
    "click",
    showLoginForm
);


/* =========================
   MESSAGE FUNCTION
========================= */

function setMessage(
    title,
    message,
    type = "info"
) {

    messageTitle.textContent = title;

    messageText.textContent = message;


    infoMessage.classList.remove(
        "error",
        "success"
    );


    if (type === "error") {

        infoMessage.classList.add("error");

    }


    if (type === "success") {

        infoMessage.classList.add("success");

    }

}


/* =========================
   PASSWORD RULES
========================= */

function checkPasswordRules(password) {

    const rules = {

        length:
            password.length >= 8,

        uppercase:
            /[A-Z]/.test(password),

        lowercase:
            /[a-z]/.test(password),

        number:
            /[0-9]/.test(password),

        special:
            /[^A-Za-z0-9]/.test(password)

    };


    updateRule(
        "rule-length",
        rules.length
    );


    updateRule(
        "rule-uppercase",
        rules.uppercase
    );


    updateRule(
        "rule-lowercase",
        rules.lowercase
    );


    updateRule(
        "rule-number",
        rules.number
    );


    updateRule(
        "rule-special",
        rules.special
    );


    return (
        rules.length &&
        rules.uppercase &&
        rules.lowercase &&
        rules.number &&
        rules.special
    );

}


/* =========================
   UPDATE RULE
========================= */

function updateRule(
    id,
    valid
) {

    const rule =
        document.getElementById(id);


    rule.classList.remove(
        "valid",
        "invalid"
    );


    if (valid) {

        rule.classList.add("valid");

    }
    else {

        rule.classList.add("invalid");

    }

}


registerPassword.addEventListener(
    "input",
    () => {

        checkPasswordRules(
            registerPassword.value
        );

    }
);


/* =========================
   PASSWORD SHOW / HIDE
========================= */

document
    .querySelectorAll(".password-toggle")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const targetId =
                    button.dataset.target;


                const input =
                    document.getElementById(
                        targetId
                    );


                const icon =
                    button.querySelector("i");


                if (
                    input.type === "password"
                ) {

                    input.type = "text";


                    icon.classList.remove(
                        "fa-eye"
                    );

                    icon.classList.add(
                        "fa-eye-slash"
                    );

                    button.setAttribute(
                        "aria-label",
                        "Hide password"
                    );

                }
                else {

                    input.type = "password";


                    icon.classList.remove(
                        "fa-eye-slash"
                    );

                    icon.classList.add(
                        "fa-eye"
                    );

                    button.setAttribute(
                        "aria-label",
                        "Show password"
                    );

                }

            }
        );

    });


/* =========================
   LOGIN
========================= */

loginForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const identifier =
            document
                .getElementById(
                    "login-identifier"
                )
                .value
                .trim();


        const password =
            document
                .getElementById(
                    "login-password"
                )
                .value;


        if (!identifier || !password) {

            setMessage(
                "Missing information",
                "Please enter your email or username and password.",
                "error"
            );

            return;

        }


        const button =
            loginForm.querySelector(
                ".auth-button"
            );


        button.disabled = true;


        try {

            const response =
                await fetch(
                    "/api/login",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({
                                identifier,
                                password
                            })
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                setMessage(
                    "Login failed",
                    data.message ||
                    "Invalid email/username or password.",
                    "error"
                );

                return;

            }


            setMessage(
                "Login successful",
                "Welcome back! Redirecting...",
                "success"
            );


            setTimeout(
                () => {

                    window.location.href =
                        "/dashboard.html";

                },
                700
            );


        }
        catch (error) {

            console.error(error);


            setMessage(
                "Connection error",
                "Unable to connect to the server. Please try again.",
                "error"
            );

        }
        finally {

            button.disabled = false;

        }

    }
);


/* =========================
   REGISTER
========================= */

registerForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();


        const email =
            document
                .getElementById(
                    "register-email"
                )
                .value
                .trim();


        const username =
            document
                .getElementById(
                    "register-username"
                )
                .value
                .trim();


        const password =
            document
                .getElementById(
                    "register-password"
                )
                .value;


        /* EMAIL */

        if (!email) {

            setMessage(
                "Email required",
                "Please enter your email address.",
                "error"
            );

            return;

        }


        /* USERNAME */

        if (!username) {

            setMessage(
                "Username required",
                "Please enter a username.",
                "error"
            );

            return;

        }


        /* USERNAME LENGTH */

        if (
            username.length < 3
        ) {

            setMessage(
                "Invalid username",
                "Username must contain at least 3 characters.",
                "error"
            );

            return;

        }


        /* PASSWORD */

        if (
            !checkPasswordRules(password)
        ) {

            setMessage(
                "Invalid password",
                "Please satisfy all the password requirements shown below.",
                "error"
            );

            passwordRules.classList.add(
                "show"
            );

            return;

        }


        const button =
            registerForm.querySelector(
                ".auth-button"
            );


        button.disabled = true;


        try {

            const response =
                await fetch(
                    "/api/register",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({
                                email,
                                username,
                                password
                            })
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                setMessage(
                    "Account could not be created",
                    data.message ||
                    "Unable to create your account.",
                    "error"
                );

                return;

            }


            setMessage(
                "Account created!",
                "Your account was created successfully. Please login.",
                "success"
            );


            registerForm.reset();


            checkPasswordRules("");


            setTimeout(
                () => {

                    showLoginForm();

                    document
                        .getElementById(
                            "login-identifier"
                        )
                        .value = email;

                },
                900
            );


        }
        catch (error) {

            console.error(error);


            setMessage(
                "Connection error",
                "Unable to connect to the server. Please try again.",
                "error"
            );

        }
        finally {

            button.disabled = false;

        }

    }
);