import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getMemory, saveMessage } from "../configs/memory.js"
import { getModel } from "../configs/llmModels.js"

export const chatAgent = async (state) => {


    try {
        const llm = await getModel("chat")
        const history = await getMemory(state.conversationId)

        const searchContext = state.searchResults ? `Web search Results: ${JSON.stringify(state.searchResults)}
    Answer the user only the above search results   `: ""

        const systemPrompt = `You are  an intelligent AI assistance. 
    ${searchContext}

    If searchContext exists : 
    -Use search results to answer 
    -Do not mention internal tools 

    Rules: 
    -For simple questions , greetings, and short queries , respond naturally in plain text.
    -For technical , educational , coding  , or detailed topics , use clean Markdown .

    Formatting : 
   - Use # for title and ## for sections.
    - Leave  a blank line after heading.
    -Use bullet points for lists.
    - Use numbered lists for steps. 
    - Use fenced  code blocks with language tags for code.
    -Keep paragaphs short and readable.
    -Never write headings and content on the same line. 
    - Never generate large walls of text. 
     `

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

        await saveMessage(state.conversationId, "user", state.prompt)
        await saveMessage(state.conversationId, "assistant", answer)

        return { ...state, aiResponse: answer }
        return {
            ...state,
            aiResponse: response?.content
        }
    } catch (error) {
        return {
            ...state,
            aiResponse: error?.data?.message || " Failed to generate chat  response  "
        }
    }

}