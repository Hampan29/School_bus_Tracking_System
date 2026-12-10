// Send the login form to Supabase Auth and open the matching dashboard.
const dashboardPages = {
    parent: "parent-dashboard.html",
    admin: "admin-dashboard.html",
    driver: "driver-dashboard.html"
};

const loginForm = document.querySelector("#login-form");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const roleSelect = document.querySelector("#role");
const loginMessage = document.querySelector("#login-message");
const loginSupabase = window.supabaseClient;

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    loginMessage.textContent = "";

    if (!loginSupabase) {
        loginMessage.textContent = "Supabase did not load. Check your internet connection and reload.";
        return;
    }

    if (!emailInput.value.trim() || !passwordInput.value) {
        loginMessage.textContent = "Enter the email address and password for your Supabase account.";
        return;
    }

    if (!dashboardPages[roleSelect.value]) {
        loginMessage.textContent = "Please choose your account role.";
        return;
    }

    const { data: signInData, error: signInError } = await loginSupabase.auth.signInWithPassword({
        email: emailInput.value.trim(),
        password: passwordInput.value
    });

    if (signInError) {
        loginMessage.textContent = "Sign-in failed: " + signInError.message;
        return;
    }

    const { data: profile, error: profileError } = await loginSupabase
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", signInData.user.id)
        .maybeSingle();

    if (profileError) {
        await loginSupabase.auth.signOut();
        loginMessage.textContent = "Signed in, but the profile could not be loaded: " + profileError.message;
        return;
    }

    if (!profile) {
        await loginSupabase.auth.signOut();
        loginMessage.textContent = "No profile was found for this account. Run supabase/setup.sql in Supabase.";
        return;
    }

    if (profile.role !== roleSelect.value) {
        await loginSupabase.auth.signOut();
        loginMessage.textContent = "The selected role does not match your account profile. Choose " + profile.role + ".";
        return;
    }

    window.location.href = dashboardPages[profile.role];
});
