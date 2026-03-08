import { getAllUsers, getDashboardUserDetails, updateUserDetails } from "./user.service.js";

export const getUsers = async (req, res) => {
    try {
        const result = await getAllUsers();

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch users",
        });
    }
};

export const getUserDashboard = async (req, res) => {
    try {
        const result = await getDashboardUserDetails(req.user.id);

        return res.status(200).json({
            success: true,
            user: result,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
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
            user: result,
        });
    } catch (error) {
        console.error(error);
        return res.status(400).json({
            success: false,
            message: error.message || "Failed to update profile",
        });
    }
};