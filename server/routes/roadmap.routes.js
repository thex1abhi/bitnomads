
import { Router } from "express"
import { isAuth } from "../middlewares/auth.js"
import {
  createFromMessage,
  listRoadmaps,
  getRoadmap,
  toggleTask,
  deleteRoadmap,
} from "../controllers/roadmap.controller.js"

const roadmapRouter = Router()
roadmapRouter.use(isAuth)

roadmapRouter.post("/from-message", createFromMessage)
roadmapRouter.get("/list", listRoadmaps)
roadmapRouter.get("/:id", getRoadmap)
roadmapRouter.patch("/:id/tasks/:taskId", toggleTask)
roadmapRouter.delete("/:id", deleteRoadmap)

export default roadmapRouter