import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    sessionId: { type: String, required: true, unique: true, index: true },
    displayName: { type: String, default: "User", trim: true, maxlength: 80 },
    lastSeen: { type: Date, default: Date.now }
}, { timestamps: true, collection: "users" });

export default mongoose.models.User || mongoose.model("User", userSchema);
