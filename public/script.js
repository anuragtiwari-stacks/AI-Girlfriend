
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatMessages = document.getElementById("chatMessages");
const typingIndicator = document.getElementById("typingIndicator");
const sendButton = document.getElementById("sendButton");
const clearChatButton = document.getElementById("clearChat");

const AANYA_AVATAR = "aanya.png";
const USER_AVATAR = "boy.png";

const SESSION_STORAGE_KEY = "aanya_session_id";

let messages = [];
let sessionId = getOrCreateSessionId();

function getOrCreateSessionId()
{
    let id = localStorage.getItem(SESSION_STORAGE_KEY);

    if (!id)
    {
        id = globalThis.crypto?.randomUUID
            ? crypto.randomUUID()
            : `aanya_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;

        localStorage.setItem(SESSION_STORAGE_KEY, id);
    }

    return id;
}

function addMessage(text, sender)
{
    const message = document.createElement("div");
    message.className = `message ${sender}-message`;

    const avatar = document.createElement("img");
    avatar.className = "message-avatar";
    avatar.src = sender === "aanya" ? AANYA_AVATAR : USER_AVATAR;
    avatar.alt = sender === "aanya" ? "Aanya" : "You";

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = text;

    message.append(avatar, content);
    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function loadHistory()
{
    console.log("[AANYA] Loading history...");

    try
    {
        const response = await fetch(
            `/api/history?sessionId=${encodeURIComponent(sessionId)}`
        );

        const result = await response.json();

        if (!response.ok || !result.success)
        {
            throw new Error(result.error || "History loading failed.");
        }

        if (Array.isArray(result.messages) && result.messages.length > 0)
        {
            messages = result.messages;
            chatMessages.innerHTML = "";

            messages.forEach(message =>
            {
                addMessage(
                    message.text,
                    message.role === "user" ? "user" : "aanya"
                );
            });
        }

        console.log("[AANYA] History loaded.");
    }
    catch (error)
    {
        console.error("[AANYA HISTORY ERROR]", error);
    }
}

async function sendMessage(text)
{
    text = text.trim();

    if (!text || sendButton.disabled)
    {
        return;
    }

    addMessage(text, "user");

    messages.push({
        role: "user",
        text
    });

    userInput.value = "";
    sendButton.disabled = true;
    typingIndicator.classList.remove("hidden");

    console.log("[AANYA] Sending request...");
    console.log("[AANYA] Session ID:", sessionId);

    try
    {
        const response = await fetch("/api/chat",
        {
            method: "POST",
            headers:
            {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                sessionId: sessionId,
                text: text
            })
        });

        const result = await response.json();

        console.log("[AANYA] Status:", response.status);
        console.log("[AANYA] Response:", result);

        if (!response.ok || !result.success)
        {
            throw new Error(
                result.error || `Request failed: ${response.status}`
            );
        }

        const reply = result.data?.reply;

        if (typeof reply !== "string" || !reply.trim())
        {
            throw new Error("Invalid reply received from backend.");
        }

        addMessage(reply, "aanya");

        messages.push({
            role: "model",
            text: reply
        });

        console.log("[AANYA] Reply received successfully!");
    }
    catch (error)
    {
        console.error("[AANYA CHAT ERROR]", error);

        addMessage(
            `Oops! ${error.message} Please try again. ❤️`,
            "aanya"
        );
    }
    finally
    {
        typingIndicator.classList.add("hidden");
        sendButton.disabled = false;
        userInput.focus();
    }
}

chatForm.addEventListener("submit", event =>
{
    event.preventDefault();
    sendMessage(userInput.value);
});

document.querySelectorAll(".suggestion").forEach(button =>
{
    button.addEventListener("click", () =>
    {
        sendMessage(button.textContent);
    });
});

clearChatButton.addEventListener("click", async () =>
{
    if (!confirm("Are you sure you want to clear your conversation?"))
    {
        return;
    }

    try
    {
        const response = await fetch("/api/history",
        {
            method: "DELETE",
            headers:
            {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                sessionId: sessionId
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success)
        {
            throw new Error(result.error || "Could not clear chat.");
        }

        messages = [];
        chatMessages.innerHTML = "";

        console.log("[AANYA] Chat history cleared.");
    }
    catch (error)
    {
        console.error("[AANYA CLEAR ERROR]", error);
        alert(error.message);
    }
});

loadHistory();
