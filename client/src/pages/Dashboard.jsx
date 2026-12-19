import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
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
          {/* remaining slice (full ring underneath) */}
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

function RoadmapCard({ roadmap, onToggle, onDelete }) {
  const [open, setOpen] = useState(false)

  const getSafeResourceUrl = (task) => {
    if (task.resourceUrl) return task.resourceUrl
    if (!task.resource) return ""

    const markdownUrl = task.resource.match(/\]\((https?:\/\/[^)\s]+)\)/i)
    if (markdownUrl) return markdownUrl[1]

    const plainUrl = task.resource.match(/https?:\/\/[^\s<>)]+/i)
    if (plainUrl) return plainUrl[0].replace(/[.,;!?]+$/, "")

    return ""
  }

  const resourceLabel = (resource) =>
    resource
      .replace(/^\[([^\]]+)\]\(https?:\/\/[^)]+\)$/i, "$1")
      .replace(/https?:\/\/[^\s<>)]+/i, "")
      .replace(/^[\s\-:]+|[\s\-:]+$/g, "")
      .trim()

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="block w-full p-5 text-left hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{roadmap.title}</h3>
            <p className="mt-1 text-sm text-slate-500">
              {roadmap.progress.done} of {roadmap.progress.total} tasks done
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
                          getSafeResourceUrl(task) ? (
                            <a
                              href={getSafeResourceUrl(task)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(event) => event.stopPropagation()}
                              className="mt-1 block text-xs text-emerald-700 underline decoration-emerald-300 underline-offset-2"
                            >
                              📚 {resourceLabel(task.resource) || task.resource}
                            </a>
                          ) : (
                            <span className="mt-1 block text-xs text-slate-500">
                              📚 {task.resource}
                            </span>
                          )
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

/* ---------- Stat tile ---------- */

const Stat = ({ label, value }) => (
  <div className="rounded-lg border border-slate-200 bg-white px-5 py-4">
    <div className="text-3xl font-bold text-slate-900">{value}</div>
    <div className="mt-0.5 text-sm text-slate-500">{label}</div>
  </div>
)

function SkillsRadar({ skills }) {
  const size = 280
  const center = size / 2
  const radius = 105
  const items = skills.slice(0, 6)
  const count = items.length

  const point = (index, value) => {
    const angle = (Math.PI * 2 * index) / Math.max(count, 1) - Math.PI / 2
    const distance = radius * (value / 100)
    return `${center + Math.cos(angle) * distance},${center + Math.sin(angle) * distance}`
  }

  const ringPoints = (value) =>
    Array.from({ length: count }, (_, index) => point(index, value)).join(" ")

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto h-64 w-full max-w-sm"
      role="img"
      aria-label="Skills radar chart"
    >
      {[25, 50, 75, 100].map((value) => (
        <polygon
          key={value}
          points={ringPoints(value)}
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="1"
        />
      ))}
      {items.map((skill, index) => {
        const angle = (Math.PI * 2 * index) / Math.max(count, 1) - Math.PI / 2
        return (
          <line
            key={skill.skill}
            x1={center}
            y1={center}
            x2={center + Math.cos(angle) * radius}
            y2={center + Math.sin(angle) * radius}
            stroke="#cbd5e1"
          />
        )
      })}
      {count > 0 && (
        <polygon
          points={items.map((skill, index) => point(index, skill.percent)).join(" ")}
          fill="rgba(16, 185, 129, 0.28)"
          stroke="#059669"
          strokeWidth="3"
        />
      )}
      {items.map((skill, index) => {
        const angle = (Math.PI * 2 * index) / Math.max(count, 1) - Math.PI / 2
        const x = center + Math.cos(angle) * (radius + 34)
        const y = center + Math.sin(angle) * (radius + 34)
        return (
          <text
            key={skill.skill}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-slate-600 text-[9px]"
          >
            {skill.skill.length > 12 ? `${skill.skill.slice(0, 11)}...` : skill.skill}
          </text>
        )
      })}
    </svg>
  )
}

function SkillGapChart({ career }) {
  return (
    <div className="space-y-3">
      {career.ownedSkills.slice(0, 5).map((skill) => (
        <div key={skill}>
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-slate-700">{skill}</span>
            <span className="font-semibold text-emerald-700">Matched</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-emerald-500" style={{ width: "100%" }} />
          </div>
        </div>
      ))}
      {career.missingSkills.slice(0, 6).map((skill) => (
        <div key={skill}>
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-slate-700">{skill}</span>
            <span className="font-semibold text-amber-700">Missing</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-amber-400" style={{ width: "35%" }} />
          </div>
        </div>
      ))}
    </div>
  )
}

/* ---------- Page ---------- */

export default function Dashboard() {
  const [roadmaps, setRoadmaps] = useState([])
  const [careerData, setCareerData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    Promise.all([
      axios.get(`${serverUrl}/api/roadmap/list`, { withCredentials: true, headers: headers() }),
      axios.get(`${serverUrl}/api/careers/recommendations`, { withCredentials: true, headers: headers() }),
    ])
      .then(([roadmapResponse, careerResponse]) => {
        setRoadmaps(roadmapResponse.data.roadmaps || [])
        setCareerData(careerResponse.data)
      })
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

    // optimistic update: tick instantly, revert if the request fails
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

  let body
  if (loading) {
    body = <p className="text-slate-500">Loading...</p>
  } else if (error) {
    body = <p className="text-red-600">{error}</p>
  } else {
    body = (
      <>
        <h1 className="text-2xl font-bold text-slate-900">Your dashboard</h1>

        {careerData && (
          <>
            {careerData.recommendations.length === 0 ? (
              <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-5">
                <h2 className="font-semibold text-slate-800">Complete your profile</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Add skills and interests to generate career matches.
                </p>
                <Link to="/update-profile" className="mt-3 inline-block text-sm font-semibold text-emerald-700">
                  Update profile
                </Link>
              </div>
            ) : (
              <>
                <section className="mt-6">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-semibold text-slate-800">Recommended careers</h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Matches are calculated from your skills, interests, and experience.
                      </p>
                    </div>
                    <Link to="/update-profile" className="text-sm font-semibold text-emerald-700 hover:underline">
                      Edit profile
                    </Link>
                  </div>

                  <div className="mt-3 grid gap-4 lg:grid-cols-3">
                    {careerData.recommendations.slice(0, 6).map((career) => (
                      <article key={career.id} className="rounded-lg border border-slate-200 bg-white p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                              {career.category}
                            </span>
                            <h3 className="mt-1 font-semibold text-slate-900">{career.title}</h3>
                          </div>
                          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-emerald-50 text-lg font-bold text-emerald-700 ring-4 ring-emerald-100">
                            {career.matchScore}%
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-5 text-slate-500">{career.description}</p>

                        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                          <div className="rounded-md bg-slate-50 p-2">
                            <span className="block text-slate-500">Skill match</span>
                            <strong className="text-slate-900">{career.skillScore}%</strong>
                          </div>
                          <div className="rounded-md bg-slate-50 p-2">
                            <span className="block text-slate-500">Market demand</span>
                            <strong className="text-slate-900">{career.market?.demand || "Not rated"}</strong>
                          </div>
                        </div>

                        <div className="mt-4">
                          <p className="text-xs font-semibold text-slate-700">Skills to add</p>
                          {career.missingSkills.length ? (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {career.missingSkills.slice(0, 4).map((skill) => (
                                <span key={skill} className="rounded-full bg-amber-50 px-2 py-1 text-xs text-amber-800">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="mt-2 text-xs text-emerald-700">No major skill gaps</p>
                          )}
                        </div>

                        {career.market && (
                          <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                            <span className="font-semibold text-slate-700">{career.market.salaryRange}</span>
                            <span className="mx-2">•</span>
                            Growth {career.market.growth}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </section>

                {careerData.recommendations[0] && (
                  <section className="mt-6 grid gap-4 lg:grid-cols-5">
                    <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-3">
                      <h2 className="font-semibold text-slate-800">
                        Top match: {careerData.recommendations[0].title}
                      </h2>
                      <div className="mt-4">
                        <SkillGapChart career={careerData.recommendations[0]} />
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-2">
                      <h2 className="font-semibold text-slate-800">Skills radar</h2>
                      <SkillsRadar
                        skills={careerData.recommendations[0].skills.slice(0, 6).map((skill) => ({
                          skill,
                          percent: careerData.recommendations[0].ownedSkills.includes(skill) ? 100 : 38,
                        }))}
                      />
                    </div>
                  </section>
                )}

                <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-semibold text-slate-800">India market snapshot</h2>
                      <p className="mt-1 text-xs text-slate-500">
                        Curated market data • Updated {careerData.asOf}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                      {careerData.region}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-3 md:grid-cols-3">
                    {careerData.recommendations.slice(0, 3).map((career) => (
                      <div key={career.id} className="rounded-lg bg-slate-50 p-4">
                        <p className="font-semibold text-slate-800">{career.title}</p>
                        <div className="mt-2 flex items-end justify-between">
                          <div>
                            <p className="text-xs text-slate-500">Salary range</p>
                            <p className="mt-1 text-sm font-bold text-slate-900">
                              {career.market?.salaryRange || "Not available"}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-slate-500">Demand</p>
                            <p className="mt-1 text-sm font-bold text-emerald-700">
                              {career.market?.demand || "Not rated"}
                            </p>
                          </div>
                        </div>
                        {career.market?.hiring && (
                          <p className="mt-3 text-xs leading-5 text-slate-500">{career.market.hiring}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}
          </>
        )}

        {roadmaps.length > 0 && (
          <div className="mt-5 grid gap-4 md:grid-cols-5">
            <div className="rounded-lg border border-slate-200 bg-white p-6 md:col-span-3">
              <h2 className="mb-5 font-semibold text-slate-800">Task completion</h2>
              <CompletionChart done={totals.done} total={totals.total} />
            </div>
            <div className="grid gap-4 md:col-span-2">
              <Stat label="Roadmaps" value={roadmaps.length} />
              <Stat label="Tasks done" value={totals.done} />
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
      <main className="mx-auto max-w-5xl px-4 py-8">{body}</main>
    </div>
  )
}