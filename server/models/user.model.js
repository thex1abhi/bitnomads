import mongoose from "mongoose"
import bcrypt from "bcrypt"

const educationSchema = new mongoose.Schema(
    {
        institution: {
            type: String,
            trim: true
        },
        board: {
            type: String,
            trim: true
        },
        percentage: {
            type: Number,
            min: 0,
            max: 100
        },
        yearOfPassing: {
            type: Number
        },
    },
    { _id: false }
);

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
        },
        password: {
            type: String,
            required: [true,],
            minlength: 6,
            select: false,
        },
        name: {
            type: String,
            required: true
        },
        skills: {
            type: [String],
            default: []
        },
        experience: {
            type: Number,
            default: 0,
            min: 0
        },
        interest: {
            type: String,
            trim: true,
            default: ""
        },
        educationalQualification: {
            tenth: {
                type: educationSchema,
                default: {}
            },
            twelth: {
                type: educationSchema,
                default: {}
            },
            graduation: {
                type: new mongoose.Schema(
                    {
                        degree: { type: String, trim: true }, // e.g. B.Tech, B.Sc
                        specialization: { type: String, trim: true },
                        institution: { type: String, trim: true },
                        university: { type: String, trim: true },
                        percentage: { type: Number, min: 0, max: 100 },
                        yearOfPassing: { type: Number },
                    },
                    { _id: false }
                ),
                default: {},
            },
        },
        isProfileComplete: { type: Boolean, default: false },
    },
    { timestamps: true }
);



userSchema.pre("save", async function () {
    if (this.isModified("password")) {
        this.password = await bcrypt.hash(this.password, 10);
    }

    const edu = this.educationalQualification || {};
    const has = (obj, ...keys) =>
        obj && keys.every((key) => obj[key] !== undefined && obj[key] !== null && obj[key] !== "");

    this.isProfileComplete =
        this.skills.length > 0 &&
        this.experience !== undefined &&
        has(edu.tenth, "institution", "percentage", "yearOfPassing") &&
        has(edu.twelth, "institution", "percentage", "yearOfPassing") &&
        has(edu.graduation, "degree", "institution", "percentage", "yearOfPassing");
});

userSchema.methods.comparePassword = function (candidate) {
    return bcrypt.compare(candidate, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
