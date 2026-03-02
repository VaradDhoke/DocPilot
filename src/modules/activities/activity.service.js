import { createActivity } from "./activity.repository.js";

export const submitActivityData = async (activityData) => {
    return createActivity(activityData);
};