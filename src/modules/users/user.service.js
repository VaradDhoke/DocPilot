import { fetchUserById, fetchUsers } from "./user.repository.js";

export const getAllUsers = async () => {
    const { users, total } = await fetchUsers();
    
    if (users.total == 0) {
        throw new Error("Database Empty");
    }

    const userData = users.map((user) =>({
        id: user._id,
        username: user.username,
    }));
    
    return userData;
};

export const getDashboardUserDetails = async (userId) => {
    const user = await fetchUserById(userId);
    
    if (!user) {
        throw new Error("User not found");
    }

    const userDetails = {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        year: user.year || "N/A",
        branch: user.branch || "N/A",
        div: user.div || "N/A",
        rollNo: user.rollNo || "N/A",
        wantsPromotion: user.wantsPromotion,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };

    return userDetails;
};