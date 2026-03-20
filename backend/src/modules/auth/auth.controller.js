import { submitUserData, verifyCredentials, handleForgotPassword, handleResetPassword } from "./auth.service.js";

export const register = async (req, res) => {
    try{
        const { username, email, password, ...rest } = req.body;
        
        if (!email || !password || !username) {
            return res.status(400).json({
                success: false,
                error: {},
                message: "Username and password are required",
            });
        }

        await submitUserData({username, email, password, ...rest});

        return res.status(200).json({
            success: true,
            message: "User Registered successfully",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            error: {},
            message: "Failed to submit data",
        });
    }
};

export const login = async (req, res) => {
    try{
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: {},
                message: "Email and password are both required",
            });
        }

        const result = await verifyCredentials(email, password);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                token: result.token,
                role: result.role,
            },
        });
    } catch (error) {
        return res.status(401).json({
            success: false,
            error: {},
            message: "Invalid credentials",
        });
    }
};

export const logout = async (req, res) => {
    try {
        // In JWT-based authentication, logout is typically handled client-side
        // by removing the token. This endpoint provides a clean API response.
        // Future enhancement: implement token blacklisting for server-side invalidation

        return res.status(200).json({
            success: true,
            message: "Logged out successfully",
            data: {},
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            error: {},
            message: "Failed to logout",
        });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        await handleForgotPassword(email);

        // Always return success to prevent email enumeration
        return res.status(200).json({
            success: true,
            message: "If this email is registered, you will receive a password reset code.",
        });
    } catch (error) {
        console.error("Forgot password error:", error);
        return res.status(500).json({
            success: false,
            error: {},
            message: "Something went wrong. Please try again later.",
        });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        await handleResetPassword(email, otp, newPassword);

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. You can now log in.",
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: {},
            message: error.message || "Failed to reset password",
        });
    }
};