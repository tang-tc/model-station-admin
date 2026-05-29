import app from './app.js';

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(`[Server] http://localhost:${PORT}`);
  console.log('[Server] users: admin / developer / operator   password: 123456');
});
