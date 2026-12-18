import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import { searchCareerMarket } from "../configs/webSearch.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const roles = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "role-skills.json"), "utf8"))
const market = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "market-data.json"), "utf8"))

const aliases = {
  "front end": "Frontend Developer",
  "frontend": "Frontend Developer",
  "fullstack": "Full Stack Developer",
  "full stack": "Full Stack Developer",
  "back end": "Backend Developer",
  "backend": "Backend Developer",
  "java": "Java Full Stack Developer",
  "data": "Data Analyst",
  "analyst": "Data Analyst",
  "machine learning": "Machine Learning Engineer",
  "ml": "Machine Learning Engineer",
  "devops": "DevOps Engineer",
  "cloud": "Cloud Engineer",
  "security": "Cybersecurity Analyst",
  "mobile": "Mobile Developer",
  "qa": "QA / Automation Engineer",
}

const normalizeSkill = (skill) =>
  String(skill).toLowerCase().replace(/[^a-z0-9+#]/g, "").replace(/^reactjs$/, "react")

const interestMatchesRole = (role, interests) => {
  if (!interests.length) return 0
  const haystack = `${role.title} ${role.category} ${role.description}`.toLowerCase()
  return interests.filter((interest) => {
    const interestText = String(interest).trim().toLowerCase()
    return interestText && haystack.includes(interestText)
  }).length
}

export const getCareerRecommendations = async (req, res) => {
  const userSkills = Array.isArray(req.user.skills) ? req.user.skills : []
  const interests = Array.isArray(req.user.interests) ? req.user.interests : []
  const normalizedUserSkills = new Set(userSkills.map(normalizeSkill))

  const recommendations = roles.map((role) => {
    const owned = role.skills.filter((skill) => normalizedUserSkills.has(normalizeSkill(skill)))
    const missing = role.skills.filter((skill) => !normalizedUserSkills.has(normalizeSkill(skill)))
    const skillScore = role.skills.length ? Math.round((owned.length / role.skills.length) * 100) : 0
    const interestScore = interestMatchesRole(role, interests) ? 12 : 0
    const experienceBonus = Math.min(Number(req.user.experience || 0) * 2, 8)
    const matchScore = Math.min(100, skillScore + interestScore + experienceBonus)
    const marketData = market.roles[role.id] || null

    return {
      ...role,
      matchScore,
      skillScore,
      ownedSkills: owned,
      missingSkills: missing,
      market: marketData,
    }
  }).sort((a, b) => b.matchScore - a.matchScore)

  const top = recommendations.slice(0, 6)
  res.json({
    asOf: market.asOf,
    region: market.region,
    profile: {
      skills: userSkills,
      experience: Number(req.user.experience || 0),
      interests,
    },
    recommendations: top,
  })
}

export const getMarketData = async (req, res) => {
  const roleQuery = String(req.query.role || "").trim()
  if (!roleQuery) {
    return res.status(400).json({ error: "role is required" })
  }

  const roleText = roleQuery.toLowerCase()
  const alias = Object.entries(aliases).find(([key]) => roleText.includes(key))?.[1]
  const role = roles.find((item) =>
    item.title.toLowerCase() === roleText ||
    item.title.toLowerCase() === alias?.toLowerCase() ||
    item.id === roleText
  ) || roles.find((item) => roleText.includes(item.title.toLowerCase()))

  if (!role) return res.status(404).json({ error: "Career role not found" })

  const liveSearch = await searchCareerMarket(role.title)
  res.json({
    role,
    market: market.roles[role.id] || null,
    curatedAsOf: market.asOf,
    region: market.region,
    liveSearch,
  })
}
