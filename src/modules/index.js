import express from 'express';
import authRoutes from './auth/auth.routes.js';
import userRoutes from './users/user.routes.js';

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);

export default router;
//will be imported as routes in app.js