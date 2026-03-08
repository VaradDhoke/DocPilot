import express from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { registerActivity } from "./activity.controller.js";

const router = express.Router()

/**
 * @swagger
 * /activity/registerActivity:
 *   post:
 *     summary: Register a new activity
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - activityName
 *               - activityDate
 *             properties:
 *               activityName:
 *                 type: string
 *                 description: Name of the activity
 *               activityDate:
 *                 type: string
 *                 description: Date of the activity
 *               volunteers:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of volunteer IDs
 *               photosLink:
 *                 type: string
 *                 description: Link to photos
 *               hrs:
 *                 type: string
 *                 description: Hours spent
 *     responses:
 *       200:
 *         description: Activity registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Activity registered successfully!"
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - insufficient permissions
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Failed to register activity!"
 */
router.post(
    "/registerActivity",
    authenticate,
    authorizeRoles("COORDINATOR"),
    registerActivity
);

export default router;