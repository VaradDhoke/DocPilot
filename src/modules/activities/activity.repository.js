import Activity from "./activity.model.js";

export const createActivity = async (activityData) =>{
    return Activity.create(activityData);
};