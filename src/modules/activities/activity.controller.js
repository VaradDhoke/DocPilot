import { submitActivityData } from "./activity.service.js";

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