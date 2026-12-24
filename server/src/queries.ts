import { pool } from './db.ts';

export interface Message {
  id: number;
  type: 'text' | 'image';
  content: string;
  createdAt: Date;
  expiresAt: Date;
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
