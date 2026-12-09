# Peter Frames

Peter Frames is a React/Vite eyewear storefront with interactive 3D frame visuals. The repository also contains a Spring Boot API backed by MySQL.

## Frontend

```powershell
cd frontend
npm ci
npm run dev
```

Run frontend checks with `npm test` and create a production build with `npm run build`.

The current storefront uses a local sample catalog. Login and checkout are demos: they do not call the backend, create real orders, or process payments.

## Backend

Requirements: Java 17+, Maven, and a reachable MySQL database.

Set the backend environment variables listed in `.env.example` in your shell, then run:

```powershell
mvn spring-boot:run
```

The API defaults to `http://localhost:8080`. Never commit `.env` or production credentials.

## Deployment

- **Vercel:** set the project root directory to `frontend`; use the existing Vite build settings (`npm run build`, output `dist`).
- **Render:** deploy the root `Dockerfile` as a web service. Configure production secrets and connect a hosted MySQL database; the local MySQL URL is not usable by Render.
- Set backend `CORS_ALLOWED_ORIGINS` to the deployed frontend origin. The current demo storefront is not yet wired to these API endpoints.
