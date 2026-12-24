# Channels and messages

A channel list with unread counts, and the messages of the selected channel.

- `server/`: Node.js API with Express and plain SQL through `pg` (no ORM)
- `client/`: zoneless Angular 22 app with signals
- `seed.sql`: the sample data, unchanged

## Requirements

- **Node.js 24.15+ or 22.22.3+** (24 recommended). Angular 22 requires these versions, and the API runs its TypeScript files directly, which older Node versions cannot do. With nvm, run `nvm use` in the project folder: it reads `.nvmrc`.
- Docker, or your own PostgreSQL

## 1. Database

With Docker. PostgreSQL listens on port **5433**, so it does not clash with a local PostgreSQL:

```bash
docker compose up -d
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U postgres -d test_task < seed.sql
```

With your own PostgreSQL:

```bash
createdb test_task
psql -v ON_ERROR_STOP=1 -d test_task -f seed.sql
export DATABASE_URL=postgres://localhost/test_task
```

Some messages expire a few minutes after loading. Load `seed.sql` again to get fresh data.

## 2. API

```bash
cd server
npm install
npm start
```

The API listens on http://localhost:3001.

| Variable       | Default                                                 |
| -------------- | ------------------------------------------------------- |
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:5433/test_task` |
| `PORT`         | `3001`                                                  |

## 3. Client

In another terminal:

```bash
cd client
npm install
npm start
```

Open http://localhost:4200. The dev server forwards `/api` requests to the API on port 3001.

## Tests

```bash
cd client && npm test -- --watch=false
cd server && npm run typecheck
```

The client has unit tests (Vitest). The server has no tests, only a type check.

## API

`GET /api/channels?userId=1`: all channels, each with its latest active message and the number of active messages that the user has not read.

```json
[
  {
    "id": 1,
    "name": "General",
    "latestMessage": {
      "id": 4,
      "type": "text",
      "content": "The meeting room is free for the next minute.",
      "createdAt": "2026-12-24T16:19:02.000Z",
      "expiresAt": "2026-12-24T16:30:02.000Z"
    },
    "unreadCount": 3
  },
  { "id": 5, "name": "Random", "latestMessage": null, "unreadCount": 0 }
]
```

`GET /api/channels/:channelId/messages`: the active messages of a channel, oldest first. Returns 404 if the channel does not exist.

A message is active if `expires_at` is in the future. Invalid IDs return 400.

## Things to try

- Add a message while the app is running. It appears within 5 seconds:
  ```sql
  INSERT INTO messages (channel_id, type, content, expires_at)
  VALUES (1, 'text', 'Hello', now() + interval '1 minute');
  ```
- Stop the API. The page shows a warning, keeps the loaded messages, and still removes each one when it expires.
- Switch the user in the header to see the unread counts change.
