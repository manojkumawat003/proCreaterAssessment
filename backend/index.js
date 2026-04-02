const app = require('./app');
const PORT = 3001;

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n========================================`);
  console.log(`SERVICE BOOKING BACKEND IS RUNNING (LOCAL)`);
  console.log(`Port: ${PORT}`);
  console.log(`Time: ${new Date().toLocaleString()}`);
  console.log(`========================================\n`);
});

process.on('SIGINT', () => {
  console.log('\nStopping local server...');
  server.close(() => process.exit(0));
});
