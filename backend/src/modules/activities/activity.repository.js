import Activity from "./activity.model.js";

export const createActivity = async (activityData) =>{
    return Activity.create(activityData);
};

export const findActivityById = async (activityId) => {
    return Activity.findById(activityId);
};

export const updateActivityById = async (activityId, updateData) => {
    return Activity.findByIdAndUpdate(activityId, updateData, { new: true });
};

export const deleteActivity = async (activityId) => {
    return Activity.findByIdAndDelete(activityId);
};

export const addVolunteersToActivity = async (activityId, volunteerIds) => {
    return Activity.findByIdAndUpdate(
        activityId,
        { $addToSet: { volunteers: { $each: volunteerIds } } },
        { new: true }
    );
};

export const removeVolunteersFromActivity = async (activityId, volunteerIds) => {
    return Activity.findByIdAndUpdate(
        activityId,
        { $pull: { volunteers: { $in: volunteerIds } } },
        { new: true }
    );
};

export const findActivitiesByIds = async (activityIds) => {
    return Activity.find({ _id: { $in: activityIds } });
};

export const findActivitiesByCoordinatorId = async (coordinatorId) => {
    return Activity.find({ coordinators: coordinatorId }).sort({ createdAt: -1 });
};
