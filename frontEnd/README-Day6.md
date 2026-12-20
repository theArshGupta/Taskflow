# TaskFlow Day 6 — Frontend

This frontend was modified directly from `TaskFlow-Day5-MongoDB-company(1).zip/frontEnd` and targets the separate `TaskFlow-Day6-Resumely-Backend.zip` API. Keep the old ZIP as a backup. This archive contains the frontend only; it does not replace or migrate the backend/database.

## Company compiler setup

1. Open the existing frontend in SandboxPro. Replace its `src` folder with the `frontEnd/src` folder here (including new folders). Keep the compiler's own scaffold and entry point. `src/index.js`, `src/App.js` and `src/main.jsx` are retained.
2. Check `package.json`: React, React DOM, `@reduxjs/toolkit` 2.8.2 and `react-redux` 9.2.0 are required. Existing testing-library entries are retained. Socket.IO client is no longer required by this backend version. No React Router or new runtime libraries were added.
3. Start the Day 6 backend on port 8080 and copy the actual exposed backend base URL into the frontend's sidebar **API** settings. Do not append `/api/v1`. The settings are accessible before login. The frontend reloads after the URL is saved.
4. Set backend `CLIENT_ORIGIN` to the exact browser frontend origin (scheme, hostname and port; no path or trailing slash). For same-site local HTTP development use `NODE_ENV=development` and `COOKIE_SAME_SITE=lax`. For cross-site HTTPS company previews use `NODE_ENV=production`, `COOKIE_SAME_SITE=none`, HTTPS and the appropriate `TRUST_PROXY` setting for your deployment. The browser must allow the cross-site refresh cookie; some preview iframes or browser privacy policies block it. Use a same-site frontend/API deployment if necessary. Do not store refresh tokens in localStorage or weaken CORS as a workaround.
5. Register a user, create a board, open it and create a task. There is no seeded board in the Day 6 backend. Existing Day 5 database tasks need a separate migration because board and creator are required.

## What changed

- `store/slices/authSlice.js`: user, access token and authentication status in memory.
- `services/api.js`: bearer header, credentialed requests, shared refresh request per tab, retry a 401 once, normalize backend error messages and read task arrays with X-Total-Count pagination. A 403 is not retried. Date strings are normalized for the original task form.
- `store/api/authApi.js` and `boardApi.js`: inject endpoints into the existing RTK Query API rather than adding new API reducers or middleware. Authentication mutations return only user details to the mutation cache.
- `store/index.js`: auth reducer, reset task and board caches on sign-out, disable Redux DevTools to avoid exposing authentication data in actions/state.
- `App.jsx`, `components/protected-route`, `components/auth-form`, `pages/login-page`, `pages/register-page`: authentication UI and route protection using existing hash navigation. Refresh is attempted on initial load.
- `pages/boards-page`, `components/board-selector`, `pages/board-stats-page`: create boards, add members using their user ID, filter by board and display server aggregation results.
- `components/task-form`, `task-card`, `task-attachments`, `pages/task-detail-page`, `pages/edit-task-page`, `utils/permissions.js`: board-aware creation, task status, assignee, conditional editing/deletion, authenticated downloads and upload controls.
- `components/task-comments`, `components/move-task`: comments and transaction-backed task moves.
- `hooks/useTasks.js`, `store/api/tasksApi.js`, `store/selectors/taskSelectors.js`, `store/thunks/taskThunks.js`, `store/slices/uiSlice.js`: retain original array cache, UI state, filters, starter-task import and optimistic writes. Import requires selecting a board. The server generates ObjectIds. Client-side filtering loads all authorized task pages; server-side aggregation is used on the board statistics page.
- `hooks/useLiveTasks.js`: replaces Socket.IO connection with polling status; active task queries poll every 30 seconds by default. Day 6 backend has no Socket.IO or shared reset endpoint, so the reset button is removed. The simulated fail-next-save demo remains.
- `layouts/root-layout`: existing layout, theme and API settings retained, with board navigation and account controls. `pages/learn-page`: Day 6 explanations added; previous lessons are historical.

## Test flow in the company compiler

- Register Rahul, create Engineering board, create task, add a comment, change task status, upload/download attachment and refresh the page to check session restoration.
- Register a second user in a separate browser profile, copy that user's ID from sidebar, return to Rahul's session and add the second user to Engineering. Before membership, they must not see its tasks. After membership, they can read/comment. Only the creator, assignee or member-admin can edit; only creator or member-admin can delete. The backend must enforce these rules even when manually calling its API.
- Create a second board and move a task; requires a MongoDB replica set or sharded cluster that supports transactions. Verify board stats and task lists. Public registration always creates member accounts, not admin accounts.
- Test logout and try opening a protected hash route; the login screen should appear.
- Verify refresh after token expiry (15 minutes) and browser reload. Refresh is serialized within one tab, not across tabs; simultaneous refresh in multiple tabs can invalidate the old token and require sign-in. Auth endpoints share a rate limit of 10 requests per 15 minutes; avoid repeated reloads/logins in quick succession.

## Verification performed

49 JavaScript/JSX source files passed TypeScript parser/transpilation syntax and relative-import existence checks. Six mocked API contract smoke tests passed (`node --test tests/api-contract.test.cjs`). These are not browser or actual server tests. Offline npm installation failed because dependencies are not cached in this environment; the live browser/compiler and MongoDB integration remain unverified. No backend changes were made in this frontend archive.
