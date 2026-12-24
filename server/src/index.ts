import express, { type ErrorRequestHandler } from 'express';

const PORT = Number(process.env.PORT ?? 3001);

const app = express();

const handleError: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
};
app.use(handleError);

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
