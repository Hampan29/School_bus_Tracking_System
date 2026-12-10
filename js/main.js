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
