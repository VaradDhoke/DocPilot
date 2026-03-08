import Activity from "./activity.model.js";

export const createActivity = async (activityData) =>{
    return Activity.create(activityData);
};

export const findActivityById = async (activityId) => {
    return Activity.findById(activityId);
};

export const deleteActivity = async (activityId) => {
    return Activity.findByIdAndDelete(activityId);
};