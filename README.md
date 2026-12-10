# Peter Frames

Peter Frames is a React/Vite eyewear storefront with interactive 3D frame visuals. The repository also contains a Spring Boot API that supports MySQL and PostgreSQL.

## Frontend

```powershell
cd frontend
npm ci
npm run dev
```

Run frontend checks with `npm test` and create a production build with `npm run build`.

The current storefront uses a local sample catalog. Login and checkout are demos: they do not call the backend, create real orders, or process payments.

## Backend

Requirements: Java 17+, Maven, and a reachable MySQL or PostgreSQL database. The default local URL uses MySQL.

Set the backend environment variables listed in `.env.example` in your shell, then run:

```powershell
mvn spring-boot:run
```

The API defaults to `http://localhost:8080`. Never commit `.env` or production credentials.

## Deployment

- **Vercel:** set the project root directory to `frontend`; use the existing Vite build settings (`npm run build`, output `dist`).
- **Render:** create a Blueprint from the repository root `render.yaml`. It connects the backend to the existing `peter-frames-db` PostgreSQL database and generates JWT and admin passwords. The admin username is `admin`. Add Razorpay test credentials directly to the Render service's environment settings to enable payment-order creation; do not copy the local `.env` file to Render.
- The standalone `frontend/` storefront currently uses a sample catalog and demo login/checkout overlays; it is not wired to the backend API. Setting `VITE_API_BASE_URL` and backend `CORS_ALLOWED_ORIGINS` alone will not enable real storefront login or checkout; that frontend integration is still required.
