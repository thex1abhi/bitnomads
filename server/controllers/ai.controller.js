import { chatAgent } from "../agents/chatAgent.js"
import { imageAnalyzer } from "../agents/imageAnalyzer.js"
import { pdfRag } from "../agents/pdf.agent.js"
import { createConversation, deleteConversation, getFullConversation, listConversations, ownsConversation } from "../configs/memory.js"
import { getUserProfileContext } from "../configs/userProfileContext.js"
import { searchCareerMarket } from "../configs/webSearch.js"


export const chat = async (req, res) => {
  const { prompt, conversationId } = req.body
  const userId = req.user?._id?.toString()
  const userProfileContext = getUserProfileContext(req.user)

  if (!prompt?.trim()) return res.status(400).json({ error: "prompt is required" })

  let id = conversationId
  if (userId) {
    if (id) {
      if (!(await ownsConversation(id, userId))) {
        return res.status(404).json({ error: "Conversation not found" })
      }
    } else {
      id = await createConversation(userId, prompt)
    }
  }

  const isCareerOrMarketQuery = /(job|salary|career|market|demand|hiring|role|skills)/i.test(prompt)
  const searchResults = isCareerOrMarketQuery ? await searchCareerMarket(prompt) : null
  const result = await chatAgent({
    prompt,
    conversationId: id,
    userId,
    userProfileContext,
    searchResults,
  })
  res.json({ answer: result.aiResponse, roadmap: result.roadmap, conversationId: id })
}

export const analyzeImage = async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "Image file is required" })

    const result = await imageAnalyzer({
        file: req.file,
        prompt: req.body.prompt,
        userId: req.user?.id,
        userProfileContext: getUserProfileContext(req.user),
    })

    res.json({ answer: result.aiResponse })
}

export const analyzePdf = async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "PDF file is required" })
    if (!req.body.prompt?.trim()) {
        return res.status(400).json({ error: "prompt is required" })
    }

    const interests = Array.isArray(req.user?.interests)
        ? req.user.interests
        : typeof req.user?.interests === "string"
            ? req.user.interests.split(",").map((item) => item.trim()).filter(Boolean)
            : []

    const result = await pdfRag({
        file: req.file,
        prompt: req.body.prompt,
        interests,
        targetRole: req.body.targetRole?.trim() || "",
        userId: req.user?.id,
        userProfileContext: getUserProfileContext(req.user),
    })

    res.json({ answer: result.aiResponse })
} 


export const getConversations = async (req, res) => {
  res.json({ conversations: await listConversations(req.user._id.toString()) })
}

export const getConversation = async (req, res) => {
  const messages = await getFullConversation(req.params.id, req.user._id.toString())
  if (!messages) return res.status(404).json({ error: "Conversation not found" })
  res.json({ conversationId: req.params.id, messages })
} 

export const removeConversation = async (req, res) => {
  const ok = await deleteConversation(req.params.id, req.user._id.toString())
  if (!ok) return res.status(404).json({ error: "Conversation not found" })
  res.json({ success: true })
}