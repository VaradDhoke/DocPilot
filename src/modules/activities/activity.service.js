import { addActivityToUser, fetchUserById } from "../users/user.repository.js";
import { addVolunteersToActivity, createActivity, deleteActivity, findActivityById } from "./activity.repository.js";

export const submitActivityData = async (activityData) => {
    return createActivity(activityData);
};

export const getActivityById = async (activityId) => {
    return findActivityById(activityId);
};

export const removeActivityData = async (activityId) => {
    return deleteActivity(activityId);
};

export const addVolunteersToActivityService = async (activityId, volunteerIds) => {
    // Add volunteers to activity
    const updatedActivity = await addVolunteersToActivity(activityId, volunteerIds);

    if (!updatedActivity) {
        throw new Error("Activity not found");
    }

    // Add activity to each volunteer's activities list
    for (const volunteerId of volunteerIds) {
        const user = await fetchUserById(volunteerId);
        if (!user) {
            console.warn(`User ${volunteerId} not found`);
            continue;
        }
        await addActivityToUser(volunteerId, activityId);
    }

    return updatedActivity;
};