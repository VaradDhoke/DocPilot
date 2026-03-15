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

