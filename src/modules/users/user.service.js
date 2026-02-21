import { fetchUsers } from "./user.repository.js";

export const getAllUsers = async () => {
    const { users, total } = await fetchUsers();
    
    if (users.total == 0) {
        throw new Error("Database Empty");
    }

    const userData = users.map((user) =>({
        id: user._id,
        username: user.username,
    }));
    
    return userData;
};