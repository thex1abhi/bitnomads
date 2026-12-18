import mongoose from "mongoose"

const conversationSchema = new mongoose.Schema(
    {
        conversationId: { type: String, required: true, unique: true },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        title: { type: String, default: "New chat" },
    },
    { timestamps: true }
)


conversationSchema.index({ userId: 1, updatedAt: -1 })

const Conversation = mongoose.model("Conversation", conversationSchema)
export default Conversation