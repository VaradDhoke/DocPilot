import { addActivityToUser, fetchUserById, removeActivityFromUser } from "../users/user.repository.js";
import { addVolunteersToActivity, createActivity, deleteActivity, findActivitiesByCoordinatorId, findActivityById, removeVolunteersFromActivity, updateActivityById } from "./activity.repository.js";

export const submitActivityData = async (activityData) => {
    return createActivity(activityData);
};

export const getActivityById = async (activityId) => {
    return findActivityById(activityId);
};

export const getCoordinatorActivities = async (coordinatorId) => {
    return findActivitiesByCoordinatorId(coordinatorId);
};

export const updateActivityDetails = async (activityId, updateData) => {
    // Fields that are allowed to be updated by coordinators
    const allowedFields = ["activityName", "activityDate", "photosLink", "hrs"];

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

    const updatedActivity = await updateActivityById(activityId, filteredData);

    if (!updatedActivity) {
        throw new Error("Activity not found");
    }

    return updatedActivity;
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

export const removeVolunteersFromActivityService = async (activityId, volunteerIds) => {
    // Remove volunteers from activity
    const updatedActivity = await removeVolunteersFromActivity(activityId, volunteerIds);

    if (!updatedActivity) {
        throw new Error("Activity not found");
    }

    // Remove activity from each volunteer's activities list
    for (const volunteerId of volunteerIds) {
        const user = await fetchUserById(volunteerId);
        if (!user) {
            console.warn(`User ${volunteerId} not found`);
            continue;
        }
        await removeActivityFromUser(volunteerId, activityId);
    }

    return updatedActivity;
};