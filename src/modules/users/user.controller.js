import { getAllUsers } from "./user.service.js";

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