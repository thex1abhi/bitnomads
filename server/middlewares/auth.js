import jwt from "jsonwebtoken";
import User from "../models/user.model.js"

export const isAuth = async (req, res, next) => {
    try {
        let token = req.cookies?.token;
        const header = req.headers.authorization;
        if (!token && header?.startsWith("Bearer ")) token = header.split(" ")[1];

        if (!token) {
            return res.status(401).json({ success: false, message: "Not authenticated" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(401).json({ success: false, message: "User no longer exists" });
        }

        req.user = user;
        next();
    } catch {
        res.status(401).json({ success: false, message: "Invalid or expired token" });
    }
};

export const optionalAuth = async (req, res, next) => {
    try {
        let token = req.cookies?.token;
        const header = req.headers.authorization;
        if (!token && header?.startsWith("Bearer ")) token = header.split(" ")[1];

        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id);
            if (user) req.user = user;
        }
    } catch {
        req.user = undefined;
    }
    next();
};
