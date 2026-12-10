// These pages will show the dashboard for the selected demo role.
const dashboardPages = {
    parent: "parent-dashboard.html",
    admin: "admin-dashboard.html",
    driver: "driver-dashboard.html"
};

const loginForm = document.querySelector("#login-form");
const usernameInput = document.querySelector("#username");
const passwordInput = document.querySelector("#password");
const roleSelect = document.querySelector("#role");
const loginMessage = document.querySelector("#login-message");

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!usernameInput.value.trim() || !passwordInput.value.trim()) {
        loginMessage.textContent = "Please enter an email or username and a password.";
        return;
    }

    const dashboardPage = dashboardPages[roleSelect.value];

    if (!dashboardPage) {
        loginMessage.textContent = "Please choose a role to continue.";
        return;
    }

    // This is a demo redirect only. The form does not check real credentials.
    localStorage.setItem("demoUserName", usernameInput.value.trim());
    window.location.href = dashboardPage;
});
