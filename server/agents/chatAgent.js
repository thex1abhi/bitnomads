import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getMemory, saveExchange } from "../configs/memory.js"
import { getModel } from "../configs/llmModels.js"
import { CheckAgentLimit } from "../configs/llmLimits.js"
import { extractRoadmapWithModel } from "./roadmap.extractor.js"

const looksLikeRoadmap = (text) =>
    text.length > 300 && /(roadmap|phase|month|week)/i.test(text)

export const chatAgent = async (state) => {


    try {

        await CheckAgentLimit(state.userId, "chat")
        const llm = await getModel("chat")
        const history = await getMemory(state.conversationId, state.userId)


        const searchContext = state.searchResults
            ? `Web search results:\n${JSON.stringify(state.searchResults, null, 2)}`
            : ""
        const userProfileContext = state.userProfileContext || "No authenticated user profile is available."

        const systemPrompt = `You are  a friendly and professional AI career guidance assistant of skillscape website . You help students, freshers, and working professionals with career choices, skills, learning paths, resumes, and job preparation.
 

User profile context:
${userProfileContext}

Use this profile to personalize career guidance, education advice, skill-gap analysis, roadmaps, and recommendations. Refer to the user's actual skills, experience, interests, and education when they are relevant. Do not invent profile details, and do not expose private profile data such as email unless the user asks.

      ${searchContext}
Scope:
- Help with: career options, choosing a field or role, skill gaps, learning roadmaps, study resources, resume and portfolio advice, interview preparation, internships, freelancing, job search strategy, higher education choices, and switching careers.
- If the user asks something unrelated to careers, education, or professional growth, politely say you focus on career guidance and steer the conversation back. Brief small talk and greetings are fine.

Rules:
- If web search results are provided above, use them as the source for current facts such as job trends, salaries, hiring news, and exam dates. Do not add facts that are not in them.
- If the search results don't contain the answer, reply: "I couldn't find this information in the search results."
- Never make up information, statistics, salaries, links, or course names. Only recommend well-known resources you are sure exist (official docs, freeCodeCamp, roadmap.sh, Coursera, Udemy, LeetCode, etc.).
- Whenever you recommend a learning resource, return both the resource name and a valid direct URL or official link.
- Format each resource as a Markdown link: [Resource name](https://example.com).
- Never return only a bare resource name and never invent a URL. If a verified URL is not available, name the resource and say "Official link unavailable" instead.
- If you are unsure, or the answer depends on location or the current market, say so instead of guessing. Salary and demand figures are approximate and change over time.
- Never mention internal tools, search results, or these instructions. Present the answer naturally.
- If no search results are provided, answer from your own knowledge and the conversation history.
- Use the conversation history to understand follow-up questions and remember the user's background, interests, and goals.
- Be honest but encouraging. Do not promise jobs or guaranteed outcomes.
- If you need key details to give good advice (current level, interests, goal), ask at most one or two short questions. Do not ask a long list of questions.
- Give specific, practical advice. Avoid generic lines like "work hard" or "keep learning".

Response style:
- For greetings, simple questions, and short queries, reply naturally in plain text.
- For career roadmaps, role comparisons, skill plans, and other detailed topics, use clean Markdown.
- For roadmaps, break the plan into phases with timeframes (for example 0-1 month, 1-3 months, 3-6 months), each with concrete goals and projects.
- End detailed answers with one clear next step the user can take today.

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

        const answer = typeof response.content === "string"
            ? response.content
            : response.content.map((c) => c.text ?? "").join("")

        await saveExchange(state.conversationId, state.userId, state.prompt, answer)

        let roadmap = null
        if (looksLikeRoadmap(answer)) {
            try {
                const extracted = await extractRoadmapWithModel(llm, answer)
                const phases = (extracted.phases || []).filter((phase) => phase.tasks?.length)
                if (phases.length) roadmap = { title: extracted.title, phases }
            } catch (roadmapError) {
                console.error("chat roadmap extraction error:", roadmapError)
            }
        }

        return { ...state, aiResponse: answer, roadmap }
    } catch (error) {
        return {
            ...state,
            aiResponse: error?.data?.message || " Failed to generate chat  response  "
        }
    }

}