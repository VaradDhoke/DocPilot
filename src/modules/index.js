import express from 'express';
import authRoutes from './auth/auth.routes.js';

const router = express.Router();

router.use("/auth", authRoutes);

export default router;
//will be imported as routes in app.js