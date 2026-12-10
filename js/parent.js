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

function formatStatus(status) {
    const statusNames = {
        not_started: "Not Started",
        on_route: "On Route",
        delayed: "Delayed",
        completed: "Completed"
    };

    return statusNames[status] || "Not Started";
}

function formatDateTime(value) {
    if (!value) {
        return "No updates yet";
    }

    return new Date(value).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function setParentText(selector, value, fallback) {
    const element = document.querySelector(selector);
    if (element) {
        element.textContent = value || fallback;
    }
}

function renderParentStops(stops, currentStopId, pickupStopId) {
    const timeline = document.querySelector("#route-timeline");
    timeline.replaceChildren();

    if (!stops.length) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "route-stop";
        emptyItem.textContent = "No route stops have been added.";
        timeline.appendChild(emptyItem);
        return;
    }

    stops.forEach(function (stop, index) {
        const item = document.createElement("li");
        const marker = document.createElement("span");
        const details = document.createElement("div");
        const stopName = document.createElement("strong");
        const note = document.createElement("small");

        item.className = "route-stop";
        marker.className = "route-marker";
        stopName.textContent = stop.stop_name;
        note.textContent = stop.id === currentStopId
            ? "Last reported stop"
            : stop.id === pickupStopId
                ? "Your child's pickup stop"
                : index === stops.length - 1
                    ? "Final destination"
                    : "Scheduled stop";

        if (stop.id === currentStopId) {
            item.classList.add("is-current");
        }

        item.appendChild(marker);
        item.appendChild(details);
        details.appendChild(stopName);
        details.appendChild(note);
        timeline.appendChild(item);
    });
}

function renderParentNotifications(updates, stopNames) {
    const notificationList = document.querySelector("#notification-list");
    const notificationCount = document.querySelector("#notification-count");
    notificationList.replaceChildren();
    notificationCount.textContent = updates.length;

    if (!updates.length) {
        const emptyItem = document.createElement("article");
        const emptyIcon = document.createElement("span");
        const emptyDetails = document.createElement("div");
        const emptyTitle = document.createElement("h3");
        const emptyText = document.createElement("p");

        emptyItem.className = "notification-item";
        emptyIcon.className = "notification-icon notification-gray";
        emptyIcon.setAttribute("aria-hidden", "true");
        emptyIcon.textContent = "i";
        emptyTitle.textContent = "No updates yet";
        emptyText.textContent = "Driver alerts and stop updates will appear here after they are saved.";
        emptyDetails.appendChild(emptyTitle);
        emptyDetails.appendChild(emptyText);
        emptyItem.appendChild(emptyIcon);
        emptyItem.appendChild(emptyDetails);
        notificationList.appendChild(emptyItem);
        return;
    }

    updates.forEach(function (update) {
        const item = document.createElement("article");
        const icon = document.createElement("span");
        const details = document.createElement("div");
        const title = document.createElement("h3");
        const description = document.createElement("p");
        const time = document.createElement("time");
        const status = formatStatus(update.status);
        const stopName = stopNames[update.current_stop_id];

        item.className = "notification-item";
        icon.className = "notification-icon " +
            (update.status === "completed" ? "notification-green" :
                update.status === "delayed" ? "notification-yellow" : "notification-blue");
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = update.status === "completed" ? "OK" : "i";
        title.textContent = status;
        description.textContent = update.note ||
            (stopName ? "Last reported stop: " + stopName : "The driver saved a trip status update.");
        time.textContent = formatDateTime(update.created_at);
        time.dateTime = update.created_at;
        details.appendChild(title);
        details.appendChild(description);
        item.appendChild(icon);
        item.appendChild(details);
        item.appendChild(time);
        notificationList.appendChild(item);
    });
}

async function loadParentDashboard(context) {
    const client = window.supabaseClient;
    const { data: students, error: studentError } = await client
        .from("students")
        .select("id, student_name, class_name, section, bus_id, pickup_stop_id")
        .eq("parent_id", context.profile.id);

    if (studentError) {
        window.showDashboardError("Could not load student information: " + studentError.message);
        return;
    }

    if (!students.length) {
        setParentText("#student-name", "No student assigned", "No student assigned");
        setParentText("#student-class", "--", "--");
        setParentText("#student-bus", "Not assigned", "Not assigned");
        setParentText("#student-pickup", "Not assigned", "Not assigned");
        setParentText("#student-id", "Ask your school admin to add your child.", "");
        return;
    }

    const student = students[0];
    const initials = student.student_name.trim().split(/\s+/).slice(0, 2)
        .map(function (part) { return part.charAt(0); }).join("").toUpperCase();
    const studentClass = [student.class_name, student.section].filter(Boolean).join(" - ");

    setParentText("#student-name", student.student_name, "Student");
    setParentText("#student-class", studentClass, "--");
    setParentText("#student-id", "Student ID: " + student.id.slice(0, 8).toUpperCase(), "");
    setParentText("#student-avatar", initials || "ST", "ST");

    if (students.length > 1) {
        window.showDashboardError("This page currently shows the first child linked to your account. Contact the school to review the other student records.");
    }

    if (!student.bus_id) {
        setParentText("#student-bus", "Not assigned", "Not assigned");
        setParentText("#student-pickup", "Not assigned", "Not assigned");
        return;
    }

    const { data: bus, error: busError } = await client
        .from("buses")
        .select("id, bus_number, route_id, driver_id, current_status")
        .eq("id", student.bus_id)
        .maybeSingle();

    if (busError) {
        window.showDashboardError("Could not load the assigned bus: " + busError.message);
        return;
    }

    if (!bus) {
        setParentText("#student-bus", "Bus record not found", "Bus record not found");
        return;
    }

    setParentText("#student-bus", bus.bus_number, "Not assigned");
    setParentText("#bus-badge-number", bus.bus_number, "--");
    setParentText("#bus-number-display", bus.bus_number, "--");

    const [routeResult, driverResult, stopsResult, updatesResult] = await Promise.all([
        bus.route_id
            ? client.from("routes").select("id, route_name").eq("id", bus.route_id).maybeSingle()
            : Promise.resolve({ data: null, error: null }),
        bus.driver_id
            ? client.from("profiles").select("id, full_name, phone").eq("id", bus.driver_id).maybeSingle()
            : Promise.resolve({ data: null, error: null }),
        bus.route_id
            ? client.from("route_stops").select("id, stop_name, stop_order").eq("route_id", bus.route_id).order("stop_order")
            : Promise.resolve({ data: [], error: null }),
        client.from("trip_updates")
            .select("status, current_stop_id, note, created_at")
            .eq("bus_id", bus.id)
            .order("created_at", { ascending: false })
            .limit(5)
    ]);

    if (routeResult.error || driverResult.error || stopsResult.error || updatesResult.error) {
        const queryError = routeResult.error || driverResult.error || stopsResult.error || updatesResult.error;
        window.showDashboardError("Could not load bus route or trip updates: " + queryError.message);
        return;
    }

    const route = routeResult.data;
    const driver = driverResult.data;
    const stops = stopsResult.data || [];
    const updates = updatesResult.data || [];
    const latestUpdate = updates[0];
    const stopNames = {};

    stops.forEach(function (stop) {
        stopNames[stop.id] = stop.stop_name;
    });

    setParentText("#bus-route-name", route ? route.route_name : "No route assigned", "No route assigned");
    setParentText("#route-card-title", route ? route.route_name : "Assigned Route", "Assigned Route");
    setParentText("#route-card-subtitle", stops.length + " scheduled stops", "No stops");
    setParentText("#bus-driver-name", driver ? driver.full_name : "No driver assigned", "No driver assigned");
    setParentText("#bus-driver-phone", driver && driver.phone ? driver.phone : "Not provided", "Not provided");

    const pickupStop = stops.find(function (stop) {
        return stop.id === student.pickup_stop_id;
    });
    const currentStop = latestUpdate ? stopNames[latestUpdate.current_stop_id] : "";
    const status = (latestUpdate ? latestUpdate.status : bus.current_status) || "not_started";

    setParentText("#student-pickup", pickupStop ? pickupStop.stop_name : "Not assigned", "Not assigned");
    setParentText("#target-pickup-stop", pickupStop ? pickupStop.stop_name : "Not assigned", "Not assigned");
    setParentText("#current-stop-display", currentStop || "No stop reported yet", "No stop reported yet");
    setParentText("#last-updated", latestUpdate ? "Last updated: " + formatDateTime(latestUpdate.created_at) : "No driver updates yet", "No driver updates yet");
    setParentText("#status-footnote", latestUpdate && latestUpdate.note ? latestUpdate.note : "Location is the driver's last manually selected stop.", "");
    renderParentStops(stops, latestUpdate ? latestUpdate.current_stop_id : null, student.pickup_stop_id);
    renderParentNotifications(updates, stopNames);

    const statusPill = document.querySelector("#bus-status-pill");
    document.querySelector("#bus-status-text").textContent = formatStatus(status);
    statusPill.className = "status-pill status-" + status.replace(/_/g, "-");
}

window.dashboardReady.then(function (context) {
    if (context) {
        loadParentDashboard(context);
    }
});
