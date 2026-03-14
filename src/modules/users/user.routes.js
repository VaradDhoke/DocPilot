import express from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { getUserActivities, getUserDashboard, getUsers, updateUserProfile } from "./user.controller.js";
import { updateUserProfileBodySchema, userIdParamsSchema } from "../../validators/users/user.schemas.js";

const router = express.Router();

/**
 * @swagger
 * /users/getUsers:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       username:
 *                         type: string
 *                       email:
 *                         type: string
 *                       role:
 *                         type: string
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
 *                   example: "Failed to fetch users"
 */
router.get(
    "/getUsers",
    authenticate,
    authorizeRoles("COORDINATOR"),
    getUsers
);

/**
 * @swagger
 * /users/getUserDashboard:
 *   get:
 *     summary: Get authenticated user's profile details
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     username:
 *                       type: string
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *                       enum: [VOLUNTEER, COORDINATOR, ADMIN]
 *                     year:
 *                       type: string
 *                       enum: [SE, TE]
 *                     branch:
 *                       type: string
 *                     div:
 *                       type: string
 *                     rollNo:
 *                       type: string
 *                     wantsPromotion:
 *                       type: boolean
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Unauthorized - authentication required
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
 *                   example: "Failed to fetch dashboard data"
 */
router.get(
    "/getUserDashboard",
    authenticate,
    getUserDashboard
);

/**
 * @swagger
 * /users/updateProfile:
 *   put:
 *     summary: Update authenticated user's profile details
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               year:
 *                 type: string
 *                 enum: [SE, TE]
 *                 description: Academic year
 *               branch:
 *                 type: string
 *                 enum: [COMPS, AI&DS, IT, MECH, CHEM, CIVIL, CIVIL&INFRA, EXTC]
 *                 description: Branch of study
 *               div:
 *                 type: string
 *                 enum: [A, B, C]
 *                 description: Division
 *               rollNo:
 *                 type: string
 *                 description: Roll number
 *               wantsPromotion:
 *                 type: boolean
 *                 description: Whether user wants promotion
 *     responses:
 *       200:
 *         description: Profile updated successfully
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
 *                   example: "Profile updated successfully"
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     username:
 *                       type: string
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *                       enum: [VOLUNTEER, COORDINATOR, ADMIN]
 *                     year:
 *                       type: string
 *                       enum: [SE, TE]
 *                     branch:
 *                       type: string
 *                     div:
 *                       type: string
 *                     rollNo:
 *                       type: string
 *                     wantsPromotion:
 *                       type: boolean
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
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
 *       401:
 *         description: Unauthorized - authentication required
 *       500:
 *         description: Internal server error
 */
router.put(
    "/updateProfile",
    authenticate,
    validate({ body: updateUserProfileBodySchema }),
    updateUserProfile
);

/**
 * @swagger
 * /users/{userId}/activities:
 *   get:
 *     summary: Get all activities a user has participated in
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user
 *     responses:
 *       200:
 *         description: Activities retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 activities:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       activityName:
 *                         type: string
 *                       description:
 *                         type: string
 *                       date:
 *                         type: string
 *                         format: date
 *                       location:
 *                         type: string
 *                       coordinators:
 *                         type: array
 *                         items:
 *                           type: string
 *                       volunteers:
 *                         type: array
 *                         items:
 *                           type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - access denied
 *       500:
 *         description: Internal server error
 */
router.get(
    "/:userId/activities",
    authenticate,
    validate({ params: userIdParamsSchema }),
    getUserActivities
);

export default router;
