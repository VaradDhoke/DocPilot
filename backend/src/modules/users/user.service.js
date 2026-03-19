import { addPromotionRequest, fetchUserById, fetchUsers, fetchUsersWithPendingPromotions, getUserActivities, updatePromotionRequestStatus, updateUserById, updateUserRole } from "./user.repository.js";

export const getAllUsers = async () => {
    const { users, total } = await fetchUsers();
    
    if (total === 0) {
        throw new Error("Database Empty");
    }

    const userData = users.map((user) =>({
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        year: user.year || "N/A",
        branch: user.branch || "N/A",
        div: user.div || "N/A",
        rollNo: user.rollNo || "N/A",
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
        promotionRequests: user.promotionRequests || [],
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };

    return userDetails;
};

export const updateUserDetails = async (userId, updateData) => {
    // Fields that are allowed to be updated by the user
    const allowedFields = ["year", "branch", "div", "rollNo"];
    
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

export const applyForPromotion = async (userId) => {
    const user = await fetchUserById(userId);
    
    if (!user) {
        throw new Error("User not found");
    }

    // Determine requested role based on current role
    let requestedRole;
    if (user.role === "VOLUNTEER") {
        requestedRole = "COORDINATOR";
    } else if (user.role === "COORDINATOR") {
        requestedRole = "ADMIN";
    } else {
        throw new Error("Invalid role for promotion application");
    }

    // Check for active pending promotion request
    const activeRequest = user.promotionRequests.find(
        (req) => req.status === "PENDING" && new Date() < req.expiresAt
    );

    if (activeRequest) {
        throw new Error("You already have an active promotion request. Please wait for it to expire or be processed.");
    }

    // Create new promotion request
    const appliedAt = new Date();
    const expiresAt = new Date(appliedAt.getTime() + 60 * 60 * 1000); // 1 hour

    const promotionRequest = {
        requestedRole,
        appliedAt,
        expiresAt,
        status: "PENDING",
    };

    const updatedUser = await addPromotionRequest(userId, promotionRequest);

    return {
        message: `Promotion request to ${requestedRole} submitted successfully. Valid for 1 hour.`,
        requestedRole,
        expiresAt,
    };
};

export const getPendingPromotionRequests = async () => {
    const users = await fetchUsersWithPendingPromotions();
    
    const requests = [];
    users.forEach(user => {
        user.promotionRequests.forEach((request, index) => {
            if (request.status === "PENDING" && new Date() < request.expiresAt) {
                requests.push({
                    userId: user._id,
                    username: user.username,
                    email: user.email,
                    currentRole: user.role,
                    requestedRole: request.requestedRole,
                    appliedAt: request.appliedAt,
                    expiresAt: request.expiresAt,
                    requestIndex: index,
                });
            }
        });
    });
    
    return requests;
};

export const approvePromotionRequest = async (userId, requestIndex) => {
    const user = await fetchUserById(userId);
    
    if (!user) {
        throw new Error("User not found");
    }

    if (!user.promotionRequests[requestIndex] || user.promotionRequests[requestIndex].status !== "PENDING") {
        throw new Error("Invalid promotion request");
    }

    const request = user.promotionRequests[requestIndex];
    
    // Check if request has expired
    if (new Date() > request.expiresAt) {
        await updatePromotionRequestStatus(userId, requestIndex, "EXPIRED");
        throw new Error("Promotion request has expired");
    }

    // Update user role
    const updatedUser = await updateUserRole(userId, request.requestedRole);
    
    // Update request status
    await updatePromotionRequestStatus(userId, requestIndex, "APPROVED");

    return {
        message: `User ${updatedUser.username} has been promoted to ${request.requestedRole}`,
        newRole: request.requestedRole,
    };
};
