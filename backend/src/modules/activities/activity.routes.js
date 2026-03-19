import express from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { addVolunteers, deleteActivity, getMyActivities, registerActivity, removeVolunteers, updateActivity } from "./activity.controller.js";
import {
    activityDeleteParamsSchema,
    activityIdParamsSchema,
    activityVolunteersBodySchema,
    registerActivityBodySchema,
    updateActivityBodySchema,
} from "../../validators/activities/activity.schemas.js";

const router = express.Router()

router.get(
    "/my-activities",
    authenticate,
    authorizeRoles("COORDINATOR"),
    getMyActivities
);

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
    validate({ body: registerActivityBodySchema }),
    registerActivity
);

/**
 * @swagger
 * /activity/deleteActivity/{id}:
 *   delete:
 *     summary: Delete an activity
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Activity ID
 *     responses:
 *       200:
 *         description: Activity deleted successfully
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
 *                   example: "Activity deleted successfully!"
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - insufficient permissions or not the coordinator
 *       404:
 *         description: Activity not found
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
 *                   example: "Failed to delete activity!"
 */
router.delete(
    "/deleteActivity/:id",
    authenticate,
    authorizeRoles("COORDINATOR"),
    validate({ params: activityDeleteParamsSchema }),
    deleteActivity
);

/**
 * @swagger
 * /activity/addVolunteers/{activityId}:
 *   post:
 *     summary: Add volunteers to an activity
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: activityId
 *         required: true
 *         schema:
 *           type: string
 *         description: Activity ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - volunteers
 *             properties:
 *               volunteers:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of user IDs to add as volunteers
 *     responses:
 *       200:
 *         description: Volunteers added successfully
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
 *                   example: "Volunteers added successfully"
 *                 activity:
 *                   $ref: '#/components/schemas/Activity'
 *       400:
 *         description: Bad request - invalid volunteers array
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
 *                   example: "Volunteers must be a non-empty array"
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - user is not a coordinator of this activity
 *       404:
 *         description: Activity not found
 *       500:
 *         description: Internal server error
 */
router.post(
    "/addVolunteers/:activityId",
    authenticate,
    authorizeRoles("COORDINATOR"),
    validate({
        params: activityIdParamsSchema,
        body: activityVolunteersBodySchema,
    }),
    addVolunteers
);

/**
 * @swagger
 * /activity/updateActivity/{activityId}:
 *   put:
 *     summary: Update activity details
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: activityId
 *         required: true
 *         schema:
 *           type: string
 *         description: Activity ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               activityName:
 *                 type: string
 *                 description: Name of the activity
 *               activityDate:
 *                 type: string
 *                 description: Date of the activity
 *               photosLink:
 *                 type: string
 *                 description: Link to photos
 *               hrs:
 *                 type: string
 *                 description: Hours spent
 *     responses:
 *       200:
 *         description: Activity updated successfully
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
 *                   example: "Activity updated successfully"
 *                 activity:
 *                   $ref: '#/components/schemas/Activity'
 *       400:
 *         description: Bad request - invalid fields or no valid fields provided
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
 *                   example: "No valid fields provided for update"
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - user is not a coordinator of this activity
 *       404:
 *         description: Activity not found
 *       500:
 *         description: Internal server error
 */
router.put(
    "/updateActivity/:activityId",
    authenticate,
    authorizeRoles("COORDINATOR"),
    validate({
        params: activityIdParamsSchema,
        body: updateActivityBodySchema,
    }),
    updateActivity
);

/**
 * @swagger
 * /activity/removeVolunteers/{activityId}:
 *   delete:
 *     summary: Remove volunteers from an activity
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: activityId
 *         required: true
 *         schema:
 *           type: string
 *         description: Activity ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - volunteers
 *             properties:
 *               volunteers:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of user IDs to remove as volunteers
 *     responses:
 *       200:
 *         description: Volunteers removed successfully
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
 *                   example: "Volunteers removed successfully"
 *                 activity:
 *                   $ref: '#/components/schemas/Activity'
 *       400:
 *         description: Bad request - invalid volunteers array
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
 *                   example: "Volunteers must be a non-empty array"
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - user is not a coordinator of this activity
 *       404:
 *         description: Activity not found
 *       500:
 *         description: Internal server error
 */
router.delete(
    "/removeVolunteers/:activityId",
    authenticate,
    authorizeRoles("COORDINATOR"),
    validate({
        params: activityIdParamsSchema,
        body: activityVolunteersBodySchema,
    }),
    removeVolunteers
);

export default router;
