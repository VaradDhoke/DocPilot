import { applyForPromotion, approvePromotionRequest, getAllUsers, getDashboardUserDetails, getPendingPromotionRequests, getUserParticipatedActivities, updateUserDetails } from "./user.service.js";

export const getUsers = async (req, res) => {
    try {
        const result = await getAllUsers();

        return res.status(200).json({
            success: true,
            message: "Users retrieved successfully",
            data: result,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            error: {},
            message: "Failed to fetch users",
        });
    }
};

export const getUserDashboard = async (req, res) => {
    try {
        const result = await getDashboardUserDetails(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Dashboard data retrieved successfully",
            data: {
                user: result,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            error: {},
            message: "Failed to fetch dashboard data",
        });
    }
};

export const updateUserProfile = async (req, res) => {
    try {
        const updateData = req.body;

        const result = await updateUserDetails(req.user.id, updateData);

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: {
                user: result,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(400).json({
            success: false,
            error: {},
            message: error.message || "Failed to update profile",
        });
    }
};

export const getUserActivities = async (req, res) => {
    try {
        const { userId } = req.params;

        // Allow users to view their own activities, coordinators/admins can view any
        if (req.user.id !== userId && !["COORDINATOR", "ADMIN"].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                error: {},
                message: "Access denied",
            });
        }

        const result = await getUserParticipatedActivities(userId);

        return res.status(200).json({
            success: true,
            message: "User activities retrieved successfully",
            data: {
                activities: result,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            error: {},
            message: error.message || "Failed to fetch user activities",
        });
    }
};

export const applyPromotion = async (req, res) => {
    try {
        const result = await applyForPromotion(req.user.id);

        return res.status(200).json({
            success: true,
            message: result.message,
            data: {
                requestedRole: result.requestedRole,
                expiresAt: result.expiresAt,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(400).json({
            success: false,
            error: {},
            message: error.message || "Failed to apply for promotion",
        });
    }
};

export const getPromotionRequests = async (req, res) => {
    try {
        const result = await getPendingPromotionRequests();

        return res.status(200).json({
            success: true,
            message: "Promotion requests retrieved successfully",
            data: {
                requests: result,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            error: {},
            message: "Failed to fetch promotion requests",
        });
    }
};

export const approvePromotion = async (req, res) => {
    try {
        const { userId } = req.params;
        const { requestIndex } = req.body;

        const result = await approvePromotionRequest(userId, requestIndex);

        return res.status(200).json({
            success: true,
            message: result.message,
            data: {
                newRole: result.newRole,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(400).json({
            success: false,
            error: {},
            message: error.message || "Failed to approve promotion",
        });
    }
};