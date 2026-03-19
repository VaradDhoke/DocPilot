import express from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { approvePromotionBodySchema, updateUserProfileBodySchema, userIdParamsSchema } from "../../validators/users/user.schemas.js";
import { applyPromotion, approvePromotion, getPromotionRequests, getUserActivities, getUserDashboard, getUsers, updateUserProfile } from "./user.controller.js";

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
    authorizeRoles("COORDINATOR", "ADMIN"),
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
 *                     promotionRequests:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           requestedRole:
 *                             type: string
 *                             enum: [COORDINATOR, ADMIN]
 *                           appliedAt:
 *                             type: string
 *                             format: date-time
 *                           expiresAt:
 *                             type: string
 *                             format: date-time
 *                           status:
 *                             type: string
 *                             enum: [PENDING, APPROVED, EXPIRED, REJECTED]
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

/**
 * @swagger
 * /users/apply-promotion:
 *   post:
 *     summary: Apply for role promotion
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Promotion application submitted successfully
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
 *                   example: "Promotion request to COORDINATOR submitted successfully. Valid for 1 hour."
 *                 data:
 *                   type: object
 *                   properties:
 *                     requestedRole:
 *                       type: string
 *                       enum: [COORDINATOR, ADMIN]
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Bad request - invalid role or active request exists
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
router.post(
    "/apply-promotion",
    authenticate,
    applyPromotion
);

/**
 * @swagger
 * /users/promotion-requests:
 *   get:
 *     summary: Get all pending promotion requests
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Promotion requests retrieved successfully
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
 *                   example: "Promotion requests retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     requests:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           userId:
 *                             type: string
 *                           username:
 *                             type: string
 *                           email:
 *                             type: string
 *                           currentRole:
 *                             type: string
 *                             enum: [VOLUNTEER, COORDINATOR, ADMIN]
 *                           requestedRole:
 *                             type: string
 *                             enum: [COORDINATOR, ADMIN]
 *                           appliedAt:
 *                             type: string
 *                             format: date-time
 *                           expiresAt:
 *                             type: string
 *                             format: date-time
 *                           requestIndex:
 *                             type: integer
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - admin access required
 *       500:
 *         description: Internal server error
 */
router.get(
    "/promotion-requests",
    authenticate,
    authorizeRoles("ADMIN"),
    getPromotionRequests
);

/**
 * @swagger
 * /users/approve-promotion/{userId}:
 *   post:
 *     summary: Approve a promotion request
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user whose promotion request to approve
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               requestIndex:
 *                 type: integer
 *                 description: Index of the promotion request in the user's promotionRequests array
 *                 example: 0
 *     responses:
 *       200:
 *         description: Promotion approved successfully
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
 *                   example: "User john_doe has been promoted to COORDINATOR"
 *                 data:
 *                   type: object
 *                   properties:
 *                     newRole:
 *                       type: string
 *                       enum: [COORDINATOR, ADMIN]
 *       400:
 *         description: Bad request - invalid request or expired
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
 *       403:
 *         description: Forbidden - admin access required
 *       500:
 *         description: Internal server error
 */
router.post(
    "/approve-promotion/:userId",
    authenticate,
    authorizeRoles("ADMIN"),
    validate({ params: userIdParamsSchema, body: approvePromotionBodySchema }),
    approvePromotion
);

export default router;
