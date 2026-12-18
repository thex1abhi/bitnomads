import { Router } from "express"
import { chat, analyzeImage, analyzePdf } from "../controllers/ai.controller.js"
import { imageUpload, pdfUpload } from "../middlewares/upload.js"
import { optionalAuth } from "../middlewares/auth.js"


const aiRouter = Router()

aiRouter.post("/chat", optionalAuth, chat)
aiRouter.post("/image", optionalAuth, imageUpload.single("file"), analyzeImage)
aiRouter.post("/pdf", optionalAuth, pdfUpload.single("file"), analyzePdf)

export default aiRouter