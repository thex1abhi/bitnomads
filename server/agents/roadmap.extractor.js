import { z } from "zod"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getModel } from "../configs/llmModels.js"


export const roadmapSchema = z.object({
  title: z.string().describe("Short roadmap title, max 60 characters"),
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
              resource: z.string().describe("Resource name and URL in Markdown link format [Name](URL) if a link is present; use the resource name alone only when no URL is available; empty if none"),
            })
          )
          .max(8),
      })
    )
    .max(6),
})

const SYSTEM_PROMPT = `You convert a career roadmap written in text into structured JSON.

Rules:
- Use ONLY what is in the text. Do not add phases, tasks, or resources.
- Keep the original order of phases.
- Make each task a short, actionable item (start with a verb).
- If the text contains no roadmap or learning plan, return an empty phases array.`

export const extractRoadmap = async (content) => {
  const llm = await getModel("roadmap")
  return extractRoadmapWithModel(llm, content)
}

export const extractRoadmapWithModel = async (llm, content) => {
  try {
    const structured = llm.withStructuredOutput(roadmapSchema)
    return await structured.invoke([
      new SystemMessage(SYSTEM_PROMPT),
      new HumanMessage(content),
    ])
  } catch (structuredError) {
    const response = await llm.invoke([
      new SystemMessage(`${SYSTEM_PROMPT}

Return only valid JSON matching this shape:
{
  "title": "Roadmap title",
  "phases": [
    {
      "title": "Phase title",
      "timeframe": "0-1 month",
      "goal": "Phase goal",
      "tasks": [
        { "title": "Task title", "resource": "[Resource name](https://example.com)" }
      ]
    }
  ]
}`),
      new HumanMessage(content),
    ])

    const text = typeof response.content === "string"
      ? response.content
      : response.content.map((part) => part.text ?? "").join("")
    const jsonText = text
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")

    try {
      return roadmapSchema.parse(JSON.parse(jsonText))
    } catch (jsonError) {
      const error = new Error("Roadmap extraction returned invalid output")
      error.cause = { structuredError, jsonError }
      throw error
    }
  }
}