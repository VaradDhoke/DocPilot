import express from "express";
import { getUsers } from "./user.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

router.get(
    "/getUsers",
    authenticate,
    authorizeRoles("COORDINATOR"),
    getUsers
);

export default router;