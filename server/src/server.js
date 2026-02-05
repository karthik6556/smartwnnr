require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { connectDb } = require('./db');
const { seedDatabase } = require('./seed');
const { getMetricsSnapshot } = require('./services/metrics');

const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await connectDb();
    await seedDatabase();

    const server = http.createServer(app);
    const io = new Server(server, {
      cors: {
        origin: (process.env.CORS_ORIGIN || 'http://localhost:4200')
          .split(',')
          .map((item) => item.trim()),
        credentials: true
      }
    });

    io.on('connection', (socket) => {
      socket.emit('connected', { message: 'Realtime analytics connected.' });
    });

    setInterval(async () => {
      try {
        const snapshot = await getMetricsSnapshot();
        io.emit('metrics:update', snapshot);
      } catch (error) {
        // ignore transient errors
      }
    }, 5000);

    server.listen(PORT, () => {
      console.log(`SmartWNNR API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server', error);
    process.exit(1);
  }
};

startServer();
