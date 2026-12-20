# SAKARA NEWS

React, Vite and Express news platform. The frontend is in `src/`; the API is in `server/src/`.

## Local development

1. Copy `.env.example` to `.env` and replace the Atlas URI and secret placeholders. Keep `.env` private.
2. In MongoDB Atlas, create a database user and allow the development machine in Network Access.
3. Run `npm run dev:api` to start the API on port 3001 and `npm run dev` for the Vite frontend on port 5173.
4. Optional image uploads require Cloudinary credentials in `.env`.
5. Create the first administrator once:

   ```powershell
   Invoke-RestMethod -Method Post -Uri http://127.0.0.1:3001/api/auth/bootstrap-admin `
     -Headers @{ 'x-bootstrap-key' = '<ADMIN_BOOTSTRAP_KEY>' } `
     -ContentType 'application/json' `
     -Body '{"name":"Site Administrator","email":"admin@example.com","password":"<12-or-more-character-password>"}'
   ```

   Bootstrap is disabled after an administrator account exists. Create additional journalist accounts from an authenticated administrator session.

## Checks

- `npm run build` builds the frontend.
- `npm run test:api` runs backend unit tests.
- `npm run start:api` starts the API after environment variables are configured.

The site currently uses sample editorial content in `preview` mode. Set `VITE_CONTENT_MODE=api` for a deployment after the Atlas connection, Cloudinary configuration and first administrator are ready. In API mode the site displays API loading, empty and error states rather than presenting sample records as live reporting.
