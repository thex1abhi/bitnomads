import mongoose from "mongoose"

const messageSchema = new mongoose.Schema(
    {
        conversationId: { type: String, required: true, index: true },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
        role: { type: String, enum: ["user", "assistant"], required: true },
        content: { type: String, required: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
)

messageSchema.index({ conversationId: 1, createdAt: 1 })

export const Message = mongoose.model("Message", messageSchema)