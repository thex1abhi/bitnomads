import { Router } from "express"
import { chat, analyzeImage, analyzePdf, getConversations, getConversation, removeConversation } from "../controllers/ai.controller.js"
import { imageUpload, pdfUpload } from "../middlewares/upload.js"
import { isAuth, optionalAuth } from "../middlewares/auth.js"


const aiRouter = Router()

aiRouter.post("/chat", optionalAuth, chat)
aiRouter.post("/image", optionalAuth, imageUpload.single("file"), analyzeImage)
aiRouter.post("/pdf", optionalAuth, pdfUpload.single("file"), analyzePdf)

aiRouter.get("/conversations", isAuth, getConversations)
aiRouter.get("/conversations/:id", isAuth, getConversation)
aiRouter.delete("/conversations/:id", isAuth, removeConversation)

export default aiRouter