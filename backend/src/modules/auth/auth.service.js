import * as bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { createUser, findUserByEmail, saveResetOtp, clearResetOtp, updatePassword } from "./auth.repository.js";
import { sendOtpEmail } from "../../config/brevo.js";

/*---------------------Main Functions------------------------------ */

export const submitUserData = async (userData) => {
    const existing = await findUserByEmail(userData.email)
    
    if (existing) {
        throw new Error("Email already registered");
    }

    const passwordHash = await bcrypt.hash(userData.password, 12);
    
    return await createUser({
        ...userData,
        passwordHash: passwordHash,
        role: "VOLUNTEER",
        promotionRequests: [],
    });
};

export const verifyCredentials = async (email, password) => {
    const user = await findUserByEmail(email)
    if (!user) {
        throw new Error("Invalid Credentials");
    }

    const isMatch = await verifyPassword(password, user.passwordHash);

    if (!isMatch) {
        throw new Error("Invalid Credentials");
    }

    const token = await generateJWTToken(user);

    return {
        token,
        role: user.role,
    }
};

export const handleForgotPassword = async (email) => {
    const user = await findUserByEmail(email);
    
    // Always return success to prevent email enumeration
    if (!user) return;

    const otp = generateOtp();
    const hashedOtp = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await saveResetOtp(email, hashedOtp, expiresAt);
    await sendOtpEmail(email, otp);
};

export const handleResetPassword = async (email, otp, newPassword) => {
    const user = await findUserByEmail(email);

    if (!user || !user.resetOtp || !user.resetOtpExpires) {
        throw new Error("Invalid or expired reset request");
    }

    // Check expiry
    if (new Date() > user.resetOtpExpires) {
        await clearResetOtp(email);
        throw new Error("OTP has expired. Please request a new one.");
    }

    // Verify OTP
    const isValid = await bcrypt.compare(otp, user.resetOtp);
    if (!isValid) {
        throw new Error("Invalid OTP");
    }

    // Update password and clear OTP
    const newHash = await bcrypt.hash(newPassword, 12);
    await updatePassword(email, newHash);
};

/*---------------------Helper Functions----------------------------- */

const verifyPassword = async (password, passwordHash) => {
    return bcrypt.compare(password, passwordHash);
};

const generateJWTToken = async (user) => {
    return jwt.sign(
        {
            id: user._id.toString(),
            role: user.role,
        },
        process.env.JWT_SECRET,
    );
};

const generateOtp = () => {
    return crypto.randomInt(100000, 999999).toString();
};