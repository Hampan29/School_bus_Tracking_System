// Show or hide the driver menu on smaller screens.
const driverSidebar = document.querySelector("#driver-sidebar");
const driverSidebarToggle = document.querySelector(".sidebar-toggle");
const driverLinks = document.querySelectorAll(".driver-nav .sidebar-link");

if (driverSidebar && driverSidebarToggle) {
    driverSidebarToggle.addEventListener("click", function () {
        const menuIsOpen = driverSidebar.classList.toggle("is-open");
        driverSidebarToggle.setAttribute("aria-expanded", menuIsOpen);
        driverSidebarToggle.setAttribute(
            "aria-label",
            menuIsOpen ? "Close dashboard menu" : "Open dashboard menu"
        );
    });

    driverLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            driverLinks.forEach(function (menuLink) {
                menuLink.classList.remove("is-active");
                menuLink.removeAttribute("aria-current");
            });
            link.classList.add("is-active");
            link.setAttribute("aria-current", "page");
            closeDriverSidebar();
        });
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeDriverSidebar();
        }
    });
}

function closeDriverSidebar() {
    if (driverSidebar && driverSidebarToggle) {
        driverSidebar.classList.remove("is-open");
        driverSidebarToggle.setAttribute("aria-expanded", "false");
        driverSidebarToggle.setAttribute("aria-label", "Open dashboard menu");
    }
}

const driverClient = window.supabaseClient;
const tripStatusLabel = document.querySelector("#trip-status");
const currentStopLabel = document.querySelector("#current-stop");
const statusMessage = document.querySelector("#status-message");
const lastUpdatedLabel = document.querySelector("#last-updated");
const stopSelect = document.querySelector("#stop-select");
const statusSelect = document.querySelector("#status-select");
const controlMessage = document.querySelector("#control-message");
const startTripButton = document.querySelector("#start-trip");
const updateStopButton = document.querySelector("#update-stop");
const endTripButton = document.querySelector("#end-trip");
const activityList = document.querySelector("#activity-list");
const stopList = document.querySelector("#stop-list");

let assignedBus = null;
let assignedStops = [];
let tripUpdates = [];
let currentStopId = null;
let currentTripStatus = "not_started";

function driverStatusText(status) {
    const labels = {
        not_started: "Not Started",
        on_route: "On Route",
        delayed: "Delayed",
        completed: "Completed"
    };
    return labels[status] || status || "Not Started";
}

function formatDriverTime(value) {
    if (!value) {
        return "No updates yet";
    }
    return new Date(value).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function findStopName(stopId) {
    const stop = assignedStops.find(function (item) {
        return item.id === stopId;
    });
    return stop ? stop.stop_name : "";
}

function renderAssignedStops() {
    stopSelect.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose a stop";
    stopSelect.appendChild(placeholder);

    stopList.replaceChildren();
    assignedStops.forEach(function (stop) {
        const option = document.createElement("option");
        option.value = stop.id;
        option.textContent = stop.stop_name;
        stopSelect.appendChild(option);

        const item = document.createElement("li");
        const marker = document.createElement("span");
        const name = document.createElement("strong");
        item.dataset.stopId = stop.id;
        marker.className = "driver-stop-marker";
        name.textContent = stop.stop_name;
        item.appendChild(marker);
        item.appendChild(name);
        stopList.appendChild(item);
    });
}

function renderDriverActivity() {
    activityList.replaceChildren();

    if (!tripUpdates.length) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "activity-empty";
        emptyItem.textContent = "Trip updates will appear here after you start.";
        activityList.appendChild(emptyItem);
        return;
    }

    tripUpdates.forEach(function (update) {
        const item = document.createElement("li");
        const details = document.createElement("div");
        const title = document.createElement("strong");
        const description = document.createElement("span");
        const time = document.createElement("time");
        const stopName = findStopName(update.current_stop_id);

        title.textContent = driverStatusText(update.status);
        description.textContent = update.note ||
            (stopName ? "Current stop: " + stopName : "Trip status saved.");
        time.textContent = formatDriverTime(update.created_at);
        time.dateTime = update.created_at;
        details.appendChild(title);
        details.appendChild(description);
        item.appendChild(details);
        item.appendChild(time);
        activityList.appendChild(item);
    });
}

function renderDriverStatus(latestUpdate) {
    const status = latestUpdate ? latestUpdate.status : assignedBus.current_status;
    currentTripStatus = status || "not_started";
    currentStopId = latestUpdate ? latestUpdate.current_stop_id : null;
    tripStatusLabel.textContent = driverStatusText(currentTripStatus);
    tripStatusLabel.className = "driver-status-pill status-" +
        driverStatusText(currentTripStatus).toLowerCase().replace(/\s+/g, "-");
    currentStopLabel.textContent = findStopName(currentStopId) || "No stop reported yet";
    lastUpdatedLabel.textContent = latestUpdate
        ? "Last updated: " + formatDriverTime(latestUpdate.created_at)
        : "No updates yet";
    statusMessage.textContent = latestUpdate && latestUpdate.note
        ? latestUpdate.note
        : currentTripStatus === "completed"
            ? "The latest trip has been marked complete."
            : currentTripStatus === "not_started"
                ? "Start the trip when you are ready to leave."
                : "This is the last status manually saved by the driver.";

    const tripIsActive = currentTripStatus === "on_route" || currentTripStatus === "delayed";
    startTripButton.disabled = tripIsActive;
    startTripButton.textContent = currentTripStatus === "completed" ? "Start New Trip" : "Start Trip";
    stopSelect.disabled = !tripIsActive || assignedStops.length === 0;
    statusSelect.disabled = !tripIsActive;
    updateStopButton.disabled = !tripIsActive || assignedStops.length === 0;
    endTripButton.disabled = !tripIsActive;
    updateHighlightedStop(currentStopId);
}

function updateHighlightedStop(stopId) {
    stopList.querySelectorAll("li").forEach(function (item) {
        const isCurrentStop = item.dataset.stopId === stopId;
        item.classList.toggle("is-current", isCurrentStop);
        if (isCurrentStop) {
            item.setAttribute("aria-current", "step");
        } else {
            item.removeAttribute("aria-current");
        }
    });
}

async function loadDriverUpdates() {
    const { data: updates, error } = await driverClient
        .from("trip_updates")
        .select("status, current_stop_id, note, created_at")
        .eq("bus_id", assignedBus.id)
        .order("created_at", { ascending: false })
        .limit(10);

    if (error) {
        window.showDashboardError("Could not load trip updates: " + error.message);
        return;
    }

    tripUpdates = updates || [];
    renderDriverActivity();
    renderDriverStatus(tripUpdates[0] || null);
}

async function saveTripUpdate(status, stopId, note) {
    controlMessage.textContent = "";

    const { error: statusError } = await driverClient.rpc("update_my_bus_status", {
        target_bus_id: assignedBus.id,
        next_status: status
    });

    if (statusError) {
        controlMessage.textContent = "Could not update the bus status: " + statusError.message;
        return;
    }

    const { error: updateError } = await driverClient.from("trip_updates").insert({
        bus_id: assignedBus.id,
        driver_id: assignedBus.driver_id,
        status: status,
        current_stop_id: stopId,
        note: note
    });

    if (updateError) {
        controlMessage.textContent = "The bus status was saved, but the trip update failed: " + updateError.message;
        await loadDriverUpdates();
        return;
    }

    assignedBus.current_status = status;
    await loadDriverUpdates();
}

startTripButton.addEventListener("click", function () {
    if (!assignedBus || currentTripStatus === "on_route" || currentTripStatus === "delayed") {
        return;
    }
    saveTripUpdate("on_route", null, "Trip started manually by the driver.");
});

updateStopButton.addEventListener("click", function () {
    if (!assignedBus || !findStopName(stopSelect.value)) {
        controlMessage.textContent = "Choose one of the assigned route stops first.";
        stopSelect.focus();
        return;
    }

    const status = statusSelect.value;
    const selectedStopName = findStopName(stopSelect.value);
    saveTripUpdate(status, stopSelect.value, "Manual update: " + selectedStopName + ".");
});

endTripButton.addEventListener("click", function () {
    if (!assignedBus || (currentTripStatus !== "on_route" && currentTripStatus !== "delayed")) {
        return;
    }
    saveTripUpdate("completed", currentStopId, "Journey marked complete manually by the driver.");
});

async function loadDriverDashboard(context) {
    const driver = context.profile;
    const { data: buses, error: busError } = await driverClient
        .from("buses")
        .select("id, bus_number, route_id, driver_id, current_status")
        .eq("driver_id", driver.id);

    if (busError) {
        window.showDashboardError("Could not load the driver's assigned bus: " + busError.message);
        return;
    }

    if (!buses.length) {
        document.querySelector("#driver-bus-title").textContent = "No bus assigned";
        startTripButton.disabled = true;
        updateStopButton.disabled = true;
        endTripButton.disabled = true;
        stopSelect.disabled = true;
        statusSelect.disabled = true;
        window.showDashboardError("No bus is assigned to this driver profile. Ask the school admin to assign one.");
        return;
    }

    assignedBus = buses[0];
    if (buses.length > 1) {
        window.showDashboardError("More than one bus is assigned to this driver. This page currently shows the first bus.");
    }

    document.querySelector("#driver-info-name").textContent = driver.full_name;
    document.querySelector("#driver-info-phone").textContent = driver.phone || "Phone not provided";
    document.querySelector("#driver-bus-title").textContent = assignedBus.bus_number;
    document.querySelector("#driver-bus-number").textContent = "Bus number: " + assignedBus.bus_number;
    document.querySelector("#route-card-bus-number").textContent = assignedBus.bus_number;

    const [routeResult, stopsResult] = await Promise.all([
        assignedBus.route_id
            ? driverClient.from("routes").select("id, route_name").eq("id", assignedBus.route_id).maybeSingle()
            : Promise.resolve({ data: null, error: null }),
        assignedBus.route_id
            ? driverClient.from("route_stops").select("id, stop_name, stop_order")
                .eq("route_id", assignedBus.route_id).order("stop_order")
            : Promise.resolve({ data: [], error: null })
    ]);

    if (routeResult.error || stopsResult.error) {
        const queryError = routeResult.error || stopsResult.error;
        window.showDashboardError("Could not load the assigned route: " + queryError.message);
        return;
    }

    assignedStops = stopsResult.data || [];
    document.querySelector("#driver-route-title").textContent =
        routeResult.data ? routeResult.data.route_name : "No route assigned";
    document.querySelector("#driver-route-stops-count").textContent =
        assignedStops.length + " scheduled stops";
    document.querySelector("#route-card-title").textContent =
        routeResult.data ? routeResult.data.route_name : "Assigned Route";
    renderAssignedStops();

    if (assignedStops.length) {
        stopSelect.disabled = false;
        statusSelect.disabled = false;
    }
    await loadDriverUpdates();
}

window.dashboardReady.then(function (context) {
    if (context) {
        loadDriverDashboard(context);
    }
});
