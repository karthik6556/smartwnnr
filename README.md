# SmartWNNR Admin Dashboard

Welcome! This project is a MEAN stack admin dashboard built to feel like a real CRM/analytics control room. It includes live analytics, user management, content workflows, and optional SSO so you can demo a full admin experience end to end.

## What you get
- A polished analytics dashboard with live KPIs and charts
- Real-time updates streamed to the UI
- Admin tools for user roles and content moderation
- Secure authentication with role-based authorization
- A seeded database so the app looks alive on first run

## Tech stack explained
- MongoDB: document database that stores users, content, and order data for metrics.
- Mongoose: schema and query layer on top of MongoDB, used for aggregations and models.
- Express.js: REST API layer, routing, and middleware for auth and RBAC.
- Node.js: runtime for the API and real-time server.
- Angular: single-page app with standalone components, routing, and reactive forms.
- Chart.js + ng2-charts: data visualization for time-series and sales charts.
- Socket.IO: pushes live metric updates to the dashboard every few seconds.
- JWT: stateless authentication tokens for API calls.
- OpenID Connect (OIDC): optional SSO login flow using `openid-client`.
- bcryptjs: password hashing for local logins.
- dotenv: loads environment variables from `.env`.
- cors + morgan: security headers and request logging.

## Project layout
- `server/`: Node + Express API, MongoDB models, auth, and metrics services.
- `client/`: Angular dashboard UI, charts, and admin pages.
- `server/src/routes/`: API endpoints for auth, metrics, users, and content.
- `server/src/services/metrics.js`: analytics aggregation and time-series generation.
- `client/src/app/pages/`: dashboard, users, content, and login screens.

## Run locally
1. Make sure MongoDB is running on your machine.
2. Copy environment config:

```bash
cd server
cp .env.example .env
```

3. Start the API:

```bash
cd server
npm install
npm run dev
```

4. Start the Angular client in a new terminal:

```bash
cd client
npm install
npm start
```

5. Open the app at `http://localhost:4200`.

If you are on PowerShell and npm scripts are blocked, use:

```bash
cmd /c npm install
cmd /c npm run dev
```

## Environment configuration
- `MONGODB_URI`: MongoDB connection string.
- `JWT_SECRET`: secret for signing JWTs.
- `CORS_ORIGIN`: allowed client origin.
- `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`: demo admin credentials.
- `OIDC_ISSUER_URL`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_REDIRECT_URI`: enable SSO.
- `CLIENT_SSO_REDIRECT`: where the API sends users after SSO.

## Demo login
- Email: `admin@smartwnnr.dev`
- Password: `Admin@123`

## Notes
- The server seeds sample users, content, and orders on first run.
- Update `client/src/app/config.ts` if your API runs on another host or port.

- ## issues
content in the content page can be seen when the button "add content " is pressed 
