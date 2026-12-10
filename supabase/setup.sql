-- Run this once in the Supabase SQL Editor after creating the tables
-- supplied for this project. It adds safe access policies and sample routes.

alter table public.profiles
    add column if not exists phone text;

alter table public.students
    add column if not exists pickup_stop_id uuid
    references public.route_stops(id) on delete set null;

create or replace function public.current_profile_role()
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
    select role
    from public.profiles
    where id = auth.uid()
$$;

revoke all on function public.current_profile_role() from public;
grant execute on function public.current_profile_role() to authenticated;

grant select on public.profiles, public.routes, public.buses,
    public.route_stops, public.students, public.trip_updates
to authenticated;
grant update on public.profiles to authenticated;
grant insert, update, delete on public.routes, public.buses,
    public.route_stops, public.students, public.trip_updates
to authenticated;
grant usage, select on all sequences in schema public to authenticated;

alter table public.profiles enable row level security;
alter table public.routes enable row level security;
alter table public.buses enable row level security;
alter table public.route_stops enable row level security;
alter table public.students enable row level security;
alter table public.trip_updates enable row level security;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
    insert into public.profiles (id, full_name, role)
    values (
        new.id,
        coalesce(
            nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
            nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
            'New user'
        ),
        'parent'
    )
    on conflict (id) do nothing;

    return new;
end;
$$;

drop trigger if exists create_profile_after_signup on auth.users;

create trigger create_profile_after_signup
after insert on auth.users
for each row execute function public.create_profile_for_new_user();

-- Add profile rows for Auth users that existed before the trigger was added.
insert into public.profiles (id, full_name, role)
select
    users.id,
    coalesce(
        nullif(trim(users.raw_user_meta_data ->> 'full_name'), ''),
        nullif(split_part(coalesce(users.email, ''), '@', 1), ''),
        'New user'
    ),
    'parent'
from auth.users as users
on conflict (id) do nothing;

-- Profiles are visible to their owner and admins. Parents can also see
-- the driver assigned to one of their children's buses.
drop policy if exists profiles_read_related on public.profiles;
create policy profiles_read_related
on public.profiles for select
to authenticated
using (
    id = auth.uid()
    or public.current_profile_role() = 'admin'
    or exists (
        select 1
        from public.buses as bus
        join public.students as student on student.bus_id = bus.id
        where student.parent_id = auth.uid()
          and bus.driver_id = profiles.id
    )
);

drop policy if exists profiles_admin_manage on public.profiles;
create policy profiles_admin_manage
on public.profiles for all
to authenticated
using (public.current_profile_role() = 'admin')
with check (public.current_profile_role() = 'admin');

drop policy if exists routes_read_authenticated on public.routes;
create policy routes_read_authenticated
on public.routes for select
to authenticated
using (true);

drop policy if exists routes_admin_manage on public.routes;
create policy routes_admin_manage
on public.routes for all
to authenticated
using (public.current_profile_role() = 'admin')
with check (public.current_profile_role() = 'admin');

drop policy if exists route_stops_read_authenticated on public.route_stops;
create policy route_stops_read_authenticated
on public.route_stops for select
to authenticated
using (true);

drop policy if exists route_stops_admin_manage on public.route_stops;
create policy route_stops_admin_manage
on public.route_stops for all
to authenticated
using (public.current_profile_role() = 'admin')
with check (public.current_profile_role() = 'admin');

drop policy if exists buses_read_related on public.buses;
create policy buses_read_related
on public.buses for select
to authenticated
using (
    public.current_profile_role() = 'admin'
    or driver_id = auth.uid()
    or exists (
        select 1
        from public.students as student
        where student.bus_id = buses.id
          and student.parent_id = auth.uid()
    )
);

drop policy if exists buses_admin_manage on public.buses;
create policy buses_admin_manage
on public.buses for all
to authenticated
using (public.current_profile_role() = 'admin')
with check (public.current_profile_role() = 'admin');

drop policy if exists students_read_related on public.students;
create policy students_read_related
on public.students for select
to authenticated
using (
    parent_id = auth.uid()
    or public.current_profile_role() = 'admin'
);

drop policy if exists students_admin_manage on public.students;
create policy students_admin_manage
on public.students for all
to authenticated
using (public.current_profile_role() = 'admin')
with check (public.current_profile_role() = 'admin');

drop policy if exists trip_updates_read_related on public.trip_updates;
create policy trip_updates_read_related
on public.trip_updates for select
to authenticated
using (
    public.current_profile_role() = 'admin'
    or driver_id = auth.uid()
    or exists (
        select 1
        from public.students as student
        where student.bus_id = trip_updates.bus_id
          and student.parent_id = auth.uid()
    )
);

drop policy if exists trip_updates_insert_related on public.trip_updates;
create policy trip_updates_insert_related
on public.trip_updates for insert
to authenticated
with check (
    status in ('not_started', 'on_route', 'delayed', 'completed')
    and (
        public.current_profile_role() = 'admin'
        or (
            driver_id = auth.uid()
            and exists (
                select 1
                from public.buses as bus
                where bus.id = trip_updates.bus_id
                  and bus.driver_id = auth.uid()
            )
        )
    )
    and (
        current_stop_id is null
        or exists (
            select 1
            from public.buses as bus
            join public.route_stops as stop on stop.route_id = bus.route_id
            where bus.id = trip_updates.bus_id
              and stop.id = trip_updates.current_stop_id
        )
    )
);

drop policy if exists trip_updates_admin_manage on public.trip_updates;
create policy trip_updates_admin_manage
on public.trip_updates for all
to authenticated
using (public.current_profile_role() = 'admin')
with check (public.current_profile_role() = 'admin');

create or replace function public.update_my_bus_status(
    target_bus_id uuid,
    next_status text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
    if public.current_profile_role() is distinct from 'driver' then
        raise exception 'Only an assigned driver can update a bus status.';
    end if;

    if next_status is null
        or next_status not in ('not_started', 'on_route', 'delayed', 'completed') then
        raise exception 'The requested bus status is not allowed.';
    end if;

    update public.buses
    set current_status = next_status
    where id = target_bus_id
      and driver_id = auth.uid();

    if not found then
        raise exception 'This bus is not assigned to the signed-in driver.';
    end if;
end;
$$;

revoke all on function public.update_my_bus_status(uuid, text) from public;
grant execute on function public.update_my_bus_status(uuid, text) to authenticated;

-- Add demo route names and stops without creating duplicate rows.
insert into public.routes (route_name, description)
select sample.route_name, sample.description
from (
    values
        ('Green Park Route', 'Sample morning route'),
        ('Lakeview Route', 'Sample neighborhood route'),
        ('Hillview Route', 'Sample eastern route')
) as sample(route_name, description)
where not exists (
    select 1
    from public.routes as existing_route
    where existing_route.route_name = sample.route_name
);

insert into public.route_stops (route_id, stop_name, stop_order)
select route.id, stop.stop_name, stop.stop_order
from (
    values
        ('Green Park Route', 'Green Park Gate', 1),
        ('Green Park Route', 'City Library', 2),
        ('Green Park Route', 'Pine Avenue', 3),
        ('Green Park Route', 'Maple Apartments', 4),
        ('Green Park Route', 'Riverside School', 5),
        ('Lakeview Route', 'Lakeview Road', 1),
        ('Lakeview Route', 'Central Market', 2),
        ('Lakeview Route', 'Oak Street', 3),
        ('Lakeview Route', 'Riverside School', 4),
        ('Hillview Route', 'Hillview Circle', 1),
        ('Hillview Route', 'Garden Lane', 2),
        ('Hillview Route', 'East Park', 3),
        ('Hillview Route', 'Riverside School', 4)
) as stop(route_name, stop_name, stop_order)
join public.routes as route on route.route_name = stop.route_name
where not exists (
    select 1
    from public.route_stops as existing_stop
    where existing_stop.route_id = route.id
      and existing_stop.stop_order = stop.stop_order
);

-- After creating your Auth account, promote your own profile to admin:
-- update public.profiles
-- set role = 'admin'
-- where id = (select id from auth.users where email = 'your-admin-email@example.com');
