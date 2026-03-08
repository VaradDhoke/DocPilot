import { getActivityById, removeActivityData, submitActivityData } from "./activity.service.js";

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