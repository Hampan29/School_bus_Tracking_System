// The route and trip controls use sample data only.
const routeStops = [
    "Green Park Gate",
    "City Library",
    "Pine Avenue",
    "Maple Apartments",
    "Riverside School"
];

let tripStatus = "Not Started";
let currentStop = "";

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
const emptyActivityMessage = document.querySelector("#empty-activity");

function getUpdateTime() {
    return new Date().toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit"
    });
}

function addActivity(title, description) {
    if (emptyActivityMessage) {
        emptyActivityMessage.remove();
    }

    const item = document.createElement("li");
    const itemContent = document.createElement("div");
    const itemTitle = document.createElement("strong");
    const itemDescription = document.createElement("span");
    const itemTime = document.createElement("time");

    itemTitle.textContent = title;
    itemDescription.textContent = description;
    itemTime.textContent = getUpdateTime();
    item.appendChild(itemContent);
    itemContent.appendChild(itemTitle);
    itemContent.appendChild(itemDescription);
    item.appendChild(itemTime);
    activityList.prepend(item);
}

function showTripStatus(status, message) {
    tripStatus = status;
    tripStatusLabel.textContent = status;
    tripStatusLabel.className = "driver-status-pill status-" + status.toLowerCase().replace(" ", "-");
    statusMessage.textContent = message;
    lastUpdatedLabel.textContent = "Last updated: " + getUpdateTime();
}

function updateHighlightedStop(stopName) {
    document.querySelectorAll("#stop-list li").forEach(function (stopItem) {
        const isCurrentStop = stopItem.dataset.stop === stopName;
        stopItem.classList.toggle("is-current", isCurrentStop);
        if (isCurrentStop) {
            stopItem.setAttribute("aria-current", "step");
        } else {
            stopItem.removeAttribute("aria-current");
        }
    });
}

startTripButton.addEventListener("click", function () {
    if (tripStatus !== "Not Started") {
        return;
    }

    showTripStatus("On Route", "Trip started manually. Choose a stop to share your first update.");
    currentStopLabel.textContent = "No stop reported yet";
    startTripButton.disabled = true;
    stopSelect.disabled = false;
    statusSelect.disabled = false;
    updateStopButton.disabled = false;
    endTripButton.disabled = false;
    controlMessage.textContent = "";
    addActivity("Trip started", "Bus SB-12 was marked On Route.");
});

updateStopButton.addEventListener("click", function () {
    if (tripStatus === "Not Started" || tripStatus === "Completed") {
        return;
    }

    if (!routeStops.includes(stopSelect.value)) {
        controlMessage.textContent = "Choose one of the assigned stops before updating.";
        stopSelect.focus();
        return;
    }

    currentStop = stopSelect.value;
    currentStopLabel.textContent = currentStop;
    showTripStatus(statusSelect.value, "Manual update recorded for " + currentStop + ".");
    updateHighlightedStop(currentStop);
    controlMessage.textContent = "";
    addActivity(statusSelect.value, "Current stop set to " + currentStop + ".");
});

endTripButton.addEventListener("click", function () {
    if (tripStatus === "Not Started" || tripStatus === "Completed") {
        return;
    }

    showTripStatus("Completed", "Journey marked complete by the driver.");
    startTripButton.disabled = true;
    stopSelect.disabled = true;
    statusSelect.disabled = true;
    updateStopButton.disabled = true;
    endTripButton.disabled = true;
    controlMessage.textContent = "";
    addActivity("Journey completed", currentStop ? "Last reported stop: " + currentStop + "." : "No stop was manually reported.");
});

const driverSidebar = document.querySelector("#driver-sidebar");
const sidebarToggle = document.querySelector(".sidebar-toggle");
const driverLinks = document.querySelectorAll(".driver-nav .sidebar-link");

function closeDriverSidebar() {
    driverSidebar.classList.remove("is-open");
    sidebarToggle.setAttribute("aria-expanded", "false");
    sidebarToggle.setAttribute("aria-label", "Open dashboard menu");
}

sidebarToggle.addEventListener("click", function () {
    const menuIsOpen = driverSidebar.classList.toggle("is-open");
    sidebarToggle.setAttribute("aria-expanded", menuIsOpen);
    sidebarToggle.setAttribute(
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
