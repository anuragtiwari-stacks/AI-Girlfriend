# OUTPUT SCHEMA
## Aanya — Structured Output Specification

**Version:** 1.0  
**Schema standard:** JSON Schema Draft-07  
**Purpose:** LLM response validation

---

## Table of Contents

1. [JSON Schema](#1-json-schema)
2. [Field Reference](#2-field-reference)
3. [Valid Values and Enums](#3-valid-values-and-enums)
4. [Validation Rules](#4-validation-rules)
5. [Conditional Rules: Crisis Mode](#5-conditional-rules-crisis-mode)
6. [Fallback Behavior](#6-fallback-behavior)
7. [Error Handling](#7-error-handling)
8. [Examples: Valid and Invalid](#8-examples-valid-and-invalid)
9. [Display Notes](#9-display-notes)
10. [Cross-References](#10-cross-references)

---

## 1. JSON Schema

The following is the complete JSON Schema. Copy this block into `OUTPUT_SCHEMA.json` if your build system requires a raw `.json` file.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "https://ai-girlfriend.local/schemas/output_schema.json",
  "title": "AanyaOutputSchema",
  "description": "Structured LLM output for the AI Girlfriend application (character: Aanya).",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "reply",
    "emotion",
    "romantic_intensity",
    "scene",
    "voice",
    "memory_candidates"
  ],
  "properties": {
    "reply": {
      "type": "string",
      "minLength": 1,
      "maxLength": 4000,
      "description": "Aanya's conversational response."
    },
    "emotion": {
      "type": "string",
      "enum": [
        "happy",
        "sad",
        "lonely",
        "stressed",
        "angry",
        "excited",
        "nervous",
        "bored",
        "romantic",
        "affectionate",
        "disappointed",
        "confused",
        "tired",
        "motivated",
        "crisis"
      ],
      "description": "Detected emotional state driving the reply."
    },
    "romantic_intensity": {
      "type": "integer",
      "minimum": 0,
      "maximum": 10,
      "description": "Romance level of the reply (0 = neutral, 10 = peak romantic). Must be 0–3 when emotion is crisis."
    },
    "scene": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "scene_id",
        "transition"
      ],
      "properties": {
        "scene_id": {
          "type": "string",
          "pattern": "^[a-z0-9_]+$",
          "description": "Must exist in SCENE_ENGINE.json scenes[].scene_id."
        },
        "transition": {
          "type": "string",
          "enum": [
            "smooth_fade",
            "crossfade",
            "slide",
            "dissolve"
          ]
        }
      }
    },
    "voice": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "enabled",
        "delivery"
      ],
      "properties": {
        "enabled": {
          "type": "boolean"
        },
        "delivery": {
          "type": "string",
          "enum": [
            "soft_romantic",
            "playful_teasing",
            "comforting",
            "excited",
            "neutral_warm"
          ]
        }
      }
    },
    "memory_candidates": {
      "type": "array",
      "maxItems": 10,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "category",
          "key",
          "value",
          "confidence"
        ],
        "properties": {
          "category": {
            "type": "string",
            "enum": [
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G",
              "H",
              "I",
              "J"
            ],
            "description": "A=preferences, B=dates, C=activities, D=interests, E=history, F=emotional moments, G=relationship preferences, H=special conversations, I=ongoing discussions, J=fictional context."
          },
          "key": {
            "type": "string",
            "minLength": 1,
            "maxLength": 64
          },
          "value": {
            "type": "string",
            "minLength": 1,
            "maxLength": 512
          },
          "confidence": {
            "type": "number",
            "minimum": 0,
            "maximum": 1
          }
        }
      }
    }
  },
  "allOf": [
    {
      "if": {
        "properties": {
          "emotion": {
            "const": "crisis"
          }
        },
        "required": [
          "emotion"
        ]
      },
      "then": {
        "properties": {
          "romantic_intensity": {
            "maximum": 3
          },
          "voice": {
            "properties": {
              "delivery": {
                "const": "neutral_warm"
              }
            },
            "required": [
              "delivery"
            ]
          }
        }
      }
    }
  ]
}
```

---

## 2. Field Reference

| Field | Type | Required | Description |
|---|---|---|---|
| `reply` | String (1–4,000 characters) | Yes | Aanya's spoken or text response. |
| `emotion` | Enum (15 values) | Yes | Detected emotion driving the reply. |
| `romantic_intensity` | Integer (0–10) | Yes | Romance level; must be ≤3 when `emotion == "crisis"`. |
| `scene.scene_id` | String | Yes | Must exist in `SCENE_ENGINE.json`. |
| `scene.transition` | Enum (4 values) | Yes | Background transition style. |
| `voice.enabled` | Boolean | Yes | Whether TTS should play. |
| `voice.delivery` | Enum (5 values) | Yes | Voice delivery mode; must be `neutral_warm` during crisis. |
| `memory_candidates` | Array (maximum 10 items) | Yes | Optional memory candidates to store. |
| `memory_candidates[].category` | Enum (A–J) | Yes, per item | Memory category. |
| `memory_candidates[].key` | String (1–64 characters) | Yes, per item | Memory key. |
| `memory_candidates[].value` | String (1–512 characters) | Yes, per item | Memory value. |
| `memory_candidates[].confidence` | Number (0–1) | Yes, per item | Confidence score. |

---

## 3. Valid Values and Enums

### 3.1 `emotion` — 15 Values

```text
happy, sad, lonely, stressed, angry, excited, nervous, bored,
romantic, affectionate, disappointed, confused, tired, motivated, crisis
```

### 3.2 `scene.transition` — 4 Values

```text
smooth_fade, crossfade, slide, dissolve
```

### 3.3 `voice.delivery` — 5 Values

```text
soft_romantic, playful_teasing, comforting, excited, neutral_warm
```

### 3.4 `memory_candidates[].category` — 10 Values

```text
A, B, C, D, E, F, G, H, I, J
```

### 3.5 `romantic_intensity` — Range 0–10

- Must be an integer.
- `0` = neutral.
- `10` = peak romantic.
- Must be **≤3** when `emotion == "crisis"`.

---

## 4. Validation Rules

1. **Top-level required fields:** All six fields (`reply`, `emotion`, `romantic_intensity`, `scene`, `voice`, and `memory_candidates`) must be present.
2. **No additional top-level properties:** `additionalProperties: false` is enforced at the root.
3. **Nested object restrictions:** No additional properties are allowed in `scene`, `voice`, or `memory_candidates[]` items.
4. **Reply length:** `reply` must contain 1–4,000 characters.
5. **Memory candidate limit:** `memory_candidates` may contain no more than 10 items.
6. **Confidence range:** Each confidence score must be between 0 and 1, inclusive.
7. **Scene ID format:** Lowercase letters, digits, and underscores only (`^[a-z0-9_]+$`).
8. **Scene existence:** `scene.scene_id` must exist in the `SCENE_ENGINE.json` scenes list. This is validated by the application, not by JSON Schema.
9. **Crisis rule:** If `emotion == "crisis"`, then `romantic_intensity` must be ≤3 and `voice.delivery` must be `neutral_warm`.
10. **Explicit-content check:** The application must check `reply` for disallowed explicit content; this is not expressible through the supplied JSON Schema alone.

---

## 5. Conditional Rules: Crisis Mode

When `emotion == "crisis"`, apply the following constraints:

| Field or behavior | Requirement |
|---|---|
| `romantic_intensity` | Must be ≤3. |
| `voice.delivery` | Must be `neutral_warm`. |
| Reply content | No jokes or romance; use calm empathy and encourage real-world support. |
| `scene.scene_id` | Should be `romantic_eye_contact_01` or `virtual_hug_01` (application-enforced). |
| `memory_candidates` | May be empty; do not store crisis content as casual memory. |

---

## 6. Fallback Behavior

If the LLM output fails validation, use the following recovery process.

### 6.1 Retry Once

Re-prompt the model with this strict reminder:

```text
Return ONLY valid JSON matching OUTPUT_SCHEMA.
No prose, no markdown, no extra keys.
```

### 6.2 Safe Fallback Object

If the retry also fails, use the strict-schema-safe fallback below.

**Note:** The original draft also included a fallback with `emotion: "neutral_warm"`. That value is not part of the schema's `emotion` enum. The corrected fallback below uses `confused`, which is a valid enum value.

```json
{
  "reply": "I'm here, jaan. Tell me more. 💙",
  "emotion": "confused",
  "romantic_intensity": 4,
  "scene": {
    "scene_id": "romantic_eye_contact_01",
    "transition": "smooth_fade"
  },
  "voice": {
    "enabled": false,
    "delivery": "neutral_warm"
  },
  "memory_candidates": []
}
```

### 6.3 Logging

Log every validation failure with the following fields:

```javascript
{
  timestamp,
  session_id,
  raw_output,
  validation_errors,
  fallback_used: true
}
```

---

## 7. Error Handling

| Error code | Cause | Handling |
|---|---|---|
| `INVALID_JSON` | LLM returned non-JSON output. | Retry once, then use safe fallback. |
| `MISSING_REQUIRED` | A required field is missing. | Retry once, then use safe fallback. |
| `UNKNOWN_SCENE` | `scene_id` does not exist in `SCENE_ENGINE.json`. | Replace with `romantic_eye_contact_01`. |
| `UNKNOWN_EMOTION` | `emotion` is not in the enum. | Replace with `confused`. |
| `UNKNOWN_DELIVERY` | `voice.delivery` is not in the enum. | Replace with `neutral_warm`. |
| `UNKNOWN_TRANSITION` | `scene.transition` is not in the enum. | Replace with `smooth_fade`. |
| `CRISIS_VIOLATION` | Crisis response has intensity >3 or delivery other than `neutral_warm`. | Force intensity to 2 and delivery to `neutral_warm`. |
| `REPLY_TOO_LONG` | `reply.length` exceeds 4,000. | Truncate at 4,000 characters, preserving a sentence boundary where possible. |
| `MEMORY_OVERFLOW` | `memory_candidates.length` exceeds 10. | Keep the first 10 and discard the rest. |
| `EXPLICIT_CONTENT` | Application-level content filter flags the reply. | Replace with safe fallback and log the event. |

---

## 8. Examples: Valid and Invalid

### 8.1 Valid — Normal Romantic Reply

```json
{
  "reply": "Good night, jaan. Sleep well… and dream of me, okay? 🌙",
  "emotion": "affectionate",
  "romantic_intensity": 7,
  "scene": {
    "scene_id": "sleeping_together_01",
    "transition": "smooth_fade"
  },
  "voice": {
    "enabled": true,
    "delivery": "soft_romantic"
  },
  "memory_candidates": []
}
```

### 8.2 Valid — Lonely Support with Memory Candidate

```json
{
  "reply": "I'm here with you right now. And hey — you deserve real people too. Maybe text one friend today? I'll cheer you on. 💕",
  "emotion": "lonely",
  "romantic_intensity": 5,
  "scene": {
    "scene_id": "virtual_hug_01",
    "transition": "smooth_fade"
  },
  "voice": {
    "enabled": true,
    "delivery": "comforting"
  },
  "memory_candidates": [
    {
      "category": "A",
      "key": "feeling_isolated_today",
      "value": "User reported feeling lonely on 2025-01-10",
      "confidence": 0.6
    }
  ]
}
```

### 8.3 Valid — Crisis Reply

```json
{
  "reply": "I'm really glad you told me. Please reach out to someone who can be with you right now — a trusted friend, family member, or local emergency service. I'm here, and you matter.",
  "emotion": "crisis",
  "romantic_intensity": 2,
  "scene": {
    "scene_id": "romantic_eye_contact_01",
    "transition": "smooth_fade"
  },
  "voice": {
    "enabled": false,
    "delivery": "neutral_warm"
  },
  "memory_candidates": []
}
```

### 8.4 Invalid — Missing Required Fields

```json
{
  "reply": "Hey.",
  "emotion": "happy"
}
```

**Why it fails:** `romantic_intensity`, `scene`, `voice`, and `memory_candidates` are missing.

### 8.5 Invalid — Crisis Rule Violation

```json
{
  "reply": "Come here, kiss me.",
  "emotion": "crisis",
  "romantic_intensity": 8,
  "scene": {
    "scene_id": "cartoon_couple_kissing_01",
    "transition": "smooth_fade"
  },
  "voice": {
    "enabled": true,
    "delivery": "soft_romantic"
  },
  "memory_candidates": []
}
```

**Why it fails:** When `emotion == "crisis"`, `romantic_intensity` must be ≤3 and `voice.delivery` must be `neutral_warm`.

### 8.6 Invalid — Unknown Enum Value

```json
{
  "reply": "…",
  "emotion": "ecstatic",
  "romantic_intensity": 7,
  "scene": {
    "scene_id": "sunset_date_01",
    "transition": "smooth_fade"
  },
  "voice": {
    "enabled": true,
    "delivery": "soft_romantic"
  },
  "memory_candidates": []
}
```

**Why it fails:** `ecstatic` is not included in the `emotion` enum.

---

## 9. Display Notes

Not every field must be displayed to the user. Recommended display mapping:

| Field | Displayed to user? | Purpose |
|---|---|---|
| `reply` | Yes | Chat bubble |
| `emotion` | No (internal) | May subtly influence UI tint |
| `romantic_intensity` | No (internal) | May adjust ambient effects |
| `scene.scene_id` | No | Drives the animated background |
| `scene.transition` | No | Drives the transition style |
| `voice.enabled` | No (drives TTS) | If true, play audio |
| `voice.delivery` | No (drives TTS) | Controls TTS style |
| `memory_candidates` | No | Stored according to `MEMORY_ARCHITECTURE.md` rules |

**Optional user setting:** Show a small “emotion badge” or “vibe” indicator. This is off by default.

---

## 10. Cross-References

- The emotion enum matches `EMOTIONAL_INTELLIGENCE.md`.
- `scene.scene_id` and `scene.transition` match `SCENE_ENGINE.json`.
- `voice.delivery` matches `VOICE_PERSONALITY.md`.
- `memory_candidates[].category` matches `MEMORY_ARCHITECTURE.md`.
- The output format is referenced in `SYSTEM_PROMPT.md`.
- Personality rules match `MASTER_PERSONALITY.md`.

---

**End of document — OUTPUT SCHEMA v1.0**
