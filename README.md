# Shree Krishna Hospital website

React/Vite frontend with an Express API and a MongoDB-backed enquiries dashboard.

## Local development

1. Make sure MongoDB is running locally on `127.0.0.1:27017`.
2. Copy `.env.example` to `.env`.
3. Set `ADMIN_EMAIL`, an `ADMIN_PASSWORD` with at least 8 characters, and a `SESSION_SECRET` with at least 32 characters. Longer passwords are safer.
4. Run `npm run dev`. The website opens at `http://localhost:5174`; the API runs on port `3001`.
5. Open `http://localhost:5174/admin` and sign in with the admin credentials from `.env`.

The public form accepts appointment requests and general enquiries. Appointment requests include the patient's preferred date and time, entered and shown in AM/PM format; admins check doctor availability, assign a doctor and confirmed appointment date/time, then mark the request confirmed. Requests are saved in the `enquiries` collection in the database named by `MONGODB_DATABASE`. Admins can search and filter requests by type, status, and received-date range, sort by date, update status, edit enquiry details, or permanently delete entries.

## Production

Set `NODE_ENV=production` and configure `MONGODB_URI`, `MONGODB_DATABASE`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` in the hosting provider's environment settings. Build the frontend with `npm run build`, then start the combined API and static site with `npm start`.

Do not commit `.env` or use development credentials in production. The application uses MongoDB driver's default connection-pool settings; tune them only if real traffic or connection metrics require it.
