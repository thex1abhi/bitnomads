import { Message } from "../models/message.model.js"

export const getMemory = async (conversationId, userId, limit = 20) => {
  if (!conversationId || !userId) return []

  const messages = await Message.find({ conversationId, userId })
    .sort({ createdAt: -1 }) // newest first
    .limit(limit)
    .select("role content -_id")
    .lean()

  return messages.reverse() // back to oldest -> newest for the LLM
}

export const saveExchange = async (conversationId, userId, userText, aiText) => {
  if (!conversationId || !userId) return
  const now = Date.now()
  await Message.insertMany([
    { conversationId, userId, role: "user", content: userText, createdAt: new Date(now) },
    { conversationId, userId, role: "assistant", content: aiText, createdAt: new Date(now + 1) },
  ])
}