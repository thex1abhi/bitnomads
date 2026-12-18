import { randomUUID } from "node:crypto"
import { chatAgent } from "../agents/chatAgent.js"
import { imageAnalyzer } from "../agents/imageAnalyzer.js"
import { pdfRag } from "../agents/pdf.agent.js"


export const chat = async (req, res) => {
    const { prompt, conversationId } = req.body
    if (!prompt?.trim()) {
        return res.status(400).json({ error: "prompt is required" })
    }

    const id = conversationId || randomUUID()
    const result = await chatAgent({
        prompt,
        conversationId: id,
        userId: req.user?.id,
    })

    res.json({ answer: result.aiResponse, conversationId: id })
}

export const analyzeImage = async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "Image file is required" })

    const result = await imageAnalyzer({
        file: req.file,
        prompt: req.body.prompt,
        userId: req.user?.id,
    })

    res.json({ answer: result.aiResponse })
}

export const analyzePdf = async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "PDF file is required" })
    if (!req.body.prompt?.trim()) {
        return res.status(400).json({ error: "prompt is required" })
    }

    const result = await pdfRag({
        file: req.file,
        prompt: req.body.prompt,
        userId: req.user?.id,
    })

    res.json({ answer: result.aiResponse })
}