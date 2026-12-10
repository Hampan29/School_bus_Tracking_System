// Sample records shown when the admin page first opens.
let buses = [
    { id: 1, number: "SB-12", driver: "Ramesh Kumar", route: "Green Park Route", status: "On Route" },
    { id: 2, number: "SB-14", driver: "Sunil Das", route: "Lakeview Route", status: "Active" },
    { id: 3, number: "SB-18", driver: "Anita Roy", route: "Hillview Route", status: "Maintenance" }
];

let drivers = [
    { name: "Ramesh Kumar", phone: "+91 90000 12345", bus: "SB-12" },
    { name: "Sunil Das", phone: "+91 90000 23456", bus: "SB-14" },
    { name: "Anita Roy", phone: "+91 90000 34567", bus: "SB-18" }
];

let students = [
    { name: "Riya Sharma", className: "4-B", parent: "Meera Sharma", bus: "SB-12" },
    { name: "Kabir Mehta", className: "2-A", parent: "Rohan Mehta", bus: "SB-14" },
    { name: "Tara Nair", className: "5-C", parent: "Anjali Nair", bus: "SB-18" }
];

const routes = [
    { name: "Green Park Route", bus: "SB-12", stops: "Green Park Gate, City Library, Pine Avenue, Maple Apartments, Riverside School" },
    { name: "Lakeview Route", bus: "SB-14", stops: "Lakeview Road, Central Market, Oak Street, Riverside School" },
    { name: "Hillview Route", bus: "SB-18", stops: "Hillview Circle, Garden Lane, East Park, Riverside School" }
];

let nextBusId = 4;
let editingBusId = null;

const busForm = document.querySelector("#bus-form");
const busFormTitle = document.querySelector("#bus-form-title");
const busFormMessage = document.querySelector("#bus-form-message");
const busNumberInput = document.querySelector("#bus-number");
const busDriverInput = document.querySelector("#bus-driver");
const busRouteInput = document.querySelector("#bus-route");
const busStatusInput = document.querySelector("#bus-status");
const busTableBody = document.querySelector("#bus-table-body");
const driverForm = document.querySelector("#driver-form");
const studentForm = document.querySelector("#student-form");

function addTableCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.appendChild(cell);
    return cell;
}

function makeActionButton(label, className, bus) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.dataset.busId = bus.id;
    button.setAttribute("aria-label", label + " " + bus.number);
    return button;
}

function renderBuses() {
    busTableBody.replaceChildren();

    buses.forEach(function (bus) {
        const row = document.createElement("tr");
        const busCell = addTableCell(row, bus.number);
        busCell.classList.add("table-bus-number");
        addTableCell(row, bus.driver);
        addTableCell(row, bus.route);

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");
        statusBadge.className = "table-status status-" + bus.status.toLowerCase().replace(" ", "-");
        statusBadge.textContent = bus.status;
        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "table-actions";
        actions.appendChild(makeActionButton("Edit", "table-action edit-bus", bus));
        actions.appendChild(makeActionButton("Delete", "table-action delete-bus", bus));
        actionCell.appendChild(actions);
        row.appendChild(actionCell);
        busTableBody.appendChild(row);
    });

    document.querySelector("#bus-count").textContent = buses.length;
}

function renderDrivers() {
    const tableBody = document.querySelector("#driver-table-body");
    tableBody.replaceChildren();

    drivers.forEach(function (driver) {
        const row = document.createElement("tr");
        addTableCell(row, driver.name);
        addTableCell(row, driver.phone);
        addTableCell(row, driver.bus);
        tableBody.appendChild(row);
    });

    document.querySelector("#driver-count").textContent = drivers.length;
}

function renderStudents() {
    const tableBody = document.querySelector("#student-table-body");
    tableBody.replaceChildren();

    students.forEach(function (student) {
        const row = document.createElement("tr");
        addTableCell(row, student.name);
        addTableCell(row, student.className);
        addTableCell(row, student.parent);
        addTableCell(row, student.bus);
        tableBody.appendChild(row);
    });

    document.querySelector("#student-count").textContent = students.length;
}

function renderRoutes() {
    const tableBody = document.querySelector("#route-table-body");
    tableBody.replaceChildren();

    routes.forEach(function (route) {
        const row = document.createElement("tr");
        addTableCell(row, route.name);
        addTableCell(row, route.bus);
        addTableCell(row, route.stops);
        tableBody.appendChild(row);
    });

    document.querySelector("#route-count").textContent = routes.length;
}

function openBusForm(bus) {
    busForm.reset();
    busFormMessage.textContent = "";
    busForm.hidden = false;

    if (bus) {
        editingBusId = bus.id;
        busFormTitle.textContent = "Edit bus details";
        document.querySelector("#save-bus-button").textContent = "Save Changes";
        busNumberInput.value = bus.number;
        busDriverInput.value = bus.driver;
        busRouteInput.value = bus.route;
        busStatusInput.value = bus.status;
    } else {
        editingBusId = null;
        busFormTitle.textContent = "Add a bus";
        document.querySelector("#save-bus-button").textContent = "Save Bus";
    }

    busNumberInput.focus();
}

function closeForm(form) {
    form.hidden = true;
    form.reset();

    const message = form.querySelector(".admin-form-message");
    if (message) {
        message.textContent = "";
    }
}

function addSimpleCells(form, tableBody, values, countId) {
    const row = document.createElement("tr");
    values.forEach(function (value) {
        addTableCell(row, value);
    });
    tableBody.appendChild(row);
    document.querySelector(countId).textContent = tableBody.rows.length;
    closeForm(form);
}

document.querySelector("#show-bus-form").addEventListener("click", function () {
    openBusForm(null);
});

document.querySelector("#show-driver-form").addEventListener("click", function () {
    driverForm.hidden = false;
    driverForm.querySelector("input").focus();
});

document.querySelector("#show-student-form").addEventListener("click", function () {
    studentForm.hidden = false;
    studentForm.querySelector("input").focus();
});

document.querySelectorAll("[data-close-form]").forEach(function (button) {
    button.addEventListener("click", function () {
        const form = document.querySelector("#" + button.dataset.closeForm);
        closeForm(form);
        if (form === busForm) {
            editingBusId = null;
            busFormMessage.textContent = "";
        }
    });
});

busForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const busDetails = {
        number: busNumberInput.value.trim(),
        driver: busDriverInput.value.trim(),
        route: busRouteInput.value.trim(),
        status: busStatusInput.value
    };

    if (!busDetails.number || !busDetails.driver || !busDetails.route) {
        busFormMessage.textContent = "Please enter a bus number, driver and route.";
        return;
    }

    const duplicateBus = buses.some(function (bus) {
        return bus.number.toLowerCase() === busDetails.number.toLowerCase() && bus.id !== editingBusId;
    });

    if (duplicateBus) {
        busFormMessage.textContent = "That bus number is already in the list.";
        busNumberInput.focus();
        return;
    }

    if (editingBusId === null) {
        busDetails.id = nextBusId;
        nextBusId += 1;
        buses.push(busDetails);
    } else {
        const busIndex = buses.findIndex(function (bus) {
            return bus.id === editingBusId;
        });

        if (busIndex === -1) {
            busFormMessage.textContent = "This bus is no longer in the list. Please close the form and try again.";
            return;
        }

        buses[busIndex] = { id: editingBusId, ...busDetails };
    }

    renderBuses();
    closeForm(busForm);
    editingBusId = null;
    busFormMessage.textContent = "";
});

busTableBody.addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) {
        return;
    }

    const busId = Number(button.dataset.busId);
    const bus = buses.find(function (item) {
        return item.id === busId;
    });

    if (!bus) {
        return;
    }

    if (button.classList.contains("edit-bus")) {
        openBusForm(bus);
    }

    if (button.classList.contains("delete-bus")) {
        const shouldDelete = window.confirm("Delete " + bus.number + " from the sample bus list?");
        if (shouldDelete) {
            if (editingBusId === busId) {
                closeForm(busForm);
                editingBusId = null;
            }
            buses = buses.filter(function (item) {
                return item.id !== busId;
            });
            renderBuses();
        }
    }
});

driverForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const values = [
        document.querySelector("#driver-name").value.trim(),
        document.querySelector("#driver-phone").value.trim(),
        document.querySelector("#driver-bus").value.trim()
    ];

    if (values.some(function (value) { return !value; })) {
        document.querySelector("#driver-form-message").textContent = "Please fill in all driver details.";
        return;
    }

    drivers.push({ name: values[0], phone: values[1], bus: values[2] });
    renderDrivers();
    closeForm(driverForm);
});

studentForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const values = [
        document.querySelector("#student-name").value.trim(),
        document.querySelector("#student-class").value.trim(),
        document.querySelector("#student-parent").value.trim(),
        document.querySelector("#student-bus").value.trim()
    ];

    if (values.some(function (value) { return !value; })) {
        document.querySelector("#student-form-message").textContent = "Please fill in all student details.";
        return;
    }

    students.push({ name: values[0], className: values[1], parent: values[2], bus: values[3] });
    renderStudents();
    closeForm(studentForm);
});

const adminSidebar = document.querySelector("#admin-sidebar");
const sidebarToggle = document.querySelector(".sidebar-toggle");
const adminLinks = document.querySelectorAll(".admin-nav .sidebar-link");

function closeAdminSidebar() {
    adminSidebar.classList.remove("is-open");
    sidebarToggle.setAttribute("aria-expanded", "false");
    sidebarToggle.setAttribute("aria-label", "Open dashboard menu");
}

sidebarToggle.addEventListener("click", function () {
    const menuIsOpen = adminSidebar.classList.toggle("is-open");
    sidebarToggle.setAttribute("aria-expanded", menuIsOpen);
    sidebarToggle.setAttribute(
        "aria-label",
        menuIsOpen ? "Close dashboard menu" : "Open dashboard menu"
    );
});

adminLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        adminLinks.forEach(function (menuLink) {
            menuLink.classList.remove("is-active");
            menuLink.removeAttribute("aria-current");
        });
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
        closeAdminSidebar();
    });
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeAdminSidebar();
    }
});

renderBuses();
renderDrivers();
renderStudents();
renderRoutes();
