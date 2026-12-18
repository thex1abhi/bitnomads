import { useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import { serverUrl } from "../src/App"
import { getToken } from "../src/features/auth"



// cheap check so the button only appears on roadmap-like replies
export const looksLikeRoadmap = (text) =>
  text.length > 300 && /(roadmap|phase|month|week)/i.test(text)

export default function SaveRoadmapButton({ content, roadmap, conversationId }) {
  const [status, setStatus] = useState("idle") // idle | saving | saved | error
  const [error, setError] = useState("")

  const save = async () => {
    setStatus("saving")
    setError("")
    try {
      const token = getToken()
      if (!token) throw new Error("Please log in to save roadmaps")

      await axios.post(
        `${serverUrl}/api/roadmap/from-message`,
        { content, roadmap, conversationId },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${token}` },
        },
      )
      setStatus("saved")
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Failed to save")
      setStatus("error")
    }
  }

  if (status === "saved") {
    return (
      <Link to="/dashboard" className="text-sm font-medium text-green-700 hover:underline">
        ✓ Saved. View on dashboard
      </Link>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={save}
        disabled={status === "saving"}
        className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
      >
        {status === "saving" ? "Saving..." : "📌 Save as roadmap"}
      </button>
      {status === "error" && <span className="text-sm text-red-600">{error}</span>}
    </div>
  )
}
