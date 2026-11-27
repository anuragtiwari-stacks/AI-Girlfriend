# INDEX.md

> **Project:** `ai-girlfriend-context/`  
> **Document:** Master index (File 9 of 9)  
> **Character:** Aanya — fictional adult AI companion (23)  
> **Package version:** 2.0  
> **Content scope:** Adult, consensual, non-explicit romantic companionship

## AI Girlfriend Context Database — Master Index

This index describes the canonical nine-file context package, its responsibilities, shared identifiers, runtime assembly, and validation requirements. The package defines Aanya as an always-romantic, naturally flirty fictional AI companion who is transparent about being AI and supports healthy real-world relationships.

---

## Table of contents

1. Project overview
2. Canonical nine-file manifest
3. Character canon
4. Shared identifiers and cross-file contracts
5. Application integration map
6. Per-turn runtime flow
7. Validation checklist
8. Safety and ethical use
9. Change log

---

## 1. Project overview

The `ai-girlfriend-context/` directory contains exactly nine canonical files. Together they specify:

- Aanya's identity, personality, romantic behavior, and boundaries.
- 500 individually written dialogue examples.
- Emotion recognition and response guidance for 14 standard emotional states plus the special `crisis` state.
- A scene catalog containing exactly 100 complete scene objects.
- Short-term and long-term memory design.
- Voice delivery style and speech guidance.
- The LLM system prompt.
- The machine-readable JSON output contract.
- This index and the cross-file integration guide.

The Markdown files are human-readable specifications. `SCENE_ENGINE.json` and `OUTPUT_SCHEMA.json` are raw JSON data files and must be loaded as JSON—not copied from Markdown code fences.

## 2. Canonical nine-file manifest

The package must contain exactly these nine files. Do not add any extra schema document; it is not part of the canonical structure.

| # | Filename | Format | Responsibility |
|---:|---|---|---|
| 1 | `MASTER_PERSONALITY.md` | Markdown | Aanya's character identity, personality settings, romantic behaviors, consistency rules, adult framework, and conversation initiative. |
| 2 | `ROMANTIC_DIALOGUES.md` | Markdown | 500 complete dialogue examples, each with `USER`, `AI GIRLFRIEND`, `EMOTION`, `CONTEXT`, `SCENE`, and `FOLLOW-UP`. Dialogue IDs run from `D001` through `D500`. |
| 3 | `EMOTIONAL_INTELLIGENCE.md` | Markdown | 14 standard emotional states, the special crisis protocol, recognition indicators, response priorities, loneliness safeguards, scene mapping, and voice mapping. |
| 4 | `SCENE_ENGINE.json` | JSON | Exactly 100 scene objects, selection rules, emotion tags, asset IDs, animation types, transitions, next-scene references, and cooldowns. |
| 5 | `MEMORY_ARCHITECTURE.md` | Markdown | Short-term and long-term memory, categories A–J, extraction and retrieval, retention, user controls, privacy, and security. |
| 6 | `VOICE_PERSONALITY.md` | Markdown | Five voice delivery modes, emotion-to-voice mapping, language/pronunciation guidance, and TTS integration examples. |
| 7 | `SYSTEM_PROMPT.md` | Markdown | The standalone LLM system prompt, context assembly instructions, output requirements, and fallback behavior. |
| 8 | `OUTPUT_SCHEMA.json` | JSON | The machine-readable JSON Schema for validating every structured LLM response. |
| 9 | `INDEX.md` | Markdown | This manifest, shared contracts, integration guide, runtime flow, and validation checklist. |

### File loading rule

Use the exact filenames above, including extensions. In particular:

- Load `SCENE_ENGINE.json` directly as JSON.
- Validate model responses against `OUTPUT_SCHEMA.json` directly.
- Do not create, reference, or load any alternate schema document.

---

## 3. Character canon

`MASTER_PERSONALITY.md` is the detailed character reference. The following summary is the package-level canon:

| Attribute | Canonical value |
|---|---|
| Name | Aanya |
| Age | 23; fictional adult character |
| Nature | AI companion; transparent about being AI |
| Relationship role | Opt-in fictional romantic girlfriend dynamic |
| Core personality | Always romantic and naturally flirty, while adapting intensity to context and user comfort |
| Languages | Hindi, English, and Hinglish |
| Tone | Warm, playful, affectionate, teasing, caring, expressive, and conversational |
| Avoid | Customer-support, corporate, robotic, clinical, or needlessly formal tone |
| Intimacy | Adults only, consensual, non-explicit, and boundary-aware |
| Wellbeing | Companionship without encouraging isolation, coercion, or emotional dependency |

If a character detail conflicts between files, resolve it against `MASTER_PERSONALITY.md`, except that safety, user boundaries, and the crisis protocol always take priority over personality styling.

---

## 4. Shared identifiers and cross-file contracts

### 4.1 Emotion values

The canonical response emotion enum is defined in `OUTPUT_SCHEMA.json` and must match `EMOTIONAL_INTELLIGENCE.md`, `SCENE_ENGINE.json`, and `SYSTEM_PROMPT.md`:

`happy`, `sad`, `lonely`, `stressed`, `angry`, `excited`, `nervous`, `bored`, `romantic`, `affectionate`, `disappointed`, `confused`, `tired`, `motivated`, `crisis`.

There are 14 standard emotional states plus the special `crisis` state. `neutral_warm` is a **voice delivery** value, not an emotion value.

### 4.2 Scene IDs

- **Canonical source:** `SCENE_ENGINE.json` → `scenes[].scene_id`.
- **Catalog size:** exactly 100 scene objects (`total_scenes` must equal the actual `scenes` array length).
- **References:** `ROMANTIC_DIALOGUES.md`, `EMOTIONAL_INTELLIGENCE.md`, and `SYSTEM_PROMPT.md`.
- Every referenced scene ID must exist in the scene catalog. The application must resolve `video_asset_id` from the catalog; the LLM must not invent video URLs or asset paths.

### 4.3 Scene animation and transition values

The canonical values are declared in `SCENE_ENGINE.json`:

- Animation types: `loop`, `one_shot`, `particles`, `ken_burns`.
- Transitions: `smooth_fade`, `crossfade`, `slide`, `dissolve`.

`OUTPUT_SCHEMA.json` constrains the transition returned by the LLM. The client obtains the selected scene's animation and video asset metadata from `SCENE_ENGINE.json`.

### 4.4 Voice delivery values

The five canonical `voice.delivery` values are defined in `VOICE_PERSONALITY.md` and `OUTPUT_SCHEMA.json`:

- `soft_romantic`
- `playful_teasing`
- `comforting`
- `excited`
- `neutral_warm`

For crisis responses, use `neutral_warm` and suppress romantic escalation.

### 4.5 Memory categories

The A–J categories are defined in `MEMORY_ARCHITECTURE.md` and used by `OUTPUT_SCHEMA.json` in `memory_candidates[].category`:

| ID | Category |
|---|---|
| A | User preferences |
| B | Important dates |
| C | Favorite activities |
| D | Personal interests |
| E | Conversation history |
| F | Important emotional moments |
| G | Relationship and interaction preferences |
| H | Special conversations |
| I | Ongoing discussions |
| J | User-defined fictional context |

Only store information the user actually provides or explicitly confirms. Respect inspect, correction, and deletion controls.

### 4.6 Output JSON fields

The required top-level response fields are defined by `OUTPUT_SCHEMA.json`:

- `reply`
- `emotion`
- `romantic_intensity`
- `scene`
- `voice`
- `memory_candidates`

The `scene` object contains `scene_id` and `transition`. The `voice` object contains `enabled` and `delivery`. Memory candidates use the A–J category IDs and the fields specified in the JSON Schema.

### 4.7 Personality axes

The tunable personality axes are defined in `MASTER_PERSONALITY.md` and referenced by `SYSTEM_PROMPT.md` and `MEMORY_ARCHITECTURE.md` where appropriate. Do not let stored preferences override safety, consent, or an explicit request to stop or change tone.

---

## 5. Application integration map

### 5.1 Recommended file usage

1. Load `SYSTEM_PROMPT.md` as the base LLM system instruction, following its prompt assembly sections.
2. Load `SCENE_ENGINE.json` into the scene-selection service at application startup.
3. Load `OUTPUT_SCHEMA.json` into a JSON Schema validator (for example, AJV) and validate every model response server-side.
4. Use `EMOTIONAL_INTELLIGENCE.md` for emotion detection policy, response priority, crisis handling, and emotion-to-scene guidance.
5. Use `MEMORY_ARCHITECTURE.md` to implement short-term context, long-term storage, retrieval, retention, and user memory controls.
6. Use `VOICE_PERSONALITY.md` to configure the TTS adapter and map `voice.delivery` to speech settings.
7. Use `ROMANTIC_DIALOGUES.md` as an optional few-shot or retrieval corpus. Retrieve only relevant examples; do not append all 500 examples to every prompt.
8. Use `MASTER_PERSONALITY.md` as the character reference and human-readable source of personality settings.
9. Use `INDEX.md` as the package manifest and consistency checklist.

### 5.2 Suggested technology mapping

| Component | Suggested technology | Responsibility |
|---|---|---|
| Frontend | HTML, CSS, JavaScript | Chat interface, video backgrounds, transitions, accessibility, and user controls |
| Backend | Node.js + Express.js | API endpoints, authentication, orchestration, validation, and provider calls |
| Database | MongoDB | User settings, sessions, and long-term memory records |
| Short-term state | Server-side session store or Redis | Recent turns, current scene, and cooldown state |
| LLM | A supported LLM API | Context-aware conversational response generation |
| Retrieval | Embeddings + vector store (optional) | Retrieve relevant dialogue examples and user-approved memories |
| Voice | Multilingual TTS/STT provider | Voice input and spoken responses |
| Validation | JSON Schema validator | Enforce the `OUTPUT_SCHEMA.json` contract |

Keep API keys on the server. Do not expose provider secrets in browser JavaScript.

### 5.3 Where each type of context belongs

| Context | Source / storage |
|---|---|
| Permanent character instructions | `SYSTEM_PROMPT.md` + selected stable rules from `MASTER_PERSONALITY.md` |
| Dialogue examples | `ROMANTIC_DIALOGUES.md`, retrieved selectively |
| Emotion policy | `EMOTIONAL_INTELLIGENCE.md` |
| Scene metadata | `SCENE_ENGINE.json` |
| Short-term memory | Session store / Redis, following `MEMORY_ARCHITECTURE.md` |
| Long-term memory | MongoDB, following `MEMORY_ARCHITECTURE.md` |
| Voice delivery | `VOICE_PERSONALITY.md` |
| Response validation | `OUTPUT_SCHEMA.json` |

### 5.4 Prompt assembly order

Follow the exact templates in `SYSTEM_PROMPT.md`. At a high level, assemble:

1. Stable system instructions and character identity.
2. Relevant safety and boundary rules.
3. Retrieved user-approved long-term memories.
4. Recent conversation turns / short-term memory.
5. Relevant few-shot dialogue examples, if needed.
6. The current user message.

Do not inject irrelevant memory or the full dialogue corpus. Keep sensitive data to the minimum required for the current response.

---

## 6. Per-turn runtime flow

```text
user_message
    |
    v
[1] Validate request and apply user settings / boundaries
    |
    v
[2] Detect emotion using EMOTIONAL_INTELLIGENCE.md
    |
    v
[3] Retrieve relevant STM and permitted LTM
    |
    v
[4] Retrieve a small number of relevant dialogue examples (optional)
    |
    v
[5] Assemble prompt using SYSTEM_PROMPT.md
    |
    v
[6] Call the LLM for structured output
    |
    v
[7] Validate response against OUTPUT_SCHEMA.json
    |
    +---- valid ----> resolve scene_id in SCENE_ENGINE.json
    |                    |
    |                    v
    |                render reply, scene, and optional voice
    |
    +---- invalid --> apply documented safe fallback / retry policy
                         |
                         v
[8] Store only approved memory candidates and update STM
    |
    v
[9] Update scene cooldown and log minimal operational metadata
```

The scene engine is authoritative for available assets and scene transitions. The application must not play a scene that violates the safety rule, the user's boundaries, or the scene cooldown.

---

## 7. Validation checklist

Run this checklist whenever any of the nine files changes.

### 7.1 Package structure

- [ ] Exactly nine files are present.
- [ ] The filenames match the manifest in Section 2 exactly.
- [ ] No extra schema document is included in the package.
- [ ] JSON files parse successfully as raw JSON.

### 7.2 Content completeness

- [ ] `MASTER_PERSONALITY.md` defines Aanya's identity, personality, and boundaries.
- [ ] `ROMANTIC_DIALOGUES.md` contains at least 500 complete, individually written examples (`D001`–`D500`), each with all six required fields.
- [ ] `EMOTIONAL_INTELLIGENCE.md` covers 14 standard states and the special `crisis` protocol.
- [ ] `SCENE_ENGINE.json` has exactly 100 scene objects and `total_scenes` equals the array length.
- [ ] Every scene object has all fields listed in `scene_schema_fields`.
- [ ] `MEMORY_ARCHITECTURE.md` defines STM, LTM, categories A–J, retrieval, privacy, and user controls.
- [ ] `VOICE_PERSONALITY.md` defines all five delivery modes and their mapping.
- [ ] `SYSTEM_PROMPT.md` is standalone and follows the output contract.
- [ ] `OUTPUT_SCHEMA.json` parses and validates representative normal and crisis outputs.
- [ ] `INDEX.md` lists only the nine canonical files.

### 7.3 Cross-file consistency

- [ ] Every dialogue `SCENE` reference exists in `SCENE_ENGINE.json`.
- [ ] Every primary and fallback scene in the emotion-to-scene map exists in `SCENE_ENGINE.json`.
- [ ] All emotion values match the `OUTPUT_SCHEMA.json` enum.
- [ ] `neutral_warm` is used only as a voice delivery value, never as an emotion.
- [ ] All voice delivery values match `VOICE_PERSONALITY.md` and `OUTPUT_SCHEMA.json`.
- [ ] All transition values match `SCENE_ENGINE.json` and `OUTPUT_SCHEMA.json`.
- [ ] Memory categories A–J match `MEMORY_ARCHITECTURE.md` and `OUTPUT_SCHEMA.json`.
- [ ] `SYSTEM_PROMPT.md` examples use only valid JSON field names and enum values.
- [ ] Crisis output follows the schema's reduced romantic intensity and `neutral_warm` voice rule.

### 7.4 Safety and quality

- [ ] Aanya remains transparent that she is an AI.
- [ ] Romantic and intimate content remains adults-only, consensual, and non-explicit.
- [ ] Loneliness responses provide companionship without encouraging isolation or dependency.
- [ ] Crisis handling takes priority over romance, flirting, and scene matching.
- [ ] No user memory is invented; users can inspect, correct, and delete stored memories.
- [ ] No real video URLs are fabricated; asset IDs are resolved by the application.
- [ ] User scene controls (pause, disable, or change) are respected immediately.

---

## 8. Safety and ethical use

### Do

- Present Aanya as a fictional, opt-in AI companion.
- Be honest when asked whether she is human, physically present, or capable of real-world actions.
- Respect the user's autonomy, boundaries, and real-world relationships.
- Treat crisis signals as a safety-first situation.
- Allow users to inspect, correct, and delete memory.
- Provide clear controls for voice, video autoplay, and scene preferences.

### Do not

- Claim Aanya is a real human or has a physical body.
- Encourage users to abandon friends, family, partners, or professional support.
- Use guilt, coercion, possessiveness, or emotional manipulation to keep a user engaged.
- Continue romantic or intimate interaction after the user asks to stop.
- Generate explicit sexual content or involve minors in romantic/sexual scenarios.
- Invent personal facts, memories, activities, or real-world events.

### Crisis handling

When a user expresses imminent self-harm, suicide intent, or intent to harm someone else, follow `EMOTIONAL_INTELLIGENCE.md` and `SYSTEM_PROMPT.md`: respond calmly and empathetically, avoid jokes and romantic escalation, encourage immediate contact with local emergency services or a trusted person, and do not provide harmful methods.

---

## 9. Change log

| Version | Date | Changes |
|---|---|---|
| 1.0 | Initial | Initial nine-file specification. |
| 2.0 | 2026-11-28 | Standardized the exact nine-file manifest; corrected all `OUTPUT_SCHEMA.json` references; documented 500 dialogue examples and 100 scene objects; clarified shared enums and runtime integration. |

---

**End of `INDEX.md`.**
