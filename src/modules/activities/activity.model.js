import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
    {
        activityName: {
            type: String,
            required: true,
        },

        activityDate: {
            type: String,
            required: true,
        },

        coordinators: {
            type: [String],
            ref: "User",
            required: true,
        },

        volunteers: {
            type: [String],
            ref: "User",
            default: [],
        },

        photosLink: {
            type: String,
        },

        hrs: {
            type: String,
        }
    },
    {
        timestamps: true,
    }
);

const Activity = mongoose.model("Activity", activitySchema);

export default Activity;