import { z } from "zod"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getModel } from "../configs/llmModels.js"

const weightedSkillSchema = z.object({
  name: z.string().describe("Normalized skill name, e.g. 'React.js', 'Arc Welding', 'Digital Electronics'"),
  weight: z
    .number()
    .int()
    .min(1)
    .max(10)
    .describe(
      "Importance weight from 1-10 RELATIVE ONLY to targetRole (9-10: core/mandatory, 7-8: strong requirement, 5-6: supporting, 3-4: nice-to-have, 1-2: minor)"
    ),
  isCore: z.boolean().describe("True if weight >= 7"),
  possessed: z
    .boolean()
    .describe("True ONLY if the text or provided user skills clearly indicate the user already has this skill"),
  nptelRelevant: z
    .boolean()
    .describe("True ONLY for engineering, science, CS, or management theory topics; false for hands-on trades, crafts, and artisan skills"),
  searchQuery: z.string().describe("Clean, short search query to find learning resources for this skill"),
})

const roadmapSchema = z.object({
  title: z.string().describe("Short roadmap title, max 60 characters"),
  targetRole: z
    .string()
    .describe("Target job role, craft, or subject inferred from the text (e.g. 'Frontend Developer', 'Electrician', 'Digital Electronics')"),
  skills: z
    .array(weightedSkillSchema)
    .max(20)
    .describe("All required skills for targetRole with role-relative weights"),
  phases: z
    .array(
      z.object({
        title: z.string(),
        timeframe: z.string().describe('e.g. "0-1 month" or "Week 1-2"; empty if not given'),
        goal: z.string().describe("One-line goal of the phase"),
        tasks: z
          .array(
            z.object({
              title: z.string().describe("Short, actionable task"),
              resource: z.string().describe("Resource mentioned for this task; empty if none"),
            })
          )
          .max(8),
      })
    )
    .max(6),
})

const SYSTEM_PROMPT = `You convert a career roadmap or skill-gap discussion written in text into structured JSON.

Rules:
- For "phases": Use ONLY what is in the text. Do not invent phases, tasks, or resources. Keep the original order, start each task with a verb, and return an empty phases array if no roadmap or learning plan is present.
- For "targetRole": Identify the specific role, trade, or subject being targeted.
- For "skills": Extract every required skill mentioned or directly implied by the roadmap/role. Assign each skill a weight from 1 to 10 RELATIVE ONLY to "targetRole" (never use static global weights). Set isCore = true when weight >= 7.
- Mark "possessed" as true only when the text or provided user skills explicitly indicate the user already knows it.
- Set "nptelRelevant" to true only for engineering, CS, science, or management theory topics (false for crafts, trades, and hands-on artisan skills).`

export const extractRoadmap = async (content, userSkills = []) => {
  const llm = await getModel("roadmap")
  const structured = llm.withStructuredOutput(roadmapSchema)

  const humanPrompt =
    userSkills.length > 0
      ? `User's currently known skills: ${JSON.stringify(userSkills)}\n\nContent to analyze:\n${content}`
      : content

  return structured.invoke([
    new SystemMessage(SYSTEM_PROMPT),
    new HumanMessage(humanPrompt),
  ])
}