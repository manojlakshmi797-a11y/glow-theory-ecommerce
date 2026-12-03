# React + Vite

## Admin dashboard

Start JSON Server with `npm run server` and the app with `npm run dev`. The
frontend reads the API URL from `VITE_API_URL` (defaults are not configured in
code; see `.env` for local development).

To grant admin access in this local demo, set `"role": "admin"` on the intended
user record in `db.json`. Then open `/admin/login` and sign in with that
account's email and password. Public registration does not grant admin access.
No administrator account is preconfigured. The Admin link in the storefront
opens the sign-in page; after signing in, it links to the dashboard.
The admin session is held in `sessionStorage` and ends when the admin logs out
or closes the browser tab.

The protected admin dashboard at `/admin` includes product create/edit/delete
with pagination, user listing and block/unblock controls, and order detail and
status management. Data is loaded from JSON Server into Redux; successful
changes update the Redux state without a page reload. Blocked users cannot sign
in through the customer login.

This project uses an unauthenticated JSON Server API and client-side role
checks; it is suitable for local/demo use only. JSON Server exposes the
development user data, including passwords. A production deployment must use
a backend that securely handles credentials and enforces authentication and
authorization on every API operation.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
