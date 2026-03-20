import User from '../users/user.model.js'

export const createUser = async (userData) => {
    return User.create(userData);
};

export const findUserByEmail = async (email) => {
    return User.findOne({email});
};

export const saveResetOtp = async (email, hashedOtp, expiresAt) => {
    return User.findOneAndUpdate(
        { email },
        { resetOtp: hashedOtp, resetOtpExpires: expiresAt },
        { new: true }
    );
};

export const clearResetOtp = async (email) => {
    return User.findOneAndUpdate(
        { email },
        { resetOtp: null, resetOtpExpires: null },
        { new: true }
    );
};

export const updatePassword = async (email, newPasswordHash) => {
    return User.findOneAndUpdate(
        { email },
        { passwordHash: newPasswordHash, resetOtp: null, resetOtpExpires: null },
        { new: true }
    );
};