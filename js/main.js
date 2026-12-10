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

const dashboardClient = window.supabaseClient;
const dashboardError = document.querySelector("#dashboard-error");

function showDashboardError(message) {
    if (dashboardError) {
        dashboardError.textContent = message;
        dashboardError.hidden = false;
    }
}

window.showDashboardError = showDashboardError;

function setAccountName(fullName) {
    const welcomeHeading = document.querySelector(
        "#parent-welcome-name, #admin-welcome-name, #driver-welcome-name"
    );
    const accountName = document.querySelector(
        "#parent-chip-name, #admin-chip-name, #driver-chip-name"
    );
    const accountAvatar = document.querySelector(
        "#parent-avatar, #admin-avatar, #driver-avatar"
    );
    const name = fullName || "User";

    if (welcomeHeading) {
        welcomeHeading.textContent = "Welcome, " + name;
    }

    if (accountName) {
        accountName.textContent = name;
    }

    if (accountAvatar) {
        const initials = name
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

async function loadDashboardProfile(requiredRole) {
    if (!dashboardClient) {
        showDashboardError("Supabase did not load. Check your internet connection and reload this page.");
        return null;
    }

    const { data: sessionData, error: sessionError } = await dashboardClient.auth.getSession();

    if (sessionError) {
        showDashboardError("Could not check your sign-in session: " + sessionError.message);
        return null;
    }

    if (!sessionData.session) {
        window.location.replace("login.html");
        return null;
    }

    const { data: profile, error: profileError } = await dashboardClient
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", sessionData.session.user.id)
        .maybeSingle();

    if (profileError) {
        showDashboardError("Could not load your profile from Supabase: " + profileError.message);
        return null;
    }

    if (!profile) {
        showDashboardError("Your Supabase account has no profile yet. Run supabase/setup.sql in the Supabase SQL Editor.");
        return null;
    }

    if (profile.role !== requiredRole) {
        await dashboardClient.auth.signOut();
        window.location.replace("login.html");
        return null;
    }

    setAccountName(profile.full_name);
    return {
        session: sessionData.session,
        profile: profile
    };
}

const requiredRole = document.body.dataset.requiredRole;

if (requiredRole) {
    window.dashboardReady = loadDashboardProfile(requiredRole).catch(function (error) {
        showDashboardError("Could not verify your account: " + error.message);
        return null;
    });
} else {
    window.dashboardReady = Promise.resolve(null);
}

document.querySelectorAll(".logout-link").forEach(function (logoutLink) {
    logoutLink.addEventListener("click", async function (event) {
        event.preventDefault();

        if (!dashboardClient) {
            window.location.href = "login.html";
            return;
        }

        const { error } = await dashboardClient.auth.signOut();

        if (error) {
            showDashboardError("Could not sign out: " + error.message);
            return;
        }

        window.location.href = "login.html";
    });
});
