# CityServe — City Service Marketplace (college project)

A Django + Bootstrap 5 service-marketplace demo: plumbers, electricians,
cleaners etc., with a dynamic homepage, live AJAX search/filtering, provider
profiles, a multi-step booking flow, booking status tracking, and simple
customer/provider dashboards. Everything shown on the frontend is pulled
from the database and editable from Django Admin — nothing is hardcoded
into the templates.

## 1. Setup

```bash
python -m venv venv
# Windows PowerShell:
venv\Scripts\Activate.ps1
# macOS/Linux:
source venv/bin/activate

python -m pip install -r requirements.txt

python manage.py migrate
python manage.py createsuperuser
python manage.py seed_data      # creates demo categories, providers, reviews, bookings

python manage.py runserver
```

Visit **http://127.0.0.1:8000/** for the site and **/admin/** for Django Admin.

## 2. Try it out

- **Homepage** — categories and featured providers, all from the DB.
- **Find a service** (`/search/`) — live filtering by category, location,
  price, rating, availability and verification, with sorting and pagination,
  all via a small JSON API (`/api/search/`) and vanilla JS (no full-page reloads).
- **Provider profile** — tabs for About / Services / Reviews / Availability.
- **Book now** — a 4-step booking flow (service → date & time → address →
  review) with basic double-booking prevention on the (provider, date, time)
  combination.
- **Booking tracking** — visual status timeline (Created → Accepted →
  On the way → Started → Completed), driven by the `Booking.status` field
  in Admin.
- **My bookings** (`/dashboard/customer/`) — demo phone-number lookup; try
  `9876500000` after seeding.
- **Admin dashboard** (`/dashboard/`) — staff-only. Shows total bookings,
  a breakdown by status (pending/confirmed/on the way/started/completed/
  cancelled), revenue from completed bookings, a recent-bookings table, and
  top-rated providers. Protected with Django's `@staff_member_required`, so
  you'll be redirected to `/admin/login/` first — log in with the
  superuser you created in step 1.

## 3. What's intentionally simplified

This covers the core marketplace flow end-to-end rather than every item in
the original spec, so it's realistic to finish and demo. Natural next steps
if you want to extend it:

- **Real customer authentication** — the customer "My bookings" page
  currently uses a phone-number lookup instead of login. Swap in Django's
  built-in `django.contrib.auth` (or `django-allauth`) and scope `Booking`
  to the logged-in user if you want that to be secure. The admin dashboard
  already uses real login (`@staff_member_required`).
- **Provider self-service login** — providers currently only manage their
  listings through Django Admin. A separate provider login (distinct from
  admin staff) with a scoped-down dashboard is a natural next step.
- **Real-time notifications** — the notification bell in the navbar is
  static markup. Wire it to the `Booking` model with a small polling
  endpoint (`setInterval` + fetch, same pattern as the search page), or move
  to Django Channels for true WebSockets later.
- **Provider self-service dashboard actions** — accept/reject/complete
  buttons that POST status changes (currently only editable from Admin).
- **Image uploads** — `Category.image` and `Provider.photo` fields already
  exist; the seed command just doesn't attach files. Add photos via Admin
  and they'll appear automatically (the templates already check `if
  provider.photo`).
- **Payments** — out of scope for a demo; would sit after "Review booking".

## 4. Project structure

```
cityserve/
  cityserve/              # settings, root urls
  marketplace/            # the one app: models, views, forms, admin, seed command
    management/commands/seed_data.py
  templates/marketplace/  # all HTML templates
  static/css/style.css    # design system (CSS variables, components)
  static/js/main.js       # live search + booking stepper
```

## 5. A note on how this was generated

This was scaffolded without the ability to run Django locally (no package
index access in that environment), so it hasn't been executed end-to-end —
it's written carefully against Django 5's APIs, but if something doesn't
run cleanly, check the error message first; it's most likely a small typo
rather than a structural issue.
