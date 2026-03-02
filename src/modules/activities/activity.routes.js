import express from "express";
import { registerActivity } from "./activity.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router()

router.post(
    "/registerActivity",
    authenticate,
    authorizeRoles("COORDINATOR"),
    registerActivity
);

export default router;