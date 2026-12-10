# School Bus Tracking System

A beginner-friendly school transportation project using HTML, CSS, JavaScript and Supabase. The dashboards read and save records in the existing Supabase tables; bus locations are manual stop updates, not GPS tracking.

## Set up Supabase

1. Open the **SQL Editor** in your Supabase project.
2. Run [`supabase/setup.sql`](supabase/setup.sql). It adds Row Level Security policies, creates profiles for existing Auth users, adds optional driver-phone and student-pickup-stop fields, and inserts sample routes and stops.
3. In **Authentication > Users**, create a user for yourself. Add the user's `full_name` in user metadata so the dashboard shows their name. New profiles start with the `parent` role. Promote your account to `admin` by updating the example email in the final commented SQL statement in `supabase/setup.sql`, then running that statement.
4. Create the parent accounts in Supabase Auth. Create a separate Auth account for each driver as well; sign in as admin, add a bus, use **Add Driver** to assign that account as a driver, then use **Add Student** to connect a parent, bus and pickup stop.
5. Open `index.html` with VS Code Live Server, sign in with the Auth email/password, and choose the role assigned to that profile.

The setup script assumes the six tables from the project schema already exist. If you have other RLS policies with different names, review them first: PostgreSQL combines permissive policies with OR, so an older broad policy can grant more access than intended. Never put a Supabase service-role key in the browser.

## Run and test

- `index.html` — project overview.
- `login.html` — Supabase Auth login with a matching Parent, Admin or Driver role.
- `parent-dashboard.html` — reads the signed-in parent's linked student, bus, route and latest trip updates.
- `admin-dashboard.html` — reads and manages buses and students, and assigns existing user profiles as drivers.
- `driver-dashboard.html` — saves trip status and manually selected stops to Supabase.

Dashboard pages require a signed-in Supabase account. If a table, profile, relationship or policy is missing, the page displays the Supabase error instead of showing invented sample records. Changes made in the admin and driver dashboards are stored in the database.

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
  supabaseClient.js
supabase/
  setup.sql
```

The optional `profiles.phone` and `students.pickup_stop_id` columns are added by the setup script to support the existing dashboard fields. Driver accounts must first exist in Supabase Auth; the browser dashboard does not create Auth users.
