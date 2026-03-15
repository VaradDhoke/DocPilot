import * as bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createUser, findUserByEmail } from "./auth.repository.js";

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