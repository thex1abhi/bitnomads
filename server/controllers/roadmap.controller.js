import { extractRoadmap } from "../agents/roadmap.extractor.js"
import Roadmap from "../models/roadmap.model.js"

const progressOf = (tasks) => {
  const done = tasks.filter((t) => t.done).length
  return {
    done,
    total: tasks.length,
    percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
  }
}

const getResourceUrl = (resource) => {
  if (typeof resource !== "string") return ""

  const markdownUrl = resource.match(/\]\((https?:\/\/[^)\s]+)\)/i)
  if (markdownUrl) return markdownUrl[1]

  const plainUrl = resource.match(/https?:\/\/[^\s<>)]+/i)
  if (plainUrl) return plainUrl[0].replace(/[.,;!?]+$/, "")

  return ""
}

// adds progress numbers so the frontend doesn't have to calculate them
const toDTO = (doc) => {
  const r = doc.toObject ? doc.toObject() : doc
  return {
    ...r,
    phases: r.phases.map((p) => ({
      ...p,
      tasks: p.tasks.map((task) => {
        const plainTask = typeof task.toObject === "function" ? task.toObject() : task
        return { ...plainTask, resourceUrl: getResourceUrl(plainTask.resource) }
      }),
      progress: progressOf(p.tasks),
    })),
    progress: progressOf(r.phases.flatMap((p) => p.tasks)),
  }
}

export const createFromMessage = async (req, res) => {
  let extracted = req.body.roadmap

  if (!extracted) {
    const content = req.body.content?.trim()
    if (!content || content.length < 100) {
      return res.status(400).json({ error: "Message is too short to contain a roadmap" })
    }
    if (content.length > 20000) {
      return res.status(400).json({ error: "Message is too long" })
    }

    try {
      extracted = await extractRoadmap(content)
    } catch (err) {
      console.error("extractRoadmap error:", err)
      return res.status(502).json({ error: "Couldn't process the roadmap. Please try again." })
    }
  }

  const textOrEmpty = (value) => typeof value === "string" ? value.trim() : ""
  const phases = (extracted?.phases || [])
    .map((phase) => ({
      title: textOrEmpty(phase.title) || "Learning phase",
      timeframe: textOrEmpty(phase.timeframe),
      goal: textOrEmpty(phase.goal),
      tasks: (phase.tasks || [])
        .map((task) => ({
          title: textOrEmpty(task.title),
          resource: textOrEmpty(task.resource),
        }))
        .filter((task) => task.title),
    }))
    .filter((phase) => phase.tasks.length)
  if (!phases.length) {
    return res.status(422).json({ error: "I couldn't find a roadmap in this message." })
  }

  const roadmap = await Roadmap.create({
    userId: req.user.id,
    conversationId: req.body.conversationId || null,
    title: extracted.title?.slice(0, 80) || "My roadmap",
    phases,
  })

  res.status(201).json({ roadmap: toDTO(roadmap) })
}

export const listRoadmaps = async (req, res) => {
  const roadmaps = await Roadmap.find({ userId: req.user.id }).sort({ updatedAt: -1 }).limit(50)
  res.json({ roadmaps: roadmaps.map(toDTO) })
}

export const getRoadmap = async (req, res) => {
  const roadmap = await Roadmap.findOne({ _id: req.params.id, userId: req.user.id })
  if (!roadmap) return res.status(404).json({ error: "Roadmap not found" })
  res.json({ roadmap: toDTO(roadmap) })
}

export const toggleTask = async (req, res) => {
  const { done } = req.body
  if (typeof done !== "boolean") {
    return res.status(400).json({ error: "done must be true or false" })
  }

  const roadmap = await Roadmap.findOne({ _id: req.params.id, userId: req.user.id })
  if (!roadmap) return res.status(404).json({ error: "Roadmap not found" })

  let task = null
  for (const phase of roadmap.phases) {
    task = phase.tasks.id(req.params.taskId)
    if (task) break
  }
  if (!task) return res.status(404).json({ error: "Task not found" })

  task.done = done
  task.doneAt = done ? new Date() : null
  await roadmap.save()

  res.json({ roadmap: toDTO(roadmap) })
}


export const deleteRoadmap = async (req, res) => {
  const result = await Roadmap.deleteOne({ _id: req.params.id, userId: req.user.id })
  if (!result.deletedCount) return res.status(404).json({ error: "Roadmap not found" })
  res.json({ success: true })
}