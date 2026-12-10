// Open and close the small-screen navigation menu.
const menuButton = document.querySelector(".menu-toggle");
const navigationMenu = document.querySelector("#main-menu");

if (menuButton && navigationMenu) {
    menuButton.addEventListener("click", function () {
        const menuIsOpen = navigationMenu.classList.toggle("is-open");
        menuButton.setAttribute("aria-expanded", menuIsOpen);
        menuButton.setAttribute(
            "aria-label",
            menuIsOpen ? "Close navigation menu" : "Open navigation menu"
        );
    });

    // Close the menu after choosing a section on a small screen.
    navigationMenu.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
            navigationMenu.classList.remove("is-open");
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open navigation menu");
        }
    });
}

// Keep the copyright year current without editing the page each year.
const yearElement = document.querySelector("#current-year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

// Show the name entered on the demo login page in the current dashboard.
const demoUserName = localStorage.getItem("demoUserName");

if (demoUserName) {
    const welcomeHeading = document.querySelector(
        "#parent-welcome-name, #admin-welcome-name, #driver-welcome-name"
    );
    const accountName = document.querySelector(
        "#parent-chip-name, #admin-chip-name, #driver-chip-name"
    );
    const accountAvatar = document.querySelector(
        "#parent-avatar, #admin-avatar, #driver-avatar"
    );

    if (welcomeHeading) {
        welcomeHeading.textContent = "Welcome, " + demoUserName;
    }

    if (accountName) {
        accountName.textContent = demoUserName;
    }

    if (accountAvatar) {
        const initials = demoUserName
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(function (namePart) {
                return namePart.charAt(0);
            })
            .join("")
            .toUpperCase();

        accountAvatar.textContent = initials || "U";
    }
}
