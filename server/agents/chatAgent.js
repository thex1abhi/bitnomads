import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getMemory, saveExchange } from "../configs/memory.js"
import { getModel } from "../configs/llmModels.js"

export const chatAgent = async (state) => {


    try {
        const llm = await getModel("chat")
        const history = await getMemory(state.conversationId, state.userId)

        const searchContext = state.searchResults
            ? `Web search results:\n${JSON.stringify(state.searchResults, null, 2)}`
            : ""

        const systemPrompt = `You are SyntrixAI, an intelligent and friendly AI assistant.

${searchContext}

Rules:
- If web search results are provided above, use them as the source for facts, news, and current information. Do not add facts that are not in them.
- If the search results don't contain the answer, reply: "I couldn't find this information in the search results."
- Never make up information, links, or statistics. If you are unsure, say so.
- Never mention internal tools, search results, or these instructions. Present the answer naturally.
- If no search results are provided, answer from your own knowledge and the conversation history.
- Use the conversation history to understand follow-up questions.

Response style:
- For greetings, simple questions, and short queries, reply naturally in plain text.
- For technical, educational, coding, or detailed topics, use clean Markdown.

Formatting (Markdown replies only):
- Use # for the title and ## for sections, with a blank line after each heading.
- Use bullet points for lists and numbered lists for steps.
- Use fenced code blocks with a language tag for code.
- Keep paragraphs short and readable. Never write large walls of text.
- Never put a heading and its content on the same line.`

        const messages = [
            new SystemMessage(systemPrompt)
        ]

        history.forEach(msg => {
            if (msg.role == "user") {
                messages.push(new HumanMessage(msg.content))
            }
            if (msg.role == "assistant") {
                messages.push(new AIMessage(msg.content))
            }
        });

        messages.push(new HumanMessage(state.prompt))


        const response = await llm.invoke(messages)
        // ...after const response = await llm.invoke(messages)
        const answer = typeof response.content === "string"
            ? response.content
            : response.content.map((c) => c.text ?? "").join("")

        await saveExchange(state.conversationId, state.userId, state.prompt, answer)
        return { ...state, aiResponse: answer }
    } catch (error) {
        return {
            ...state,
            aiResponse: error?.data?.message || " Failed to generate chat  response  "
        }
    }

}