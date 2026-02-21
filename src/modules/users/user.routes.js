import express from "express";
import { getUsers } from "./user.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.get(
    "/getUsers",
    authenticate,
    getUsers
);

export default router;