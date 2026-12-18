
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

const roadmapSchema = new mongoose.Schema(
    {
        userId: { type: String, required: true },
        conversationId: { type: String, default: null },
        title: { type: String, required: true },
        phases: [phaseSchema],
    },
    { timestamps: true }
)

roadmapSchema.index({ userId: 1, updatedAt: -1 })

 const Roadmap = mongoose.model("Roadmap", roadmapSchema)
 export default Roadmap