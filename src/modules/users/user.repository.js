import User from "./user.model.js";

export const fetchUsers = async () => {
    const users = await User.find({});
    const total = await User.countDocuments();
    return {users, total};
};

