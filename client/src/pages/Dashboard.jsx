import { useEffect, useState } from "react"
import { Link, NavLink } from "react-router-dom"
import { serverUrl } from "../App"
import axios from "axios"
import { getToken } from "../features/auth"

const headers = () => {
  const token = getToken()
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
    isActive
      ? "border border-line bg-white text-accent"
      : "text-muted hover:bg-white hover:text-ink"
  }`

function Navbar() {
  return (
    <header className="sticky top-0 z-10 flex h-[72px] items-center justify-between border-b border-line bg-paper px-4 sm:px-10 lg:px-16">
      <Link to="/" className="font-display text-2xl font-extrabold tracking-tight">
        SkillScape
      </Link>
      <div className="flex items-center gap-1">
        <NavLink to="/chat" className={navLinkClass}>
          Chat
        </NavLink>
        <NavLink to="/dashboard" className={navLinkClass}>
          Dashboard
        </NavLink>
      </div>
    </header>
  )
}

function CompletionChart({ done, total }) {
  const remaining = total - done
  const percent = total ? Math.round((done / total) * 100) : 0

  const size = 180
  const stroke = 26
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const doneLen = total ? (done / total) * c : 0

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`${percent}% of tasks completed`}
          className="-rotate-90"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth={stroke}
          />
          {done > 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="#059669"
              strokeWidth={stroke}
              strokeDasharray={`${doneLen} ${c - doneLen}`}
              className="transition-all duration-500"
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold text-slate-900">{percent}%</span>
          <span className="text-xs text-slate-500">complete</span>
        </div>
      </div>

      <ul className="w-full space-y-3 text-sm">
        <li className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-2 text-slate-700">
            <span className="h-3 w-3 rounded-full bg-emerald-600" />
            Done
          </span>
          <span className="font-semibold text-slate-900">{done}</span>
        </li>
        <li className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-2 text-slate-700">
            <span className="h-3 w-3 rounded-full bg-slate-300" />
            Remaining
          </span>
          <span className="font-semibold text-slate-900">{remaining}</span>
        </li>
        <li className="flex items-center justify-between gap-6 border-t border-slate-200 pt-3">
          <span className="text-slate-700">Total tasks</span>
          <span className="font-semibold text-slate-900">{total}</span>
        </li>
      </ul>
    </div>
  )
}

const ProgressBar = ({ percent }) => (
  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
    <div
      className="h-full rounded-full bg-emerald-600 transition-all duration-300"
      style={{ width: `${percent}%` }}
    />
  </div>
)

function SkillGapSection({ skills = [], matchScore = 0 }) {
  if (!skills.length) return null

  const sorted = [...skills].sort((a, b) => (b.weight || 0) - (a.weight || 0))
  const possessed = sorted.filter((s) => s.possessed)
  const missing = sorted.filter((s) => !s.possessed)

  return (
    <div className="space-y-4 rounded-md border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold text-slate-800">Weighted Skill Gap</h4>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
          {matchScore}% match
        </span>
      </div>

      {possessed.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Skills you have ({possessed.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {possessed.map((skill) => (
              <span
                key={skill.name}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200"
              >
                {skill.name}
                <span className="text-[11px] text-emerald-700/80">{skill.weight}/10</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {missing.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Have to learn ({missing.length})
          </p>
          <ul className="space-y-2">
            {missing.map((skill) => {
              const q = encodeURIComponent(skill.searchQuery || skill.name)
              return (
                <li
                  key={skill.name}
                  className="flex flex-col justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-800">{skill.name}</span>
                    <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                      Weight {skill.weight}/10
                    </span>
                    {skill.isCore && (
                      <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
                        Core
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs font-medium">
                    <a
                      href={`https://www.youtube.com/results?search_query=${q}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded border border-slate-200 bg-white px-2.5 py-1 text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
                    >
                      YouTube
                    </a>
                    {skill.nptelRelevant && (
                      <a
                        href={`https://www.youtube.com/results?search_query=${q}+NPTEL`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700 hover:bg-emerald-100"
                      >
                        NPTEL
                      </a>
                    )}
                    <a
                      href={`https://www.coursera.org/search?query=${q}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded border border-slate-200 bg-white px-2.5 py-1 text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
                    >
                      Coursera
                    </a>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

function RoadmapCard({ roadmap, onToggle, onDelete }) {
  const [open, setOpen] = useState(false)
  const hasSkills = roadmap.skills?.length > 0

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="block w-full p-5 text-left hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-slate-900">{roadmap.title}</h3>
              {roadmap.targetRole && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  {roadmap.targetRole}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {roadmap.progress.done} of {roadmap.progress.total} tasks done
              {hasSkills && ` · Skill match: ${roadmap.matchScore ?? 0}%`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold text-emerald-700">{roadmap.progress.percent}%</span>
            <span
              className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
              aria-hidden="true"
            >
              ▾
            </span>
          </div>
        </div>
        <div className="mt-3">
          <ProgressBar percent={roadmap.progress.percent} />
        </div>
      </button>

      {open && (
        <div className="space-y-6 border-t border-slate-200 bg-slate-50 p-5">
          {hasSkills && (
            <SkillGapSection skills={roadmap.skills} matchScore={roadmap.matchScore ?? 0} />
          )}

          {roadmap.phases.map((phase) => (
            <div key={phase._id}>
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-slate-800">
                  {phase.title}
                  {phase.timeframe && (
                    <span className="ml-2 text-sm font-normal text-slate-500">
                      ({phase.timeframe})
                    </span>
                  )}
                </h4>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                  {phase.progress.done}/{phase.progress.total}
                </span>
              </div>
              {phase.goal && <p className="mt-0.5 text-sm text-slate-500">{phase.goal}</p>}

              <ul className="mt-3 space-y-2">
                {phase.tasks.map((task) => (
                  <li key={task._id}>
                    <label className="flex cursor-pointer items-start gap-2.5 rounded-md bg-white p-2.5 ring-1 ring-slate-200">
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => onToggle(roadmap._id, task._id, !task.done)}
                        className="mt-1 h-4 w-4 accent-emerald-600"
                      />
                      <span
                        className={task.done ? "text-slate-400 line-through" : "text-slate-800"}
                      >
                        {task.title}
                        {task.resource && (
                          <span className="block text-xs text-slate-500">📚 {task.resource}</span>
                        )}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <button
            onClick={() => onDelete(roadmap._id)}
            className="text-sm font-medium text-red-600 hover:underline"
          >
            Delete roadmap
          </button>
        </div>
      )}
    </div>
  )
}

const Stat = ({ label, value }) => (
  <div className="rounded-lg border border-slate-200 bg-white px-5 py-4">
    <div className="text-3xl font-bold text-slate-900">{value}</div>
    <div className="mt-0.5 text-sm text-slate-500">{label}</div>
  </div>
)

export default function Dashboard() {
  const [roadmaps, setRoadmaps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    axios
      .get(`${serverUrl}/api/roadmap/list`, { withCredentials: true, headers: headers() })
      .then((res) => setRoadmaps(res.data.roadmaps || []))
      .catch((err) => {
        const message =
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Couldn't load your roadmaps"
        setError(message)
      })
      .finally(() => setLoading(false))
  }, [])

  const replace = (updated) =>
    setRoadmaps((prev) => prev.map((r) => (r._id === updated._id ? updated : r)))

  const handleToggle = async (roadmapId, taskId, done) => {
    const before = roadmaps.find((r) => r._id === roadmapId)

    setRoadmaps((prev) =>
      prev.map((r) =>
        r._id !== roadmapId
          ? r
          : {
              ...r,
              phases: r.phases.map((p) => ({
                ...p,
                tasks: p.tasks.map((t) => (t._id === taskId ? { ...t, done } : t)),
              })),
            }
      )
    )

    try {
      const res = await axios.patch(
        `${serverUrl}/api/roadmap/${roadmapId}/tasks/${taskId}`,
        { done },
        { withCredentials: true, headers: headers() }
      )
      replace(res.data.roadmap)
    } catch {
      if (before) replace(before)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this roadmap?")) return
    try {
      await axios.delete(`${serverUrl}/api/roadmap/${id}`, {
        withCredentials: true,
        headers: headers(),
      })
      setRoadmaps((prev) => prev.filter((r) => r._id !== id))
    } catch {
      setError("Couldn't delete the roadmap")
    }
  }

  const totals = roadmaps.reduce(
    (acc, r) => ({ done: acc.done + r.progress.done, total: acc.total + r.progress.total }),
    { done: 0, total: 0 }
  )

  const scoredRoadmaps = roadmaps.filter((r) => r.skills?.length > 0)
  const avgMatchScore = scoredRoadmaps.length
    ? Math.round(
        scoredRoadmaps.reduce((sum, r) => sum + (r.matchScore ?? 0), 0) / scoredRoadmaps.length
      )
    : null

  let body
  if (loading) {
    body = <p className="text-slate-500">Loading...</p>
  } else if (error) {
    body = <p className="text-red-600">{error}</p>
  } else {
    body = (
      <>
        <h1 className="text-2xl font-bold text-slate-900">Your dashboard</h1>

        {roadmaps.length > 0 && (
          <div className="mt-5 grid gap-4 md:grid-cols-5">
            <div className="rounded-lg border border-slate-200 bg-white p-6 md:col-span-3">
              <h2 className="mb-5 font-semibold text-slate-800">Task completion</h2>
              <CompletionChart done={totals.done} total={totals.total} />
            </div>
            <div className="grid gap-4 md:col-span-2">
              <Stat label="Roadmaps" value={roadmaps.length} />
              <Stat label="Tasks done" value={totals.done} />
              {avgMatchScore !== null && <Stat label="Avg skill match" value={`${avgMatchScore}%`} />}
            </div>
          </div>
        )}

        <h2 className="mt-8 font-semibold text-slate-800">Your roadmaps</h2>
        <div className="mt-3 space-y-4">
          {roadmaps.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-slate-700">No roadmaps yet.</p>
              <p className="mt-1 text-sm text-slate-500">
                Ask the career assistant for a roadmap, then click "Save as roadmap".
              </p>
              <Link
                to="/chat"
                className="mt-4 inline-block rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Go to chat
              </Link>
            </div>
          ) : (
            roadmaps.map((r) => (
              <RoadmapCard
                key={r._id}
                roadmap={r}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      </>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8">{body}</main>
    </div>
  )
}