import { findActivitiesByIds } from "../activities/activity.repository.js";
import User from "./user.model.js";

export const fetchUsers = async () => {
    const users = await User.find({});
    const total = await User.countDocuments();
    return {users, total};
};

export const fetchUserById = async (userId) => {
    return User.findById(userId);
};

export const updateUserById = async (userId, updateData) => {
    return User.findByIdAndUpdate(userId, updateData, { new: true });
};

export const addActivityToUser = async (userId, activityId) => {
    return User.findByIdAndUpdate(
        userId,
        { $addToSet: { activities: activityId } },
        { new: true }
    );
};

export const removeActivityFromUser = async (userId, activityId) => {
    return User.findByIdAndUpdate(
        userId,
        { $pull: { activities: activityId } },
        { new: true }
    );
};

export const getUserActivities = async (userId) => {
    const user = await User.findById(userId).select('activities');
    if (!user) {
        throw new Error("User not found");
    }
    const activities = await findActivitiesByIds(user.activities);
    return activities;
};

export const addPromotionRequest = async (userId, promotionRequest) => {
    return User.findByIdAndUpdate(
        userId,
        { $push: { promotionRequests: promotionRequest } },
        { new: true }
    );
};

export const fetchUsersWithPendingPromotions = async () => {
    return User.find({
        "promotionRequests.status": "PENDING",
        "promotionRequests.expiresAt": { $gt: new Date() }
    }).select('username email role promotionRequests');
};

export const updatePromotionRequestStatus = async (userId, requestIndex, status) => {
    const user = await User.findById(userId);
    if (!user || !user.promotionRequests[requestIndex]) {
        throw new Error("User or promotion request not found");
    }

    user.promotionRequests[requestIndex].status = status;
    return user.save();
};

export const updateUserRole = async (userId, newRole) => {
    return User.findByIdAndUpdate(
        userId,
        { role: newRole },
        { new: true }
    );
};

