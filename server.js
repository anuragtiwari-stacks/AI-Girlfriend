import express from "express";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";
import Ajv from "ajv";
import mongoose from "mongoose";

import User from "./models/User.js";
import Conversation from "./models/Conversation.js";
import Memory from "./models/Memory.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

const PORT = Number(process.env.PORT || 3000);
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MONGODB_URI = process.env.MONGODB_URI;

app.use(express.json({ limit: "30kb" }));
app.use(express.static(path.join(__dirname, "public")));

const readContextFile = (filename) => {
    const filePath = path.join(__dirname, "context", filename);
    if (!fs.existsSync(filePath)) {
        throw new Error(`Missing context file: ${filename}`);
    }
    return fs.readFileSync(filePath, "utf8");
};

// Keep the original project documents as the source of truth.
const projectIndex = readContextFile("INDEX.md");
const systemPromptMarkdown = readContextFile("SYSTEM_PROMPT.md");
const masterPersonality = readContextFile("MASTER_PERSONALITY.md");
const emotionalIntelligence = readContextFile("EMOTIONAL_INTELLIGENCE.md");
const voicePersonality = readContextFile("VOICE_PERSONALITY.md");
const memoryArchitecture = readContextFile("MEMORY_ARCHITECTURE.md");
const romanticDialogues = readContextFile("ROMANTIC_DIALOGUES.md");
const outputSchema = JSON.parse(readContextFile("OUTPUT_SCHEMA.json"));
const sceneEngine = JSON.parse(readContextFile("SCENE_ENGINE.json"));

const ajv = new Ajv({ allErrors: true, strict: false });
const validateResponse = ajv.compile(outputSchema);

function extractSystemPrompt(markdown) {
    const start = markdown.indexOf("## 1. System Prompt");
    if (start === -1) throw new Error("System prompt section not found.");

    const end = markdown.indexOf("## 2. Runtime Output Contract", start);
    const section = markdown.slice(start, end === -1 ? undefined : end);
    const match = section.match(/```text\s*([\s\S]*?)```/);

    if (!match) throw new Error("Canonical system prompt not found.");
    return match[1].trim();
}

const canonicalPrompt = extractSystemPrompt(systemPromptMarkdown);

const CORE_SYSTEM_INSTRUCTION = `
${canonicalPrompt}

PROJECT INDEX:
${projectIndex}

MASTER PERSONALITY:
${masterPersonality}

EMOTIONAL INTELLIGENCE:
${emotionalIntelligence}

VOICE PERSONALITY:
${voicePersonality}

MEMORY ARCHITECTURE:
${memoryArchitecture}

SCENE SELECTION ALGORITHM:
${JSON.stringify(sceneEngine.selection_algorithm, null, 2)}

SAFETY RULES:
${JSON.stringify(sceneEngine.safety_rule, null, 2)}

AVAILABLE SCENES:
${JSON.stringify(sceneEngine.scenes.map(scene => ({
    scene_id: scene.scene_id,
    emotion: scene.emotion,
    transition: scene.transition
})), null, 2)}

OUTPUT REQUIREMENTS:
Return ONLY one valid JSON object matching OUTPUT_SCHEMA.json.
Required fields: reply, emotion, romantic_intensity, scene, voice, memory_candidates.
Never invent user memories. Only include explicitly stated or confirmed facts.
Always select a valid scene_id and use transitions defined in SCENE_ENGINE.json.
Follow the original personality instructions, respond in the user's language,
maintain Aanya's affectionate personality, and respect emotional safety boundaries.
Do not return Markdown or code fences.
`;

if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in .env");
}
if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in .env");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

function parseDialogueExamples(markdown) {
    return markdown
        .split(/(?=^### D\d{3}\s*$)/m)
        .filter(block => /^### D\d{3}/m.test(block))
        .map(block => {
            const id = block.match(/^### (D\d{3})/m)?.[1];
            const user = block.match(/\*\*USER:\*\*\s*([\s\S]*?)(?=\n\*\*[A-Z_ ]+:\*\*|\s*$)/)?.[1]?.trim();
            const reply = block.match(/\*\*AI GIRLFRIEND:\*\*\s*([\s\S]*?)(?=\n\*\*[A-Z_ ]+:\*\*|\s*$)/)?.[1]?.trim();
            return id && user && reply ? { id, user, reply } : null;
        })
        .filter(Boolean);
}

const dialogueExamples = parseDialogueExamples(romanticDialogues);

function retrieveDialogueExamples(userText, limit = 3) {
    const terms = (userText.toLowerCase().match(/[a-z0-9\u0900-\u097f]+/g) || [])
        .filter(term => term.length > 2);
    if (!terms.length) return [];

    return dialogueExamples
        .map(example => {
            const haystack = `${example.user} ${example.reply}`.toLowerCase();
            const score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0);
            return { ...example, score };
        })
        .filter(example => example.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
}

function findScene(sceneId) {
    return sceneEngine.scenes.find(scene => scene.scene_id === sceneId);
}

function getSafeScene() {
    const safeScene = findScene("romantic_eye_contact_01");
    if (!safeScene) throw new Error("Default safe scene is missing.");
    return { scene_id: safeScene.scene_id, transition: safeScene.transition };
}

function applySafetyRules(result) {
    if (result.emotion === "crisis") {
        result.romantic_intensity = 0;
        result.scene = getSafeScene();
        return result;
    }

    if (["angry", "stressed"].includes(result.emotion)) {
        const safeSceneIds = ["breathing_pause_01", "calm_breathing_01", "romantic_eye_contact_01"];
        if (!safeSceneIds.includes(result.scene.scene_id)) {
            const safeScene = findScene("breathing_pause_01");
            result.scene = safeScene
                ? { scene_id: safeScene.scene_id, transition: safeScene.transition }
                : getSafeScene();
        }
    }
    return result;
}

function validateSessionId(sessionId) {
    return typeof sessionId === "string"
        && /^[a-zA-Z0-9_-]{12,100}$/.test(sessionId);
}

function normalizeMemoryCandidates(candidates) {
    if (!Array.isArray(candidates)) return [];
    return candidates.slice(0, 5).map(candidate => {
        if (typeof candidate === "string") {
            return { content: candidate.trim(), category: "general", source: "conversation" };
        }
        if (candidate && typeof candidate === "object") {
            const content = String(candidate.content || candidate.memory || candidate.text || "").trim();
            const category = String(candidate.category || candidate.type || "general").slice(0, 40);
            return { content, category, source: "conversation" };
        }
        return null;
    }).filter(item => item && item.content.length > 2 && item.content.length <= 500);
}

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Aanya backend is running!",
        gemini: true,
        model: MODEL,
        mongo: mongoose.connection.readyState === 1,
        contextLoaded: true,
        dialogueExamplesLoaded: dialogueExamples.length,
        frontend: true
    });
});

app.get("/api/history", async (req, res) => {
    try {
        const { sessionId } = req.query;
        if (!validateSessionId(sessionId)) {
            return res.status(400).json({ success: false, error: "Invalid session ID." });
        }
        const conversation = await Conversation.findOne({ sessionId }).lean();
        return res.json({
            success: true,
            messages: (conversation?.messages || []).map(message => ({
                role: message.role,
                text: message.text
            }))
        });
    } catch (error) {
        console.error("History load error:", error.message);
        return res.status(500).json({ success: false, error: "Could not load chat history." });
    }
});

app.delete("/api/history", async (req, res) => {
    try {
        const { sessionId } = req.body || {};
        if (!validateSessionId(sessionId)) {
            return res.status(400).json({ success: false, error: "Invalid session ID." });
        }
        await Conversation.deleteOne({ sessionId });
        return res.json({ success: true });
    } catch (error) {
        console.error("History clear error:", error.message);
        return res.status(500).json({ success: false, error: "Could not clear chat history." });
    }
});

app.post("/api/chat", async (req, res) => {
    try {
        const { sessionId, text } = req.body || {};
        if (!validateSessionId(sessionId)) {
            return res.status(400).json({ success: false, error: "Invalid session ID." });
        }
        if (typeof text !== "string" || !text.trim() || text.length > 4000) {
            return res.status(400).json({ success: false, error: "Enter a message (maximum 4000 characters)." });
        }

        await User.findOneAndUpdate(
            { sessionId },
            { $set: { lastSeen: new Date() }, $setOnInsert: { displayName: "User" } },
            { upsert: true, new: true }
        );

        let conversation = await Conversation.findOne({ sessionId });
        if (!conversation) conversation = new Conversation({ sessionId, messages: [] });

        conversation.messages.push({ role: "user", text: text.trim() });
        conversation.messages = conversation.messages.slice(-100);
        await conversation.save();

        const recentMessages = conversation.messages.slice(-20).map(message => ({
            role: message.role === "assistant" ? "model" : "user",
            parts: [{ text: message.text }]
        }));

        const memories = await Memory.find({ sessionId }).sort({ createdAt: -1 }).limit(20).lean();
        const memoryContext = memories.length
            ? memories.map(memory => `- ${memory.content}`).join("\n")
            : "No saved long-term memories yet.";

        const examples = retrieveDialogueExamples(text);
        const dialogueContext = examples.length
            ? examples.map(example => `Example ${example.id}\nUser: ${example.user}\nAanya: ${example.reply}`).join("\n\n")
            : "No closely matching dialogue example was found. Respond naturally using the core personality.";

        const dynamicInstruction = `${CORE_SYSTEM_INSTRUCTION}

RELEVANT USER MEMORIES FROM MONGODB:
${memoryContext}

RELEVANT ORIGINAL ROMANTIC DIALOGUE EXAMPLES:
${dialogueContext}
`;

        const response = await ai.models.generateContent({
            model: MODEL,
            contents: recentMessages,
            config: {
                systemInstruction: dynamicInstruction,
                responseMimeType: "application/json",
                temperature: 0.85,
                maxOutputTokens: 1500
            }
        });

        if (!response.text) throw new Error("Gemini returned an empty response.");

        let result;
        try {
            result = JSON.parse(response.text);
        } catch {
            return res.status(502).json({ success: false, error: "Gemini returned invalid JSON." });
        }

        const selectedScene = findScene(result.scene?.scene_id);
        if (!selectedScene) {
            return res.status(502).json({ success: false, error: "Gemini returned an invalid scene." });
        }

        result.scene.transition = selectedScene.transition;
        result = applySafetyRules(result);

        if (!validateResponse(result)) {
            console.error("Schema validation errors:", validateResponse.errors);
            return res.status(502).json({
                success: false,
                error: "Gemini response did not match OUTPUT_SCHEMA.json."
            });
        }

        conversation.messages.push({ role: "assistant", text: result.reply });
        conversation.messages = conversation.messages.slice(-100);
        await conversation.save();

        const candidates = normalizeMemoryCandidates(result.memory_candidates);
        for (const memory of candidates) {
            const duplicate = await Memory.findOne({
                sessionId,
                content: memory.content
            });
            if (!duplicate) {
                await Memory.create({ sessionId, ...memory });
            }
        }

        return res.json({ success: true, data: result });
    } catch (error) {
        console.error("Chat API error:", error);
        return res.status(500).json({
            success: false,
            error: "Unable to generate response. Check the server terminal and API configuration."
        });
    }
});

async function startServer() {
    try {
        await mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 10000
        });
        console.log("MongoDB connected:", mongoose.connection.name);
        app.listen(PORT, () => {
            console.log("----------------------------------");
            console.log("       AANYA AI GIRLFRIEND");
            console.log("----------------------------------");
            console.log(`Server: http://localhost:${PORT}`);
            console.log(`Gemini Model: ${MODEL}`);
            console.log("MongoDB: connected");
            console.log(`Original dialogue examples loaded: ${dialogueExamples.length}`);
            console.log("Original context files loaded.");
            console.log("Frontend enabled.");
            console.log("----------------------------------");
        });
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
}

startServer();
