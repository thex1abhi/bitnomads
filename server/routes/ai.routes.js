import { Router } from "express"
import { chat, analyzeImage, analyzePdf } from "../controllers/ai.controller.js"
import { imageUpload, pdfUpload } from "../middlewares/upload.js"


const aiRouter = Router()

aiRouter.post("/chat", chat)
aiRouter.post("/image", imageUpload.single("file"), analyzeImage)
aiRouter.post("/pdf", pdfUpload.single("file"), analyzePdf)

export default aiRouter