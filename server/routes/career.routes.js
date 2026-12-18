import express from "express"
import { isAuth } from "../middlewares/auth.js"
import { getCareerRecommendations, getMarketData } from "../controllers/career.controller.js"

const careerRouter = express.Router()
careerRouter.use(isAuth)

careerRouter.get("/recommendations", getCareerRecommendations)
careerRouter.get("/market", getMarketData)

export default careerRouter
