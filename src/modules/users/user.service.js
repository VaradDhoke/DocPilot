import { fetchUserById, fetchUsers, getUserActivities, updateUserById } from "./user.repository.js";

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

export const updateUserDetails = async (userId, updateData) => {
    // Fields that are allowed to be updated by the user
    const allowedFields = ["year", "branch", "div", "rollNo", "wantsPromotion"];
    
    // Filter the update data to only include allowed fields
    const filteredData = {};
    allowedFields.forEach((field) => {
        if (updateData.hasOwnProperty(field)) {
            filteredData[field] = updateData[field];
        }
    });

    if (Object.keys(filteredData).length === 0) {
        throw new Error("No valid fields provided for update");
    }

    const updatedUser = await updateUserById(userId, filteredData);

    if (!updatedUser) {
        throw new Error("User not found");
    }

    return {
        id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role,
        year: updatedUser.year || "N/A",
        branch: updatedUser.branch || "N/A",
        div: updatedUser.div || "N/A",
        rollNo: updatedUser.rollNo || "N/A",
        wantsPromotion: updatedUser.wantsPromotion,
        updatedAt: updatedUser.updatedAt,
    };
};

export const getUserParticipatedActivities = async (userId) => {
    const activities = await getUserActivities(userId);
    
    const activityData = activities.map((activity) => ({
        id: activity._id,
        activityName: activity.activityName,
        description: activity.description,
        date: activity.date,
        location: activity.location,
        coordinators: activity.coordinators,
        volunteers: activity.volunteers,
        createdAt: activity.createdAt,
        updatedAt: activity.updatedAt,
    }));
    
    return activityData;
};