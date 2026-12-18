import mongoose from "mongoose"

const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    resource: { type: String, default: "" },
    done: { type: Boolean, default: false },
    doneAt: { type: Date, default: null }, // handy later for streaks and charts
})

const phaseSchema = new mongoose.Schema({
    title: { type: String, required: true },
    timeframe: { type: String, default: "" }, // e.g. "0-1 month"
    goal: { type: String, default: "" },
    tasks: [taskSchema],
})

const weightedSkillSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        weight: { type: Number, min: 1, max: 10, required: true },
        isCore: { type: Boolean, default: false },
        possessed: { type: Boolean, default: false },
        nptelRelevant: { type: Boolean, default: false },
        searchQuery: { type: String, required: true },
    },
    { _id: false }
)

const roadmapSchema = new mongoose.Schema(
    {
        userId: { type: String, required: true },
        conversationId: { type: String, default: null },
        title: { type: String, required: true },
        targetRole: { type: String, default: "" },
        matchScore: { type: Number, min: 0, max: 100, default: 0 },
        skills: { type: [weightedSkillSchema], default: [] },
        phases: [phaseSchema],
    },
    { timestamps: true }
)

roadmapSchema.index({ userId: 1, updatedAt: -1 })

const Roadmap = mongoose.model("Roadmap", roadmapSchema)
export default Roadmap