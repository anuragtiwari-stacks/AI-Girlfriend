import mongoose from "mongoose";

const memorySchema = new mongoose.Schema({
    sessionId: { type: String, required: true, index: true },
    content: { type: String, required: true, trim: true, maxlength: 500 },
    category: { type: String, default: "general", maxlength: 40 },
    source: { type: String, default: "conversation" },
    createdAt: { type: Date, default: Date.now }
}, { timestamps: true, collection: "memories" });

memorySchema.index({ sessionId: 1, createdAt: -1 });

export default mongoose.models.Memory || mongoose.model("Memory", memorySchema);
