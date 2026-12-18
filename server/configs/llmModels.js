
import dotenv from "dotenv"
dotenv.config()
import { ChatGroq } from "@langchain/groq"
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
import { ChatOpenRouter } from "@langchain/openrouter";

const groq = new ChatGroq({
    //grok key is from yabhi
    model: "openai/gpt-oss-120b",
})

const gemini = new ChatGoogleGenerativeAI({
    //gemini key is from abhishek84
    model: "gemini-3.6-flash",
})

const openrouter = new ChatOpenRouter({
    model: "deepseek/deepseek-chat",
    temperature: 0,
    maxTokens: 2500
});

export const getModel = async (agent) => {
    switch (agent) {
        case "chat":
            return groq;
        case "roadmap":
            return groq;
        case "pdf":
            return gemini;
        case "image":
            return gemini;
        default:
            return groq;
    }

}