import User from '../users/user.model.js'

export const createUser = async (userData) => {
    return User.create(userData);
};

export const findUserByEmail = async (email) => {
    return User.findOne({email});
};