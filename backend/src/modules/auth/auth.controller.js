import { submitUserData, verifyCredentials } from "./auth.service.js";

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