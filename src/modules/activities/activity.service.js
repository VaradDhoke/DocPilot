import { createActivity, deleteActivity, findActivityById } from "./activity.repository.js";

export const submitActivityData = async (activityData) => {
    return createActivity(activityData);
};

export const getActivityById = async (activityId) => {
    return findActivityById(activityId);
};

export const removeActivityData = async (activityId) => {
    return deleteActivity(activityId);
};