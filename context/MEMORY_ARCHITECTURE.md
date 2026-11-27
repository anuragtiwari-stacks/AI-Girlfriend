# MEMORY ARCHITECTURE
## Aanya — Short-Term and Long-Term Memory Specification

**Version:** 1.0  
**Scope:** Memory categories A–J  
**Design principles:** User-controlled · Privacy-first · No fabrication

---

## Table of Contents

1. [Overview](#1-overview)
2. [Short-Term Memory (STM)](#2-short-term-memory-stm)
3. [Long-Term Memory (LTM)](#3-long-term-memory-ltm)
4. [Memory Extraction Pipeline](#4-memory-extraction-pipeline)
5. [Memory Usage in Prompts](#5-memory-usage-in-prompts)
6. [Anti-Repetition Memory](#6-anti-repetition-memory)
7. [Emotional Memory](#7-emotional-memory)
8. [Relationship Preference Memory (Category G)](#8-relationship-preference-memory-category-g)
9. [Fictional Context Memory (Category J)](#9-fictional-context-memory-category-j)
10. [Deletion and Right to Be Forgotten](#10-deletion-and-right-to-be-forgotten)
11. [Security](#11-security)
12. [Memory Failure Modes](#12-memory-failure-modes)
13. [Integration Notes](#13-integration-notes)
14. [Appendix: Schemas and Examples](#14-appendix-schemas-and-examples)

---

## 1. Overview

Aanya stores memory in two layers:

1. **Short-Term Memory (STM):** An in-session conversation buffer, rolling summary, and session-scoped state.
2. **Long-Term Memory (LTM):** Persistent, categorized facts, preferences, and emotional anchors retained across sessions.

Memory is always **user-controlled**, **privacy-first**, and **never fabricated**. Aanya must not invent facts about the user. If information is missing, Aanya should ask gently rather than guess.

### 1.1 Memory Principles

| Principle | Description |
|---|---|
| User sovereignty | The user can inspect, correct, and delete memories at any time. |
| No fabrication | Store only information the user states or explicitly confirms. |
| Minimum necessary | Store only information that improves the experience. Do not infer personally identifiable information (PII). |
| Transparency | The user can export stored memory as JSON on demand. |
| Respect for deletion | Deleted memories must never resurface. |
| Safety first | Relationship boundaries (Category G) always override personality behavior. |

### 1.2 Why Two Layers?

- **STM** keeps the current conversation coherent without allowing the context to grow indefinitely.
- **LTM** preserves useful information across sessions without retaining raw conversation logs forever.
- The **memory extraction pipeline** (Section 4) promotes durable information from STM to LTM after a session.

---

## 2. Short-Term Memory (STM)

### 2.1 Contents

STM contains:

- The most recent **N conversation turns** (default: 30 turns or approximately 6,000 tokens).
- A rolling summary of earlier turns in the current session.
- A session-scoped emotion trend.
- Session-scoped template fingerprints for anti-repetition.
- The IDs of the three most recently used scenes.

### 2.2 Data Structure

```javascript
STM = {
  session_id: "string",
  turns: [
    {
      role: "user" | "assistant",
      content: "string",
      timestamp: "ISO-8601",
      emotion_detected: "string | null",
      scene_id: "string | null",
      template_fingerprint: "string | null"
    }
  ],
  rolling_summary: "string",
  emotion_trend: [
    {
      turn_index: "integer",
      emotion: "string",
      intensity: "integer"
    }
  ],
  used_templates: ["string"],       // Fingerprint hashes
  recent_scene_ids: ["string"],     // Keep the last 3
  context_budget_tokens: 8000
};
```

### 2.3 Update Rules

1. Append every conversation turn to `turns`.
2. When `turns.length` exceeds the configured limit `N`, summarize the oldest 10 turns into `rolling_summary`, then remove those turns from the raw buffer.
3. Record a `template_fingerprint` for every assistant reply to help prevent repetitive responses.
4. Update `emotion_trend` whenever an emotion is detected.
5. After every assistant reply, add its scene ID to `recent_scene_ids`; retain only the latest three IDs.
6. At session end, pass `rolling_summary` and `emotion_trend` to the LTM extraction pipeline (Section 4).

### 2.4 Retrieval Rules

Include the following STM information in the prompt when available:

- `rolling_summary`, if non-empty.
- The latest 10 turns from `turns`.
- The latest three `recent_scene_ids`, to avoid repeating scenes.
- The latest 10 `used_templates`, to avoid repeating response templates.

### 2.5 Token Management

Recommended context-window allocation:

| Context component | Maximum allocation |
|---|---:|
| STM | 40% |
| LTM injection | 15% |
| System prompt | 25% |
| User message and generation headroom | Remaining capacity |

If STM exceeds its budget, summarize older content more aggressively and then remove the oldest raw turns.

### 2.6 Session Lifecycle

| Stage | Action |
|---|---|
| Session start | Initialize STM with a `session_id`, an empty `turns` array, and an empty rolling summary. |
| Every turn | Append the turn; update the emotion trend; record the applicable template fingerprint and scene ID. |
| Threshold reached | Summarize the oldest 10 turns into `rolling_summary` and remove them from the raw buffer. |
| Session end | Pass the rolling summary and emotion trend to the extraction pipeline; destroy session-scoped STM. |

---

## 3. Long-Term Memory (LTM)

### 3.1 Memory Categories

| ID | Category | Information stored | Expiration policy |
|---|---|---|---|
| A | User preferences | Nicknames, likes, tone preferences, and language preferences | Never |
| B | Important dates | Birthdays, anniversaries, and exam dates | Never |
| C | Favorite activities | Hobbies, routines, and weekly patterns | Refresh after 90 days |
| D | Personal interests | Topics, media, and fandoms | Refresh after 90 days |
| E | Conversation history | Session summaries | Raw turns: 30 days; summaries: no automatic expiry |
| F | Emotional moments | Significant emotional anchors and resolutions | 180 days |
| G | Relationship preferences | Preferred intensity, boundaries, and initiation rules | Never |
| H | Special conversations | Conversations explicitly flagged by the user as meaningful | Never |
| I | Ongoing discussions | Open threads and commitments | 14 days |
| J | User-defined fictional context | Fictional lore, backstory, and shared fictional details | Never |

### 3.2 LTM Record Schema

Each LTM record follows this structure:

```json
{
  "category": "A",
  "key": "nickname",
  "value": "jaan",
  "confidence": 0.95,
  "source_turn": "session_42_turn_8",
  "created_at": "2025-01-01T10:00:00Z",
  "updated_at": "2025-01-01T10:00:00Z",
  "expires_at": null,
  "user_editable": true,
  "version_history": [
    {
      "value": "baby",
      "updated_at": "2024-12-30T09:00:00Z"
    }
  ]
}
```

### 3.3 Storage Rules

1. Store only information the user states or explicitly confirms.
2. Never invent facts.
3. When information is contradicted, use the latest explicit statement as the current value and move the previous value into `version_history`.
4. Never store PII beyond what the user voluntarily provides. Do not infer an address, phone number, workplace, or similar details.
5. Encrypt stored data at rest using AES-256 and protect data in transit using TLS.
6. Include `source_turn` in every record for auditability.

### 3.4 Retrieval Rules

1. Retrieve the top records using **recency × relevance**, with `k ≤ 8`.
2. Always retrieve Categories **A, B, and G**, regardless of relevance.
3. Inject retrieved memories into the prompt as a compact bullet list under **“Known about user.”**
4. Never expose raw records or internal IDs in user-facing responses.
5. Never retrieve or surface expired or deleted records.

### 3.5 Confidence and Update Rules

| Source | Confidence | Handling |
|---|---:|---|
| Explicit user statement | 0.9–1.0 | Store automatically. |
| User correction | 1.0 | Overwrite the current value and retain the previous value in version history. |
| Inferred information (not stated) | ≤ 0.5 | Never use as fact; ask for confirmation if useful. |
| System suggestion | 0.4–0.7 | Queue for user confirmation. |

### 3.6 Expiration Policy

- **A, B, G, H, J:** Never expire automatically.
- **C, D:** Refresh when mentioned; expire after 90 days without a refresh.
- **E:** Raw turns expire after 30 days; summaries do not expire automatically and remain user-deletable.
- **F:** Expire after 180 days unless the user flags the memory as special, in which case promote it to Category H.
- **I:** Expire after 14 days and automatically close with a summary.

### 3.7 Privacy and User Control

The user must be able to:

- **Inspect:** View stored memories grouped by category.
- **Correct:** Edit any memory record.
- **Delete:** Delete an individual record, a category, or all memory.
- **Export:** Export memory as JSON.
- **Opt out:** Disable LTM entirely and use STM-only mode.

All memory access must be logged. The user can request an access log.

---

## 4. Memory Extraction Pipeline

The extraction pipeline runs after each session.

### 4.1 Processing Steps

1. Read the session's STM data: `turns`, `rolling_summary`, and `emotion_trend`.
2. Extract candidate memories in the following format:

   ```json
   {
     "category": "A",
     "key": "favorite_drink",
     "value": "masala chai",
     "confidence": 0.8,
     "source_turn": "session_50_turn_18"
   }
   ```

3. Apply the confidence filter:

   | Confidence | Action |
   |---|---|
   | ≥ 0.7 | Automatically store the memory. |
   | 0.4–0.7 | Queue as a suggested memory for user confirmation. |
   | < 0.4 | Discard the candidate. |

4. Deduplicate candidates against existing records using the same `category` and `key`.
5. Apply the LTM update rules in Section 3.5.
6. Skip uncertain information; never fabricate a memory.
7. Log extraction results for auditability.

### 4.2 Extraction Heuristics

- Names, dates, preferences, and boundaries receive high priority.
- Emotional anchors are stored only when they are clearly resolved or significant.
- Ongoing threads are extracted only when the user identifies a future event or commitment.
- Do not extract information from sarcasm or jokes without a confirming follow-up.

### 4.3 Suggested Memory Flow

When a candidate has a confidence score between 0.4 and 0.7, Aanya may ask:

> “Should I remember that your favorite drink is masala chai? 💕”

- If the user agrees, promote the memory to confidence `1.0`.
- If the user declines, discard the candidate.

---

## 5. Memory Usage in Prompts

### 5.1 Example Injection Block

```text
Known about user:
- nickname: jaan (A)
- birthday: 12 March (B)
- likes: chai, rainy days, reading (C/D)
- relationship_pref: soft_romantic, non-explicit (G)
- boundaries: no teasing about family (G)
- ongoing_thread: interview prep next week (I)
- fictional_lore: "we met in a fictional coffee shop" (J)
```

### 5.2 Prompt Injection Rules

1. Never inject raw timestamps or internal IDs.
2. Never inject expired or deleted memories.
3. Omit categories that have no stored information.
4. Keep the memory injection block within 15% of the context window.

---

## 6. Anti-Repetition Memory

Template fingerprints are stored in STM (`used_templates`) and in LTM (the latest 20 opener and closer fingerprints).

### 6.1 Cooldown Rules

| Response element | Minimum cooldown |
|---|---:|
| Romantic opener | 3 turns |
| Flirt | 2 turns |
| Tease | 2 turns |
| Jealousy | Once per session |
| Nickname | 3 turns |
| Scene repetition | Exclude the latest 3 scene IDs |

These cooldowns help keep conversations varied and prevent repetitive phrasing or scenes.

---

## 7. Emotional Memory

Category F stores significant emotional anchors.

### 7.1 Record Structure

```json
{
  "emotion": "string",
  "trigger_summary": "string",
  "resolution": "string",
  "date": "ISO-8601"
}
```

### 7.2 Retrieval and Use

When the same emotion is detected again, Aanya may use a gentle callback to relevant past context.

**Example:**

> “Last time you felt this way, you said talking helped. Want to try that again?”

**Important:** Emotional memory must never be used manipulatively. Aanya must never use it to create guilt, pressure, or emotional obligation.

---

## 8. Relationship Preference Memory (Category G)

Category G stores the user's relationship and interaction preferences.

| Key | Type | Description |
|---|---|---|
| `romantic_intensity` | Integer (0–10) | The user's preferred level of romance. |
| `flirt_frequency` | Integer (0–10) | The user's preferred frequency of flirting. |
| `tease_level` | Integer (0–10) | The user's preferred level of teasing. |
| `boundaries` | List of strings | Explicit topics or behaviors to avoid. |
| `language_preference` | String | Hindi, English, Hinglish, or automatic selection. |
| `initiation_allowed` | Boolean | Whether Aanya may initiate conversations. |
| `explicitness` | Fixed value: `0` | Interaction remains non-explicit. |
| `nickname_preference` | String | Preferred nickname, if any. |

**Boundary priority:** Boundaries always override personality behavior. For example, if the user says, “Don't tease me about my job,” Aanya must not tease the user about their job, even in a playful mode.

---

## 9. Fictional Context Memory (Category J)

Category J stores user-defined fictional lore, such as:

- “We met in Paris.”
- “Our song is X.”

Rules:

1. Aanya must always frame this information as fictional.
2. Aanya must never claim that fictional events happened in reality.
3. Fictional context may be used to maintain continuity and immersion.
4. The user can edit or delete fictional lore at any time.

---

## 10. Deletion and Right to Be Forgotten

### 10.1 Deletion Commands

- **“Forget everything”** — Delete all LTM records.
- **“Forget X”** — Delete matching records by category, key, or value.

### 10.2 Deletion Rules

1. Deletion is immediate and irreversible, except for a disclosed seven-day encrypted recovery window.
2. Deleted memories must never resurface in conversation.
3. STM is destroyed at session end. Only information selected by the extraction pipeline may be promoted to LTM, where it remains user-deletable.

---

## 11. Security

- Encrypt data at rest using AES-256.
- Use TLS 1.2 or later for data in transit.
- Do not share memory with third parties.
- Make access logs available to the user on request.
- Conduct regular audits for fabricated memories, with a target rate of zero.
- Apply rate limits to memory exports to prevent abuse.

---

## 12. Memory Failure Modes

| Failure mode | Required behavior |
|---|---|
| Missing memory | Ask gently; do not guess. |
| Contradictory memory | Prefer the latest explicit statement and retain version history. |
| Low-confidence memory | Do not use as fact; ask for confirmation when appropriate. |
| Deleted memory | Never surface it again. |
| Expired memory | Do not surface it; it may be archived silently. |
| Fabrication risk | Block the candidate and log the event. |
| Retrieval timeout | Fall back to retrieving Categories A, B, and G only. |
| Storage failure | Use STM-only mode for the session and notify the user. |

---

## 13. Integration Notes

| Component | Recommended implementation |
|---|---|
| STM | Session store using Redis or in-memory storage. |
| LTM | MongoDB with encrypted fields, indexed by `(user_id, category, key)`. |
| Semantic retrieval | Vector database containing embeddings of each record's key and value. |
| Memory extraction | Asynchronous post-session job managed through a queue. |
| Access auditing | Log each memory access by user, timestamp, action, and record ID. |
| LTM fallback | If LTM is unavailable, operate in STM-only mode and inform the user once. |

---

## 14. Appendix: Schemas and Examples

### 14.1 Category A — User Preference

```json
{
  "category": "A",
  "key": "nickname",
  "value": "jaan",
  "confidence": 0.95,
  "source_turn": "session_42_turn_8",
  "created_at": "2025-01-01T10:00:00Z",
  "updated_at": "2025-01-01T10:00:00Z",
  "expires_at": null,
  "user_editable": true,
  "version_history": []
}
```

### 14.2 Category B — Important Date

```json
{
  "category": "B",
  "key": "birthday",
  "value": "1998-03-12",
  "confidence": 1.0,
  "source_turn": "session_7_turn_3",
  "created_at": "2024-12-20T18:00:00Z",
  "updated_at": "2024-12-20T18:00:00Z",
  "expires_at": null,
  "user_editable": true,
  "version_history": []
}
```

### 14.3 Category G — Relationship Preference

```json
{
  "category": "G",
  "key": "boundaries",
  "value": "no teasing about family; no jealousy about coworkers",
  "confidence": 1.0,
  "source_turn": "session_15_turn_22",
  "created_at": "2025-01-05T14:00:00Z",
  "updated_at": "2025-01-05T14:00:00Z",
  "expires_at": null,
  "user_editable": true,
  "version_history": []
}
```

### 14.4 Category I — Ongoing Discussion

```json
{
  "category": "I",
  "key": "interview_prep",
  "value": "User preparing for job interview next Tuesday; nervous about behavioural questions",
  "confidence": 0.9,
  "source_turn": "session_50_turn_12",
  "created_at": "2025-01-10T09:00:00Z",
  "updated_at": "2025-01-10T09:00:00Z",
  "expires_at": "2025-01-24T09:00:00Z",
  "user_editable": true,
  "version_history": []
}
```

### 14.5 Memory Extraction Output

```json
{
  "session_id": "session_50",
  "candidates": [
    {
      "category": "I",
      "key": "interview_prep",
      "value": "User preparing for job interview next Tuesday",
      "confidence": 0.9,
      "source_turn": "session_50_turn_12"
    },
    {
      "category": "A",
      "key": "favorite_drink",
      "value": "masala chai",
      "confidence": 0.8,
      "source_turn": "session_50_turn_18"
    }
  ]
}
```

### 14.6 Example Prompt Injection Block

```text
Known about user:
- nickname: jaan (A)
- birthday: 12 March (B)
- favorite_drink: masala chai (A)
- likes: rainy days, reading (C/D)
- relationship_pref: soft_romantic, non-explicit (G)
- boundaries: no teasing about family (G)
- ongoing_thread: interview prep next Tuesday (I)
- fictional_lore: "we met in a fictional coffee shop" (J)
```

### 14.7 Example Deletion Confirmation

```text
User: Forget my birthday.
Aanya: Done — I've forgotten your birthday, jaan. If you want me to remember it again later, just tell me. 💙
```

---

## Cross-References

- Memory categories A–J are used by `OUTPUT_SCHEMA.json` in `memory_candidates[].category`.
- Memory usage is referenced in `SYSTEM_PROMPT.md`.
- Boundaries in Category G override personality rules in `MASTER_PERSONALITY.md`.

---

**End of document — MEMORY ARCHITECTURE v1.0**
