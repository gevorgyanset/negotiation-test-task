# Implementation notes

## What assumptions did I make?

- There’s no login or users table, so I added a selector in the header for the three user IDs in the sample data. Opening a channel doesn’t mark messages as read. The task only asks for unread counts.
- I show messages oldest first. For the latest active message, I use `created_at` and break ties with the higher `id`. So in Announcements the latest message is #9, not #8.
- I assume the browser and server clocks agree. The browser checks for expiry once a second, so a message can stay visible for up to an extra second in an active tab.
- If the API goes down, I keep the last successful result on screen with a warning and continue hiding expired messages locally.

## What did I change or reject in the AI’s output, and why?

I started over after the first AI-generated version and worked through the implementation step by step so I could explain every line.

The biggest change was replacing `rxResource` with a small `poll()` helper. In my experiment, reading `value()` after a failed request threw an exception. I wanted a failed refresh to leave the conversation visible, so `poll()` keeps the last successful response and reports the error separately.

I also found that expired messages disappeared from the conversation but stayed in the channel preview when the API was offline. I reused the same `Clock` in both places and added a regression test.

I corrected the Node.js requirements in the README to match the Angular CLI and removed `secure: false` from the dev proxy because it connects over HTTP.

## Which part of my solution is the weakest?

Every five seconds, the client requests the whole active conversation, including Base64 images, even in a hidden tab. Even when nothing changes, every image is downloaded again every five seconds. I’d first pause polling in hidden tabs and refresh when the user returns. Then I’d fetch only new messages using a cursor and keep expiring old ones locally.

Offline, the unread count can also become stale. The client only has the total, so it can’t tell whether an expired message was unread. The next successful poll corrects the count.

## Suggested index

PostgreSQL does not index foreign keys automatically, and every query filters messages by `channel_id`:

```sql
CREATE INDEX messages_channel_created_idx ON messages (channel_id, created_at DESC, id DESC);
```

It serves the messages page (filter by channel, ordered by time), the latest message per channel (the first non-expired row in index order) and the unread count. The primary key of `message_reads (message_id, user_id)` already covers the `NOT EXISTS` lookup. If expired messages pile up, `(channel_id, expires_at)` would skip them faster, at the cost of the ordering.
