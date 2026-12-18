import { randomUUID } from "node:crypto"
import { Message } from "../models/message.model.js"
import Conversation from "../models/conversation.js"



export const createConversation = async (userId, firstPrompt = "") => {
  const conversationId = randomUUID()
  await Conversation.create({
    conversationId,
    userId,
    title: firstPrompt.trim().slice(0, 50) || "New chat",
  })
  return conversationId
}

export const ownsConversation = async (conversationId, userId) =>
  !!(await Conversation.exists({ conversationId, userId }))

export const getMemory = async (conversationId, userId, limit = 20) => {
  if (!conversationId || !userId) return []

  const messages = await Message.find({ conversationId, userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select("role content -_id")
    .lean()

  return messages.reverse()
}

export const saveExchange = async (conversationId, userId, userText, aiText) => {
  if (!conversationId || !userId) return
  const now = Date.now()

  await Message.insertMany([
    { conversationId, userId, role: "user", content: userText, createdAt: new Date(now) },
    { conversationId, userId, role: "assistant", content: aiText, createdAt: new Date(now + 1) },
  ])


  await Conversation.updateOne(
    { conversationId, userId },
    { $set: { updatedAt: new Date() } }
  )
}



export const listConversations = async (userId, limit = 50) =>
  Conversation.find({ userId })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .select("conversationId title updatedAt -_id")
    .lean()

export const getFullConversation = async (conversationId, userId) => {
  if (!(await ownsConversation(conversationId, userId))) return null

  return Message.find({ conversationId, userId })
    .sort({ createdAt: 1 })
    .select("role content createdAt -_id")
    .lean()
}


export const deleteConversation = async (conversationId, userId) => {
  const res = await Conversation.deleteOne({ conversationId, userId })
  if (res.deletedCount === 0) return false
  await Message.deleteMany({ conversationId, userId })
  return true
}