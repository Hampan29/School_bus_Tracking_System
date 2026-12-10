// Admin dashboard data is loaded from Supabase after the role check succeeds.
const adminClient = window.supabaseClient;
const adminSidebar = document.querySelector("#admin-sidebar");
const adminSidebarToggle = document.querySelector(".sidebar-toggle");
const adminLinks = document.querySelectorAll(".admin-nav .sidebar-link");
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

let adminData = {
    buses: [],
    drivers: [],
    parents: [],
    routeStops: [],
    routes: [],
    students: [],
    profiles: []
};
let editingBusId = null;

function closeAdminSidebar() {
    adminSidebar.classList.remove("is-open");
    adminSidebarToggle.setAttribute("aria-expanded", "false");
    adminSidebarToggle.setAttribute("aria-label", "Open dashboard menu");
}

if (adminSidebar && adminSidebarToggle) {
    adminSidebarToggle.addEventListener("click", function () {
        const menuIsOpen = adminSidebar.classList.toggle("is-open");
        adminSidebarToggle.setAttribute("aria-expanded", menuIsOpen);
        adminSidebarToggle.setAttribute(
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
}

function addTableCell(row, value, className) {
    const cell = document.createElement("td");
    cell.textContent = value || "--";
    if (className) {
        cell.className = className;
    }
    row.appendChild(cell);
    return cell;
}

function statusLabel(status) {
    const labels = {
        not_started: "Not Started",
        on_route: "On Route",
        delayed: "Delayed",
        completed: "Completed"
    };
    return labels[status] || status || "Not Started";
}

function findName(profiles, profileId) {
    const profile = profiles.find(function (item) {
        return item.id === profileId;
    });
    return profile ? profile.full_name : "Not assigned";
}

function findBusNumber(busId) {
    const bus = adminData.buses.find(function (item) {
        return item.id === busId;
    });
    return bus ? bus.bus_number : "Not assigned";
}

function fillSelect(select, placeholder, items, valueFor, labelFor) {
    select.replaceChildren();

    const placeholderOption = document.createElement("option");
    placeholderOption.value = "";
    placeholderOption.textContent = placeholder;
    select.appendChild(placeholderOption);

    items.forEach(function (item) {
        const option = document.createElement("option");
        option.value = valueFor(item);
        option.textContent = labelFor(item);
        select.appendChild(option);
    });
}

function renderBuses() {
    busTableBody.replaceChildren();

    adminData.buses.forEach(function (bus) {
        const row = document.createElement("tr");
        addTableCell(row, bus.bus_number, "table-bus-number");
        addTableCell(row, findName(adminData.profiles, bus.driver_id));
        const route = adminData.routes.find(function (item) {
            return item.id === bus.route_id;
        });
        addTableCell(row, route ? route.route_name : "Not assigned");

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");
        const label = statusLabel(bus.current_status);
        statusBadge.className = "table-status status-" + label.toLowerCase().replace(/\s+/g, "-");
        statusBadge.textContent = label;
        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "table-actions";
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "table-action edit-bus";
        editButton.textContent = "Edit";
        editButton.dataset.busId = bus.id;
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "table-action delete-bus";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.busId = bus.id;
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
        actionCell.appendChild(actions);
        row.appendChild(actionCell);
        busTableBody.appendChild(row);
    });

    document.querySelector("#bus-count").textContent = adminData.buses.length;
}

function renderDrivers() {
    const tableBody = document.querySelector("#driver-table-body");
    tableBody.replaceChildren();

    adminData.drivers.forEach(function (driver) {
        const row = document.createElement("tr");
        addTableCell(row, driver.full_name);
        addTableCell(row, driver.phone || "Not provided");
        const assignedBus = adminData.buses.find(function (bus) {
            return bus.driver_id === driver.id;
        });
        addTableCell(row, assignedBus ? assignedBus.bus_number : "Not assigned");
        tableBody.appendChild(row);
    });

    document.querySelector("#driver-count").textContent = adminData.drivers.length;
}

function renderStudents() {
    const tableBody = document.querySelector("#student-table-body");
    tableBody.replaceChildren();

    adminData.students.forEach(function (student) {
        const row = document.createElement("tr");
        addTableCell(row, student.student_name);
        addTableCell(row, [student.class_name, student.section].filter(Boolean).join(" - "));
        addTableCell(row, findName(adminData.profiles, student.parent_id));
        addTableCell(row, findBusNumber(student.bus_id));
        tableBody.appendChild(row);
    });

    document.querySelector("#student-count").textContent = adminData.students.length;
}

function renderRoutes() {
    const tableBody = document.querySelector("#route-table-body");
    tableBody.replaceChildren();

    adminData.routes.forEach(function (route) {
        const routeBuses = adminData.buses
            .filter(function (bus) { return bus.route_id === route.id; })
            .map(function (bus) { return bus.bus_number; });
        const stops = adminData.routeStops
            .filter(function (stop) { return stop.route_id === route.id; })
            .sort(function (first, second) { return first.stop_order - second.stop_order; })
            .map(function (stop) { return stop.stop_name; });
        const row = document.createElement("tr");
        addTableCell(row, route.route_name);
        addTableCell(row, routeBuses.length ? routeBuses.join(", ") : "No bus assigned");
        addTableCell(row, stops.length ? stops.join(", ") : "No stops added");
        tableBody.appendChild(row);
    });

    document.querySelector("#route-count").textContent = adminData.routes.length;
}

function refreshFormOptions() {
    fillSelect(
        busDriverInput,
        "No driver assigned",
        adminData.drivers,
        function (driver) { return driver.id; },
        function (driver) { return driver.full_name; }
    );
    fillSelect(
        busRouteInput,
        "Choose a route",
        adminData.routes,
        function (route) { return route.id; },
        function (route) { return route.route_name; }
    );
    fillSelect(
        document.querySelector("#driver-account"),
        "Choose a parent profile",
        adminData.parents,
        function (parent) { return parent.id; },
        function (parent) { return parent.full_name; }
    );
    fillSelect(
        document.querySelector("#driver-bus"),
        "Choose a bus",
        adminData.buses,
        function (bus) { return bus.id; },
        function (bus) { return bus.bus_number; }
    );
    fillSelect(
        document.querySelector("#student-parent"),
        "Choose a parent",
        adminData.parents,
        function (parent) { return parent.id; },
        function (parent) { return parent.full_name; }
    );
    fillSelect(
        document.querySelector("#student-bus"),
        "Choose a bus",
        adminData.buses,
        function (bus) { return bus.id; },
        function (bus) { return bus.bus_number; }
    );
    updatePickupStopOptions();
}

function updatePickupStopOptions() {
    const busId = document.querySelector("#student-bus").value;
    const selectedBus = adminData.buses.find(function (bus) {
        return bus.id === busId;
    });
    const stops = selectedBus
        ? adminData.routeStops.filter(function (stop) {
            return stop.route_id === selectedBus.route_id;
        }).sort(function (first, second) {
            return first.stop_order - second.stop_order;
        })
        : [];

    fillSelect(
        document.querySelector("#student-pickup-stop"),
        stops.length ? "No pickup stop" : "Choose a bus with a route first",
        stops,
        function (stop) { return stop.id; },
        function (stop) { return stop.stop_name; }
    );
}

async function loadAdminData() {
    const [busesResult, profilesResult, routesResult, stopsResult, studentsResult] = await Promise.all([
        adminClient.from("buses").select("id, bus_number, route_id, driver_id, current_status").order("bus_number"),
        adminClient.from("profiles").select("id, full_name, role, phone").order("full_name"),
        adminClient.from("routes").select("id, route_name, description").order("route_name"),
        adminClient.from("route_stops").select("id, route_id, stop_name, stop_order").order("stop_order"),
        adminClient.from("students").select("id, student_name, class_name, section, parent_id, bus_id").order("student_name")
    ]);

    const queryError = busesResult.error || profilesResult.error || routesResult.error ||
        stopsResult.error || studentsResult.error;

    if (queryError) {
        window.showDashboardError("Could not load admin data from Supabase: " + queryError.message);
        return;
    }

    adminData.buses = busesResult.data || [];
    adminData.profiles = profilesResult.data || [];
    adminData.drivers = adminData.profiles.filter(function (profile) {
        return profile.role === "driver";
    });
    adminData.parents = adminData.profiles.filter(function (profile) {
        return profile.role === "parent";
    });
    adminData.routes = routesResult.data || [];
    adminData.routeStops = stopsResult.data || [];
    adminData.students = studentsResult.data || [];

    renderBuses();
    renderDrivers();
    renderStudents();
    renderRoutes();
    refreshFormOptions();
}

function openBusForm(bus) {
    busForm.reset();
    busFormMessage.textContent = "";
    busForm.hidden = false;

    if (bus) {
        editingBusId = bus.id;
        busFormTitle.textContent = "Edit bus details";
        document.querySelector("#save-bus-button").textContent = "Save Changes";
        busNumberInput.value = bus.bus_number;
        busDriverInput.value = bus.driver_id || "";
        busRouteInput.value = bus.route_id || "";
        busStatusInput.value = bus.current_status || "not_started";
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

function showFormMessage(selector, message) {
    document.querySelector(selector).textContent = message;
}

document.querySelector("#show-bus-form").addEventListener("click", function () {
    openBusForm(null);
});

document.querySelector("#show-driver-form").addEventListener("click", function () {
    driverForm.hidden = false;
    document.querySelector("#driver-account").focus();
});

document.querySelector("#show-student-form").addEventListener("click", function () {
    studentForm.hidden = false;
    document.querySelector("#student-name").focus();
});

document.querySelector("#student-bus").addEventListener("change", updatePickupStopOptions);

document.querySelectorAll("[data-close-form]").forEach(function (button) {
    button.addEventListener("click", function () {
        const form = document.querySelector("#" + button.dataset.closeForm);
        closeForm(form);
        if (form === busForm) {
            editingBusId = null;
        }
    });
});

busForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    busFormMessage.textContent = "";

    const busDetails = {
        bus_number: busNumberInput.value.trim(),
        driver_id: busDriverInput.value || null,
        route_id: busRouteInput.value || null,
        current_status: busStatusInput.value
    };

    if (!busDetails.bus_number || !busDetails.route_id) {
        busFormMessage.textContent = "Enter a bus number and choose a route.";
        return;
    }

    const duplicateBus = adminData.buses.some(function (bus) {
        return bus.bus_number.toLowerCase() === busDetails.bus_number.toLowerCase() &&
            bus.id !== editingBusId;
    });

    if (duplicateBus) {
        busFormMessage.textContent = "That bus number is already in the list.";
        busNumberInput.focus();
        return;
    }

    const result = editingBusId
        ? await adminClient.from("buses").update(busDetails).eq("id", editingBusId)
        : await adminClient.from("buses").insert(busDetails);

    if (result.error) {
        busFormMessage.textContent = "Could not save this bus: " + result.error.message;
        return;
    }

    closeForm(busForm);
    editingBusId = null;
    await loadAdminData();
});

busTableBody.addEventListener("click", async function (event) {
    const button = event.target.closest("button");
    if (!button) {
        return;
    }

    const bus = adminData.buses.find(function (item) {
        return item.id === button.dataset.busId;
    });
    if (!bus) {
        return;
    }

    if (button.classList.contains("edit-bus")) {
        openBusForm(bus);
        return;
    }

    if (button.classList.contains("delete-bus") &&
        window.confirm("Delete " + bus.bus_number + " from Supabase?")) {
        const { error } = await adminClient.from("buses").delete().eq("id", bus.id);
        if (error) {
            window.showDashboardError("Could not delete the bus: " + error.message);
            return;
        }
        await loadAdminData();
    }
});

driverForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    showFormMessage("#driver-form-message", "");

    const profileId = document.querySelector("#driver-account").value;
    const busId = document.querySelector("#driver-bus").value;
    const phone = document.querySelector("#driver-phone").value.trim();
    if (!profileId || !busId) {
        showFormMessage("#driver-form-message", "Choose an existing parent profile and a bus.");
        return;
    }

    const { error: profileError } = await adminClient
        .from("profiles")
        .update({ role: "driver", phone: phone || null })
        .eq("id", profileId);

    if (profileError) {
        showFormMessage("#driver-form-message", "Could not assign the driver role: " + profileError.message);
        return;
    }

    const { error: busError } = await adminClient
        .from("buses")
        .update({ driver_id: profileId })
        .eq("id", busId);

    if (busError) {
        showFormMessage("#driver-form-message", "The profile is now a driver, but bus assignment failed: " + busError.message);
        await loadAdminData();
        return;
    }

    closeForm(driverForm);
    await loadAdminData();
});

studentForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    showFormMessage("#student-form-message", "");

    const classParts = document.querySelector("#student-class").value.trim().split("-");
    const studentDetails = {
        student_name: document.querySelector("#student-name").value.trim(),
        class_name: classParts[0].trim(),
        section: classParts.length > 1 ? classParts.slice(1).join("-").trim() : "",
        parent_id: document.querySelector("#student-parent").value,
        bus_id: document.querySelector("#student-bus").value,
        pickup_stop_id: document.querySelector("#student-pickup-stop").value || null
    };

    if (!studentDetails.student_name || !studentDetails.class_name ||
        !studentDetails.section || !studentDetails.parent_id || !studentDetails.bus_id) {
        showFormMessage("#student-form-message", "Enter the name, class and section (for example 4-B), parent and bus.");
        return;
    }

    const { error } = await adminClient.from("students").insert(studentDetails);
    if (error) {
        showFormMessage("#student-form-message", "Could not save this student: " + error.message);
        return;
    }

    closeForm(studentForm);
    await loadAdminData();
});

window.dashboardReady.then(function (context) {
    if (context) {
        loadAdminData();
    }
});
