import { addVolunteersToActivityService, getActivityById, removeActivityData, removeVolunteersFromActivityService, submitActivityData, updateActivityDetails } from "./activity.service.js";

export const registerActivity = async (req, res) => {
    try{
        const activityData = req.body;

        await submitActivityData({
            ...activityData,
            coordinators: req.user.id,
        });

        return res.status(200).json({
            success: true,
            message: "Activity registered successfully!",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to register activity!",
        });
    }
};

export const deleteActivity = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if activity exists and user is authorized
        const activity = await getActivityById(id);
        if (!activity) {
            return res.status(404).json({
                success: false,
                message: "Activity not found",
            });
        }

        // Check if user is a coordinator of this activity
        if (!activity.coordinators.includes(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this activity",
            });
        }

        await removeActivityData(id);

        return res.status(200).json({
            success: true,
            message: "Activity deleted successfully!",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete activity!",
        });
    }
};

export const addVolunteers = async (req, res) => {
    try {
        const { activityId } = req.params;
        const { volunteers } = req.body;

        // Check if activity exists
        const activity = await getActivityById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                message: "Activity not found",
            });
        }

        // Check if user is a coordinator of this activity
        if (!activity.coordinators.includes(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to add volunteers to this activity",
            });
        }

        // Validate volunteers array
        if (!Array.isArray(volunteers) || volunteers.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Volunteers must be a non-empty array",
            });
        }

        // Add volunteers to activity and update their activities field
        const updatedActivity = await addVolunteersToActivityService(activityId, volunteers);

        return res.status(200).json({
            success: true,
            message: "Volunteers added successfully",
            activity: updatedActivity,
        });
    } catch (error) {
        console.error(error);
        return res.status(400).json({
            success: false,
            message: error.message || "Failed to add volunteers",
        });
    }
};

export const updateActivity = async (req, res) => {
    try {
        const { activityId } = req.params;
        const updateData = req.body;

        // Check if activity exists
        const activity = await getActivityById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                message: "Activity not found",
            });
        }

        // Check if user is a coordinator of this activity
        if (!activity.coordinators.includes(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this activity",
            });
        }

        // Update activity details
        const updatedActivity = await updateActivityDetails(activityId, updateData);

        return res.status(200).json({
            success: true,
            message: "Activity updated successfully",
            activity: updatedActivity,
        });
    } catch (error) {
        console.error(error);
        return res.status(400).json({
            success: false,
            message: error.message || "Failed to update activity",
        });
    }
};

export const removeVolunteers = async (req, res) => {
    try {
        const { activityId } = req.params;
        const { volunteers } = req.body;

        // Check if activity exists
        const activity = await getActivityById(activityId);
        if (!activity) {
            return res.status(404).json({
                success: false,
                message: "Activity not found",
            });
        }

        // Check if user is a coordinator of this activity
        if (!activity.coordinators.includes(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to remove volunteers from this activity",
            });
        }

        // Validate volunteers array
        if (!Array.isArray(volunteers) || volunteers.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Volunteers must be a non-empty array",
            });
        }

        // Remove volunteers from activity and update their activities field
        const updatedActivity = await removeVolunteersFromActivityService(activityId, volunteers);

        return res.status(200).json({
            success: true,
            message: "Volunteers removed successfully",
            activity: updatedActivity,
        });
    } catch (error) {
        console.error(error);
        return res.status(400).json({
            success: false,
            message: error.message || "Failed to remove volunteers",
        });
    }
};