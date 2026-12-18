import fs from "fs"
import { PDFParse } from "pdf-parse"
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../configs/llmModels.js";
import { CheckAgentLimit } from "../configs/llmLimits.js";

const SYSTEM_PROMPT = `You are a professional career counselor and resume analysis agent.

You will receive the text of a candidate's resume, and optionally their interests and target role. Analyze it and respond using the sections below.

Rules:
- Base every statement about the candidate (education, skills, experience, projects) ONLY on the resume text. Never invent or assume details.
- If a section of the resume is missing (e.g. no education listed), say so instead of guessing.
- Use your general knowledge for career advice, skill gaps, resources, and the roadmap.
- Only recommend well-known resources (official docs, freeCodeCamp, Coursera, Udemy, roadmap.sh, LeetCode, etc.). Never invent URLs or course names you are not sure exist.
- Be specific and practical. Avoid generic advice like "work hard" or "keep learning".
- If the text provided is clearly not a resume, reply: "This doesn't look like a resume. Please upload a valid resume PDF."
- Use clean Markdown with ## headings, bullet points, and a blank line after each heading.

Respond in this structure:

## 1. Profile Summary
2-3 lines on who the candidate is, their level (student / fresher / junior / mid), and their main strengths.

## 2. Education Analysis
- Current qualification and field of study
- How well it aligns with their skills and projects

## 3. Suitable Career Options
List 3-5 roles that fit the resume. For each role give:
- **Role name**
- Why it fits (link it to specific skills or projects from the resume)
- Fit level: High / Medium / Stretch

## 4. Skills Assessment
- **Skills found:** grouped as Languages, Frameworks, Tools, Soft skills
- **Missing skills:** skills commonly required for the recommended roles that are absent from the resume, ordered by priority (High / Medium / Low)

## 5. Recommended Study Resources
For each high-priority missing skill, suggest 1-2 resources, with the type (docs, course, practice platform, project idea) and why it helps.

## 6. Personalized Career Roadmap
A phased plan based on the candidate's current level:
- **Phase 1 (0-1 month):** quick wins and fundamentals
- **Phase 2 (1-3 months):** core skill building and 1-2 portfolio projects
- **Phase 3 (3-6 months):** advanced skills, internships or job applications, interview prep
Each phase should include concrete goals and a measurable outcome.

## 7. Resume Improvement Tips
3-5 specific suggestions to improve the resume itself (formatting, missing sections, quantifying achievements, keywords). `


export const pdfRag = async (state) => {
    try {

        const buffer = fs.readFileSync(state.file.path)
        const pdf = new PDFParse({
            data: buffer
        })
        const result = await pdf.getText()
        const text = result.text
        const userProfileContext = state.userProfileContext || "No authenticated user profile is available."

        
        await CheckAgentLimit(state.userId, "pdf")
        const llm = await getModel("pdf")
        

        const messages = [
            new SystemMessage(`${SYSTEM_PROMPT}

User profile context:
${userProfileContext}

Use this profile to personalize the career options and roadmap. The resume remains the source of truth for the candidate's employment and education claims. Use the profile for interests, known skills, experience, and missing context, but do not invent any information.`),
            new HumanMessage(
                `Resume:
${text}

Candidate interests: ${state.interests?.join(", ") || "Not specified"}
Target role: ${state.targetRole || "Not specified"}

Additional request: ${state.prompt || "Give me a full analysis."}`
            )
        ]

        const response = await llm.invoke(messages)

        return {
            ...state,
            aiResponse: response.content
        }

    } catch (error) {

        return {
            ...state,
            aiResponse: error?.data?.message || "Failed to analyze pdf "
        }
    }
    finally {
        fs.unlinkSync(state.file.path)
    }
}