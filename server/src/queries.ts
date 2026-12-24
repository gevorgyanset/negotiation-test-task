import { pool } from './db.ts';

export interface Message {
  id: number;
  type: 'text' | 'image';
  content: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface Channel {
  id: number;
  name: string;
  latestMessage: Message | null;
  unreadCount: number;
}

export async function channelExists(channelId: number): Promise<boolean> {
  const { rowCount } = await pool.query('SELECT 1 FROM channels WHERE id = $1', [channelId]);
  return rowCount === 1;
}

/** Active (not expired) messages of a channel, oldest first. */
export async function getActiveMessages(channelId: number): Promise<Message[]> {
  const { rows } = await pool.query<Message>(
    `SELECT id, type, content, created_at AS "createdAt", expires_at AS "expiresAt"
     FROM messages
     WHERE channel_id = $1 AND expires_at > now()
     ORDER BY created_at, id`,
    [channelId],
  );
  return rows;
}

/**
 * All channels, each with its latest active message and the number of
 * active messages that the user has not read.
 */
export async function getChannels(userId: number): Promise<Channel[]> {
  const { rows } = await pool.query(
    `SELECT
       c.id,
       c.name,
       latest.id         AS latest_id,
       latest.type       AS latest_type,
       latest.content    AS latest_content,
       latest.created_at AS latest_created_at,
       latest.expires_at AS latest_expires_at,
       unread.count      AS unread_count
     FROM channels c
     LEFT JOIN LATERAL (
       SELECT m.id, m.type, m.content, m.created_at, m.expires_at
       FROM messages m
       WHERE m.channel_id = c.id AND m.expires_at > now()
       ORDER BY m.created_at DESC, m.id DESC
       LIMIT 1
     ) latest ON true
     CROSS JOIN LATERAL (
       SELECT count(*)::int AS count
       FROM messages m
       WHERE m.channel_id = c.id
         AND m.expires_at > now()
         AND NOT EXISTS (
           SELECT 1 FROM message_reads r
           WHERE r.message_id = m.id AND r.user_id = $1
         )
     ) unread
     ORDER BY c.id`,
    [userId],
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    latestMessage:
      row.latest_id === null
        ? null
        : {
            id: row.latest_id,
            type: row.latest_type,
            content: row.latest_content,
            createdAt: row.latest_created_at,
            expiresAt: row.latest_expires_at,
          },
    unreadCount: row.unread_count,
  }));
}
