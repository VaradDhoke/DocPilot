import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import routes from './modules/index.js';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(morgan('dev')); // Logging middleware

/* ------------------ Global Middleware ------------------ */

// Security headers
app.use(helmet());

// Parse incoming JSON
app.use(express.json({ limit: "10kb" }));

// CORS configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    methods: ["POST", "GET", "PUT", "DELETE"],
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
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Serve static frontend files
app.use(express.static(path.join(__dirname, "../../frontend/dist")));

// Handle SPA routing (all routes go to index.html)
app.get(/.*/,(req, res) => {
  res.sendFile(path.join(__dirname, "../../frontend/dist/index.html"));
});

/* ------------------ Export App ------------------ */

export default app;