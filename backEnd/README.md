# TaskFlow API v2 — upgraded from the actual Day 5 company backend

This archive preserves `backEnd/`, singular `.controller.js`, `.service.js`, `.model.js`, `middleware/`, the `data/taskRepository.js` layer, Pino/request IDs, the original health and static routes, the optional unused Redis config, and the Mocha test scaffold. Day 5 already used Mongoose. Day 6 extends that schema and adds authentication/authorization. The service supplies membership and ownership filters to the repository; direct repository access is not an HTTP API.

The frontend already fetches arrays with `X-Total-Count` and uses polling rather than Socket.IO. The public socket room and reset route were removed. The old seed file is retained only as reference, not executed; new accounts start empty and create their own boards. Legacy string-ID tasks are not migrated automatically. Attachment limits retain five files per task (2 MiB each); the old global 50-file shared-board limit is not carried forward. Server-side task filtering supports board/status/priority and pagination; the current frontend performs search, sort and UI filters locally. Errors retain the Day 5 `{error:{code,message}}` shape, supported by the new frontend.

## Start

Requires Node.js 20+ and MongoDB running as a replica set (e.g. Atlas). MongoDB standalone supports ordinary CRUD but not the move transaction. For a local replica set, configure it and run `rs.initiate()` once in mongosh. Set MONGO_DATABASE=taskflow_day6 (a fresh database); existing Day 5 tasks need a deliberate migration to set `board` and `createdBy`, normalize statuses and map IDs. This implementation does not migrate or delete existing data.

```sh
npm install
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
# Paste the generated secret into .env, configure MONGO_URI and CLIENT_ORIGIN.
npm start
npm run test:unit
npm test
```

Use the externally exposed backend URL in SandboxPro. Set CLIENT_ORIGIN to the exact frontend origin (scheme, hostname and port, without a trailing slash). For a genuinely cross-site HTTPS client, use NODE_ENV=production and COOKIE_SAME_SITE=none; browser third-party cookie restrictions can still block cookies. Use `credentials: 'include'` for auth requests and send `Authorization: Bearer <accessToken>` on protected requests. Keep access tokens in memory, and serialize refresh requests to prevent refresh races. The refresh cookie is HttpOnly; do not read it in JavaScript. Each refresh rotates an opaque random token in an atomic DB update, with a fixed seven-day server-side expiry. Old tokens cannot be reused; this teaching version does not implement token-family replay detection. Logout revokes the matching session. Access-token validation checks that the session still exists.

## API flow

1. `POST /api/v1/auth/register` body `{ "name": "Rahul", "email": "rahul@example.com", "password": "a-long-password" }`. Save returned accessToken and retain the cookie. New users always have role `member`.
2. `POST /api/v1/boards` body `{ "name": "Engineering" }`. Use returned `_id` as board ID.
3. `POST /api/v1/tasks` body `{ "title": "Write login API", "board": "BOARD_ID", "priority": "high" }`. Use returned `id` as task ID.
4. `GET /api/v1/tasks?board=BOARD_ID&status=todo&page=1&limit=20`. The response is a task array; `X-Total-Count` contains total matching documents. Default page size is 50.
5. `PATCH /api/v1/tasks/TASK_ID` body `{ "completed": true }` or `{ "status": "done" }`.
6. Register/login another account, then call `POST /api/v1/boards/BOARD_ID/members` as the board owner with `{ "userId": "OTHER_USER_ID" }`.
7. `GET /api/v1/boards/BOARD_ID/stats` returns counts by status, overdue and assignee.
8. Create a second board. `PATCH /api/v1/tasks/TASK_ID/move` body `{ "board": "DESTINATION_BOARD_ID" }` moves the task and updates both board timestamps within one transaction. If the current assignee is not in the destination, the assignee is cleared.
9. `POST /api/v1/auth/refresh` with cookie rotates the refresh token; `POST /api/v1/auth/logout` clears the cookie and revokes the current session.

All board/task endpoints require Bearer authorization. Board members can read and create tasks and comment; creator, assignee or admin who is a board member can edit, move or attach; only the creator or admin who is a board member can delete. Moving requires membership of both boards. Board owner or admin member can add members. Admins do not automatically gain visibility into unrelated boards. No public role promotion; for a development demo only, a trusted database operator may run `db.users.updateOne({email: "admin@example.com"}, {$set: {role: "admin"}})` in the correct database after the account is registered. `GET /api/v1/admin/check` demonstrates requireRole('admin').

Status values chosen here: `todo`, `in-progress`, `done`; priority values: `low`, `medium`, `high`. `completed` remains a derived boolean for the older UI. Upload field is `file`, maximum 2 MB/file and 5 files/task. Upload returns the updated task with attachment metadata, not the file buffer; downloads are sent as attachments. Comments are limited to 200/task. These limits bound document growth; external object storage and separate comments are better for larger scale. User-submitted strings should be rendered as text, never as trusted HTML (`dangerouslySetInnerHTML`) on the frontend. This API does not itself render HTML.

## Index demonstration

After creating tasks, run `npm run explain -- BOARD_ID`. Look for the compound index `board_1_status_1_dueDate_1` and compare `nReturned`, `totalKeysExamined`, `totalDocsExamined`. The optimizer may choose another plan for very small datasets. This script runs against your actual DB; no fabricated explain output is provided.

## Testing / production notes

`npm run test:unit` runs validation tests; `npm test` runs Mocha/Supertest against a randomly named isolated MongoDB database. A live smoke test is described below. Dependencies and a live MongoDB replica set were not available in the creation environment; JavaScript parsing and relative-import checks were verified. Do not treat this as a production security audit. Before deployment, test the full client flow, rotate secrets, use HTTPS, set TRUST_PROXY only to the verified number of proxy hops, consider distributed rate limiting, improve refresh reuse detection, and review upload storage/scanning. For deployment with existing data, write and test a migration before switching databases.

Live checks: register two users; check anonymous GET /tasks is 401; create board and task; check outsider GET/PATCH/DELETE returns 403; add outsider as member and check read succeeds but delete still fails; assign task and verify edit succeeds; verify admin role cannot read unrelated board; check stats; move to another board as a member; test move into a board where user is not a member; refresh twice with the first cookie (second request should be 401); logout and check prior access token fails. Use unique accounts and a disposable database. Run auth tests across enough time/IPs to respect the 10-request limit.
