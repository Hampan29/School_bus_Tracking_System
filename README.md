# School Bus Tracking System

A beginner-friendly frontend demo for a college mini-project. It uses plain HTML, CSS and JavaScript with sample transportation information.

## Run the project

1. Open this folder in Visual Studio Code.
2. Open `index.html` in a browser, or use the VS Code Live Server extension and choose **Open with Live Server**.
3. Use **Get Started** or **Login** to open the demo login page.
4. Enter a display name and any non-empty demo password, choose a role, and select **Login**.

The display name is saved in browser storage and shown on the selected dashboard. This is only a frontend demonstration; the login does not authenticate a real account.

## Pages

- `index.html` — project home page and feature overview.
- `login.html` — demo login with Parent, Admin and Driver roles.
- `parent-dashboard.html` — sample student, bus, route and notification information.
- `admin-dashboard.html` — sample bus, driver, student and route management.
- `driver-dashboard.html` — manual trip status and stop update controls.

## Project folders

```text
css/
  style.css
js/
  main.js
  login.js
  parent.js
  admin.js
  driver.js
```

## Demo limitations

- All bus, student, driver and route details are sample data.
- The Supabase client is configured, but authentication and database operations are not connected to the pages yet.
- Admin changes and driver trip updates are kept only while the page is open; refreshing resets them.
- Driver stop updates are manual demonstrations, not GPS tracking or live maps.
- No backend, database or real authentication is included.
