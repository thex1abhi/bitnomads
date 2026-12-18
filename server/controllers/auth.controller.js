
import jwt from "jsonwebtoken"
import User from "../models/user.model.js"

const signToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
    });

const cookieOptions = () => ({
    httpOnly: true, //false 
    secure: false, //true
    sameSite: "strict", // change to  none in production 
    maxAge: 7 * 24 * 60 * 60 * 1000,
});

const sendToken = (user, statusCode, res) => {
    const token = signToken(user._id);
    res.cookie("token", token, cookieOptions());
    res.status(statusCode).json({
        success: true,
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            isProfileComplete: user.isProfileComplete,
        },
    });
};

// POST /api/auth/register
export const register = async (req, res) => {
    try { 
        const { name, email, password } = req.body;
        if (!name?.trim() || !email || !password) {
            return res.status(400).json({ success: false, message: "Name, email and password are required" });
        }

        const emailExists = await User.findOne({ email });
        if (emailExists) {
            return res.status(409).json({ success: false, message: "Email already registered" });
        }

        const user = await User.create({ name: name.trim(), email, password });
        sendToken(user, 201, res);
    } catch (error) {
        res.status(error.name === "ValidationError" ? 400 : 500).json({ success: false, message: error.message });
    }
};

// POST /api/auth/login
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required" });
        }

        const user = await User.findOne({ email }).select("+password");
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        sendToken(user, 200, res);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


export const logout = (req, res) => {
    res.cookie("token", "", { ...cookieOptions(), maxAge: 0 });
    res.status(200).json({ success: true, message: "Logged out successfully" });
};

export const getMe = async (req, res) => {
    res.status(200).json({ success: true, user: req.user });
};

// PUT /api/auth/profile  -> fill in details; isProfileComplete is recalculated automatically
export const updateProfile = async (req, res) => {
    try {
        const { skills, experience, interest, educationalQualification } = req.body;
        const user = await User.findById(req.user._id);

        if (skills !== undefined) user.skills = skills;
        if (experience !== undefined) user.experience = experience;
        if (interest !== undefined) user.interest = interest;
        if (educationalQualification) {
            const { tenth, twelth, graduation } = educationalQualification;
            const edu = user.educationalQualification;
            if (tenth) edu.tenth = { ...edu.tenth?.toObject?.(), ...tenth };
            if (twelth) edu.twelth = { ...edu.twelth?.toObject?.(), ...twelth };
            if (graduation) edu.graduation = { ...edu.graduation?.toObject?.(), ...graduation };
        }

        await user.save();
        res.status(200).json({ success: true, user });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};