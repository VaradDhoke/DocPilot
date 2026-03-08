import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        passwordHash: {
            type: String,
            required: true,
        },

        role: {
            type: String,
            enum: ["VOLUNTEER", "COORDINATOR", "ADMIN"],
            required: true,
        },

        year: {
            type: String,
            enum: ["SE", "TE"],
        },

        branch: {
            type: String,
            enum: ["COMPS", "AI&DS", "IT", "MECH", "CHEM", "CIVIL", "CIVIL&INFRA", "EXTC"],
        },

        div: {
            type: String,
            enum: ["A", "B", "C"],
        },

        rollNo: {
            type: String,
        },

        wantsPromotion: {
            type: Boolean,
            default: false,
        },

        activities: {
            type: [String],
            ref: "Activity",
            default: [],
        },
    },
    {
        timestamps: true,
    }
);

const User = mongoose.model("User", userSchema);

export default User;