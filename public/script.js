const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatMessages = document.getElementById("chatMessages");
const typingIndicator = document.getElementById("typingIndicator");
const sendButton = document.getElementById("sendButton");
const clearChat = document.getElementById("clearChat");

const AANYA_AVATAR = "aanya.png";
const USER_AVATAR = "boy.png";

let messages = [];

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

function saveChat()
{
    localStorage.setItem("aanya_chat", JSON.stringify(messages));
}

function loadChat()
{
    const saved = localStorage.getItem("aanya_chat");
    if (!saved) return;

    try
    {
        messages = JSON.parse(saved);
        messages.forEach(message =>
        {
            addMessage(message.text, message.role === "user" ? "user" : "aanya");
        });
    }
    catch (error)
    {
        console.error("Could not load saved chat:", error);
        messages = [];
        localStorage.removeItem("aanya_chat");
    }
}

async function sendMessage(text)
{
    text = text.trim();
    if (!text || sendButton.disabled) return;

    addMessage(text, "user");
    messages.push({ role: "user", text });
    saveChat();

    userInput.value = "";
    sendButton.disabled = true;
    typingIndicator.classList.remove("hidden");

    try
    {
        const response = await fetch("/api/chat",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: messages.slice(-20) })
        });

        const result = await response.json();
        if (!response.ok || !result.success)
        {
            throw new Error(result.error || "Something went wrong.");
        }

        const reply = result.data.reply;
        addMessage(reply, "aanya");
        messages.push({ role: "model", text: reply });
        saveChat();
    }
    catch (error)
    {
        console.error(error);
        addMessage("Oops! Thodi technical problem aa gayi. Please try again. ❤️", "aanya");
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
    button.addEventListener("click", () => sendMessage(button.textContent));
});

clearChat.addEventListener("click", () =>
{
    if (confirm("Are you sure you want to clear your conversation?"))
    {
        messages = [];
        localStorage.removeItem("aanya_chat");
        chatMessages.innerHTML = "";
    }
});

loadChat();
