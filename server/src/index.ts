import express, { type ErrorRequestHandler } from 'express';
import { channelExists, getActiveMessages, getChannels } from './queries.ts';

const PORT = Number(process.env.PORT ?? 3001);
const MAX_POSTGRES_INTEGER = 2_147_483_647;

/** Returns the value as a valid ID, or null if it is not one. */
function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= MAX_POSTGRES_INTEGER ? id : null;
}

const app = express();

app.get('/api/channels', async (req, res) => {
  const userId = parseId(req.query.userId);
  if (userId === null) {
    res.status(400).json({ error: 'userId must be a positive integer' });
    return;
  }
  res.json(await getChannels(userId));
});

app.get('/api/channels/:channelId/messages', async (req, res) => {
  const channelId = parseId(req.params.channelId);
  if (channelId === null) {
    res.status(400).json({ error: 'channelId must be a positive integer' });
    return;
  }
  if (!(await channelExists(channelId))) {
    res.status(404).json({ error: 'Channel not found' });
    return;
  }
  res.json(await getActiveMessages(channelId));
});

const handleError: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
};
app.use(handleError);

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
