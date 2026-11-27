import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    role: { type: String, enum: ["user", "assistant"], required: true },
    text: { type: String, required: true, maxlength: 4000 },
    createdAt: { type: Date, default: Date.now }
}, { _id: true });

const conversationSchema = new mongoose.Schema({
    sessionId: { type: String, required: true, unique: true, index: true },
    messages: { type: [messageSchema], default: [] }
}, { timestamps: true, collection: "conversations" });

export default mongoose.models.Conversation || mongoose.model("Conversation", conversationSchema);
