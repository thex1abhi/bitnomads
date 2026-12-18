
import express from "express"
import { getMe, login, logout, register, updateProfile } from "../controllers/auth.controller.js";
import { isAuth } from "../middlewares/auth.js";


const authRouter = express.Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.post("/logout", logout);
authRouter.get("/me", isAuth, getMe);
authRouter.put("/update-profile", isAuth, updateProfile);

export default authRouter 

