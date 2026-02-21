import http from 'http';
import app from './src/app.js';
import connectDB from './src/config/db.js';

connectDB();

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

server.listen(PORT, () => {
    console.log(`Server is chalu on port ${PORT}`)
})