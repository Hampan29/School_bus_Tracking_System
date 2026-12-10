// Show or hide the dashboard menu on smaller screens.
const sidebar = document.querySelector("#parent-sidebar");
const sidebarToggle = document.querySelector(".sidebar-toggle");
const sidebarLinks = document.querySelectorAll(".parent-nav .sidebar-link");

function closeSidebar() {
    sidebar.classList.remove("is-open");
    sidebarToggle.setAttribute("aria-expanded", "false");
    sidebarToggle.setAttribute("aria-label", "Open dashboard menu");
}

if (sidebar && sidebarToggle) {
    sidebarToggle.addEventListener("click", function () {
        const menuIsOpen = sidebar.classList.toggle("is-open");
        sidebarToggle.setAttribute("aria-expanded", menuIsOpen);
        sidebarToggle.setAttribute(
            "aria-label",
            menuIsOpen ? "Close dashboard menu" : "Open dashboard menu"
        );
    });

    sidebarLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            sidebarLinks.forEach(function (menuLink) {
                menuLink.classList.remove("is-active");
                menuLink.removeAttribute("aria-current");
            });

            link.classList.add("is-active");
            link.setAttribute("aria-current", "page");
            closeSidebar();
        });
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeSidebar();
        }
    });
}
