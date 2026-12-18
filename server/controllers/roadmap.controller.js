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

const calculateMatchScore = (skills = []) => {
  if (!skills.length) return 0
  const totalWeight = skills.reduce((sum, s) => sum + (s.weight || 0), 0)
  if (totalWeight === 0) return 0

  const possessedWeight = skills
    .filter((s) => s.possessed)
    .reduce((sum, s) => sum + (s.weight || 0), 0)

  return Math.round((possessedWeight / totalWeight) * 100)
}

// adds progress numbers so the frontend doesn't have to calculate them
const toDTO = (doc) => {
  const r = doc.toObject ? doc.toObject() : doc
  const skills = r.skills || []
  return {
    ...r,
    skills,
    matchScore: calculateMatchScore(skills),
    phases: r.phases.map((p) => ({ ...p, progress: progressOf(p.tasks) })),
    progress: progressOf(r.phases.flatMap((p) => p.tasks)),
  }
}

export const createFromMessage = async (req, res) => {
  const content = req.body.content?.trim()
  if (!content || content.length < 100) {
    return res.status(400).json({ error: "Message is too short to contain a roadmap" })
  }
  if (content.length > 20000) {
    return res.status(400).json({ error: "Message is too long" })
  }

  // optional: pass userSkills array if sent from frontend
  const userSkills = Array.isArray(req.body.userSkills) ? req.body.userSkills : []

  let extracted
  try {
    extracted = await extractRoadmap(content, userSkills)
  } catch (err) {
    console.error("extractRoadmap error:", err)
    return res.status(502).json({ error: "Couldn't process the roadmap. Please try again." })
  }

  const phases = (extracted.phases || []).filter((p) => p.tasks?.length)
  if (!phases.length) {
    return res.status(422).json({ error: "I couldn't find a roadmap in this message." })
  }

  const skills = extracted.skills || []
  const matchScore = calculateMatchScore(skills)

  const roadmap = await Roadmap.create({
    userId: req.user.id,
    conversationId: req.body.conversationId || null,
    title: extracted.title?.slice(0, 80) || "My roadmap",
    targetRole: extracted.targetRole || "",
    matchScore,
    skills,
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