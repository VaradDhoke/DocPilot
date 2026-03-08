import User from "./user.model.js";

export const fetchUsers = async () => {
    const users = await User.find({});
    const total = await User.countDocuments();
    return {users, total};
};

export const fetchUserById = async (userId) => {
    return User.findById(userId);
};

export const updateUserById = async (userId, updateData) => {
    return User.findByIdAndUpdate(userId, updateData, { new: true });
};

