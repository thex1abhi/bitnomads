import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import fs from "fs/promises"
import { getModel } from "../configs/llmModels.js"
import { CheckAgentLimit } from "../configs/llmLimits.js"

export const imageAnalyzer = async (state) => {
    try {

        await CheckAgentLimit(state.userId, "image")
        const llm = await getModel("image")
        const imageBuffer = await fs.readFile(state.file.path)
        const base64Image = imageBuffer.toString("base64")
        const userProfileContext = state.userProfileContext || "No authenticated user profile is available."

        const messages = [
            new SystemMessage(
                `You are an intelligent image analyzer agent.
Use the authenticated user profile below to personalize explanations and answers when relevant:
${userProfileContext}

Rules:
- Analyze only the uploaded image.
- Answer the user's question accurately.
- If text exists in the image, extract it.
- If charts or tables exist, explain them.
- If something is unclear, say so.
- Use markdown when helpful.
- Do not hallucinate. 
                `
            ),
            new HumanMessage(
                {
                    content: [
                        {
                            type: "text",
                            text: state.prompt || "analyze the image "
                        },
                        {
                            type: "image_url",
                            "image_url": {
                                url: `data:${state.file.mimetype};base64,${base64Image}`
                            }
                        }]
                })]

        const response = await llm.invoke(messages)

        return {
            ...state,
            aiResponse: response?.content
        }

    } catch (error) {
        return {
            ...state,
            aiResponse: error?.data?.message || "Failed to analyze image "
        }
    }
    finally {
        await fs.unlink(state.file.path)
    }
}
