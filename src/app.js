import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import routes from './modules/index.js';

const app = express();

/* ------------------ Global Middleware ------------------ */

// Security headers
app.use(helmet());

// Parse incoming JSON
app.use(express.json({ limit: "10kb" }));

// CORS configuration
app.use(
  cors({
    origin: ["http://localhost:5173"], // Allow Vite React dev server
    methods: ["POST", "GET", "PUT", "DELETE"],
    credentials: true,
  })
);

// Rate limiting (anti abuse)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // requests per IP
});

app.use(limiter);

/* ---------------- Mount API Routes ---------------- */

app.use("/api", routes);

/* ------------------ Export App ------------------ */

export default app;