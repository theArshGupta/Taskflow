# Day 6 implementation — file-by-file

## Retained and modified
- `index.js`: same Express entry point, request IDs, Pino, health/static/OpenAPI routes and graceful shutdown. Mounts all secured routes and initializes indexes. Rejects legacy tasks without owners rather than reseeding.
- `config/db.js`: existing named Mongo database setting and Mongoose connection, adds connection pool size.
- `config/env.js`: validates secret, one allowed frontend origin, cookie policy and trusted proxy setting.
- `models/task.model.js`: ObjectId primary key, status, board, assignee, creator, timestamps, comments and compound index; derives completed.
- `data/taskRepository.js`: findAll, findById, insert, update, remove, addAttachment, findFile and new addComment; performs Mongoose CRUD and hides file buffers.
- `services/task.service.js`: listTasks, getTask, createTask, updateTask, deleteTask, attachFile and getAttachment preserve their responsibilities; now take authenticated user details. New toggleTask, addComment, moveTask. Private permission helpers protect task access and writes.
- `controllers/task.controller.js`: original list/get/create/update/remove/attach/download names; accepts req.auth and passes it to services; new comment/move/toggle handlers. List returns array with X-Total-Count to match the upgraded frontend; attachment creation returns updated task.
- `routes/task.routes.js`: requireAuth, ObjectId and request validation, plus new endpoints.
- `middleware/validate.js`: request-object and ObjectId checks; field validation lives in utils/validation.utils.js.
- `middleware/errors.js`: preserves structured error shape; handles Mongoose validation, duplicate keys and upload errors.
- `package.json`, `nodemon.json`, `.env.example`, `openapi.yaml`, `public/index.html`, `tests/setup.js`, `tests/task.test.js`: updated to new API and runtime.

## Added
- `models/user.model.js`: unique normalized email, password hash, role.
- `models/board.model.js`: owner, member references and transaction metadata.
- `models/session.model.js`: hashed refresh token, user reference and TTL index.
- `controllers/auth.controller.js` / `services/auth.service.js` / `routes/auth.routes.js`: register, login, refresh, logout; 15-minute access token and seven-day refresh session.
- `controllers/board.controller.js` / `services/board.service.js` / `routes/board.routes.js`: create/list/get boards, add member and aggregate stats.
- `middleware/auth.js`: requireAuth, requireRole, requireTrustedOrigin.
- `middleware/upload.js`: 2 MB memory upload.
- `config/security.js`: Helmet, CORS, auth rate limiting and cookie options.
- `routes/index.js`: mounts auth, board and task routers and admin example.
- `utils/validation.utils.js`: normalizeEmail, validatePassword, objectId, taskFields, pagination, other validation helpers.
- `scripts/explain.js`, `tests/validation.unit.js`, Postman collection and setup documentation.

## Intentionally retired
- `config/socket.js`, `tests/socket.test.js`: old public room was not authorized. Current frontend uses 30-second polling.
- Public `/tasks/reset` and automatic 10-task seed on startup: incompatible with private user boards. `data/seedTasks.js` retained for reference only.
- `examples/repository-check.js`: old shared-board test replaced by authenticated API tests.
- Old client-selected task IDs, old list response wrapper and server-side q/sort parameters: the current frontend uses MongoDB ObjectIds, array plus X-Total-Count, and local search and sorting. Old database is not migrated.

## Unchanged
- `config/logger.js`, `config/redis.js` (optional, unused by the API), `middleware/requestId.js`, remaining Node.js learning examples, `tests/index.test.js` health/static tests.
