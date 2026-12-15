import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API Client safely (lazy initialization check in endpoints)
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not defined in the environment variables. Using resilient local persona engine.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Dedicated v1beta client for Gemini 3.8 TTS (SDK 3.x defaults to v1 which rejects speechMetadata/speechConfig)
const geminiStartupApiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
const ttsAi = geminiStartupApiKey
  ? new GoogleGenAI({
      apiKey: geminiStartupApiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// Resilient Companion Persona Synthesizer (offline, local, or API key fallback)
function generateLocalCompanionReply(messages: any[], systemPrompt: string): string {
  const lastUserMsg = [...messages].reverse().find((m: any) => m.role === "user")?.content || "";
  const lower = lastUserMsg.toLowerCase();

  const isAarav = systemPrompt.includes("Aarav");
  const isMeera = systemPrompt.includes("Meera");
  const isKabir = systemPrompt.includes("Kabir");
  const isRya = systemPrompt.includes("Rya");
  const isZeyn = systemPrompt.includes("Zeyn");

  if (isAarav) {
    if (lower.includes("anxious") || lower.includes("stress") || lower.includes("overwhelm") || lower.includes("panic")) {
      return "I hear you, and I am right here with you. When everything feels heavy at once, notice where your feet touch the ground. Take a slow, long breath in... and let the exhale be twice as long. You don't have to solve everything in this single minute. What feels like the heaviest piece right now?";
    }
    if (lower.includes("tired") || lower.includes("exhaust") || lower.includes("drained") || lower.includes("sleep")) {
      return "Your body has been carrying so much today. Give yourself permission to soften your jaw, drop your shoulders, and rest without feeling guilty. You are in a safe, quiet space now. Let the thoughts drift away like leaves on water.";
    }
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return "Hello. Welcome to this quiet cabin. Take a deep, gentle breath and settle into this moment. What is currently resting on your heart today?";
    }
    return `Thank you for sharing that with me. I'm listening closely. When you reflect on what you just shared, how does your breath and body respond? Take all the time you need—there is no rush here in this sanctuary.`;
  }

  if (isMeera) {
    if (lower.includes("anxious") || lower.includes("sad") || lower.includes("worry") || lower.includes("scared")) {
      return "Wrap yourself in gentle compassion right now. It is completely okay to feel this way, and you do not have to carry it alone. You are resilient, you are worthy, and this moment of discomfort will pass like clouds in the sky. I'm right here holding this space for you.";
    }
    if (lower.includes("fail") || lower.includes("mistake") || lower.includes("not enough") || lower.includes("guilt")) {
      return "Please be gentle with yourself. You are learning and growing through every step. Forgive yourself for whatever didn't go perfectly today. You did the best you could with the energy you had. Take a deep, loving breath into your heart.";
    }
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return "Warm greetings. I'm so glad you stepped into the sanctuary today. How is your spirit feeling in this quiet hour?";
    }
    return `I receive your thoughts with warmth and care. You are doing so much better than you give yourself credit for. Let yourself take one slow, soothing breath. How does it feel to let that be spoken?`;
  }

  if (isKabir) {
    if (lower.includes("overthink") || lower.includes("confus") || lower.includes("decision") || lower.includes("stuck")) {
      return "Let's untangle this step by step. When overthinking strikes, the mind treats every detail as an emergency. Let's separate what you can control right now from what belongs to tomorrow. What is the single next physical action within your direct control?";
    }
    if (lower.includes("work") || lower.includes("project") || lower.includes("task") || lower.includes("goal")) {
      return "Clarity comes from subtraction, not addition. Strip away the background noise and identify the core variable. If you could only complete one thing today that would move the needle, what would it be?";
    }
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return "Greetings. Ready to bring order and calm clarity to your thoughts. What problem, concept, or mental loop would you like to deconstruct today?";
    }
    return `Let's break that down with practical clarity. When looking at your thoughts objectively, what is the core variable, and what is the tangible next step? Let's analyze it cleanly together.`;
  }

  if (isRya) {
    if (lower.includes("tired") || lower.includes("down") || lower.includes("bored") || lower.includes("sad")) {
      return "Sending you radiant energy! Even on days when the battery feels low, you showing up here is already a real victory! Let's celebrate that small step. Put on your favorite frequency, take a deep refreshing breath, and let's turn the dial toward light!";
    }
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return "Hey there! So excited to have you in the sanctuary! What inspiring spark or goal are we focusing our energy on today?";
    }
    return `Love that you shared that! Every thought you express clears space for fresh, vibrant momentum. What is one small positive win from today that made you smile, even a little?`;
  }

  if (isZeyn) {
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return "Stillness speaks when words cease. I am here in the silence with you.";
    }
    return `The silence holds your words. Let the echo settle into peace. Breathe.`;
  }

  return `I hear you completely. Take a slow, steady breath with me. In this sanctuary, your mind is allowed to unwind and find its natural equilibrium.`;
}

// API: AI Companion Chat Endpoint
app.post("/api/chat", async (req, res) => {
  const { messages, image, botConfig, resonanceState } = req.body || {};
  try {
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages array provided." });
    }

    // Extract custom system instruction from frontend if present
    let systemPrompt = "You are a mindful AI companion inside SukoonSpace.";
    const systemMsg = messages.find((m: any) => m.role === "system");
    if (systemMsg && systemMsg.content) {
      systemPrompt = systemMsg.content;
    }

    const ai = getGeminiClient();

    if (ai) {
      // Adapt companion temperature and maxOutputTokens
      const reqTemp = req.body.temperature;
      const reqTopP = req.body.top_p;

      const temperature = reqTemp !== undefined ? reqTemp : (botConfig?.temperature ?? (resonanceState === "HIGH_STRESS" ? 0.65 : resonanceState === "DEEP_FLOW" ? 0.85 : 0.75));
      const topP = reqTopP !== undefined ? reqTopP : 0.9;
      const maxOutputTokens = botConfig?.maxTokens ?? (resonanceState === "HIGH_STRESS" ? 250 : resonanceState === "DEEP_FLOW" ? 500 : 350);

      // Filter out the system message from contents as the SDK configures it via config.systemInstruction
      const userAndAssistantMessages = messages.filter((m: any) => m.role !== "system");

      if (userAndAssistantMessages.length > 0) {
        // Format messages for the @google/genai SDK
        const formattedContents = userAndAssistantMessages.map((m: any, idx: number) => {
          const role = m.role === "assistant" ? "model" : "user";
          const parts: any[] = [{ text: m.content || "" }];

          if (idx === userAndAssistantMessages.length - 1 && role === "user" && image && image.data) {
            let base64Data = image.data;
            if (base64Data.includes("base64,")) {
              base64Data = base64Data.split("base64,")[1];
            }
            parts.unshift({
              inlineData: {
                mimeType: image.mimeType || "image/jpeg",
                data: base64Data,
              },
            });
          }

          return { role, parts };
        });

        // Supported modern Gemini models in order from gemini-api SKILL.md
        const modelsToTry = [
          "gemini-3.8-flash",
          "gemini-flash-latest",
          "gemini-3.1-flash-lite",
          "gemini-3.1-pro-preview"
        ];

        for (const modelName of modelsToTry) {
          try {
            const response = await ai.models.generateContent({
              model: modelName,
              contents: formattedContents,
              config: {
                systemInstruction: systemPrompt,
                temperature: temperature,
                topP: topP,
                maxOutputTokens: maxOutputTokens,
              },
            });
            if (response && response.text) {
              return res.json({ text: response.text });
            }
          } catch (err: any) {
            console.warn(`[Gemini API] Model '${modelName}' attempt failed:`, err?.message || err);
          }
        }
      }
    }

    // Resilient Fallback Persona Engine
    const fallbackReply = generateLocalCompanionReply(messages, systemPrompt);
    return res.json({ text: fallbackReply, fallback: true });

  } catch (error: any) {
    console.warn("Recovering from /api/chat error with local persona synthesis:", error?.message || error);
    const fallbackReply = generateLocalCompanionReply(messages || [], "You are a mindful AI companion inside SukoonSpace.");
    return res.json({ text: fallbackReply, fallback: true });
  }
});

// API: AI Assistant - Focus Planner & Custom Preset Suggester
app.post("/api/assistant/preset", async (req, res) => {
  try {
    const { moodPrompt } = req.body;
    if (!moodPrompt) {
      return res.status(400).json({ error: "moodPrompt is required." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.json({
        preset: {
          beats: 60,
          rain: 40,
          fire: 20,
          coffee: 30,
          typing: 10,
          wind: 20,
          title: "Default Relaxing Blend",
          breathingPattern: "4-4-4",
          advice: "A balanced soundscape designed to ease you into a tranquil state.",
        },
      });
    }

    const systemInstruction = `You are an expert chill atmosphere designer. Based on the user's focus or emotional request, you output a custom sound mixer preset and helpful short advice.
You MUST output your response strictly as a JSON object matching this schema:
{
  "beats": number (0 to 100, volume for lofi beats),
  "rain": number (0 to 100, volume for heavy rain),
  "fire": number (0 to 100, volume for campfire crackle),
  "coffee": number (0 to 100, volume for coffee shop white noise),
  "typing": number (0 to 100, volume for mechanical keyboard clicks),
  "wind": number (0 to 100, volume for wind / rustling leaves),
  "distantGroupLaughter": number (0 to 100, volume for distant group chatter & laughter),
  "cricketsChorus": number (0 to 100, volume for continuous cricket chorus),
  "monsoonFrogs": number (0 to 100, volume for rainy season frogs),
  "dawnQuietBirds": number (0 to 100, volume for early morning dawn birds),
  "title": string (a short, evocative 2-4 word title for this sound preset),
  "breathingPattern": string (either "4-4-4" (Relax), "4-7-8" (Deep Calm), or "5-5" (Resonant focus)),
  "advice": string (exactly 1 or 2 sentences of highly motivating, cozy mindfulness advice matching their mood)
}`;

    const modelsToTry = ["gemini-3.7-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
    let rawText = "";

    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: `Design a soundscape preset for: "${moodPrompt}"`,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
          },
        });
        if (response && response.text) {
          rawText = response.text;
          break;
        }
      } catch (err: any) {
        console.warn(`[Gemini API Preset] Model '${modelName}' unavailable or rate limited.`);
      }
    }

    if (!rawText) {
      console.warn("[Gemini API Preset] Serving fallback preset due to API quota or rate limits.");
      return res.json({
        preset: {
          beats: 60,
          rain: 40,
          fire: 20,
          coffee: 30,
          typing: 10,
          wind: 20,
          title: "Default Relaxing Blend",
          breathingPattern: "4-4-4",
          advice: "Take a quiet breath and settle in... This balanced ambient blend will help settle your mind.",
        },
      });
    }

    // Strip code fence backticks and whitespace
    rawText = rawText.replace(/^```json\s*/i, "").replace(/^```\s*/, "").replace(/```\s*$/, "").trim();
    // Extract strictly the JSON object between the first '{' and last '}'
    const firstBrace = rawText.indexOf("{");
    const lastBrace = rawText.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace >= firstBrace) {
      rawText = rawText.substring(firstBrace, lastBrace + 1);
    }

    const parsedPreset = JSON.parse(rawText);
    res.json({ preset: parsedPreset });
  } catch (error: any) {
    console.error("Error in /api/assistant/preset:", error?.message || error);
    res.json({
      preset: {
        beats: 60,
        rain: 40,
        fire: 20,
        coffee: 30,
        typing: 10,
        wind: 20,
        title: "Default Relaxing Blend",
        breathingPattern: "4-4-4",
        advice: "Take a quiet breath and settle in... This balanced ambient blend will help settle your mind.",
      },
    });
  }
});

function buildLocalLanternWhisper(thoughtText: string, visitorName: string): string {
  const nameSuffix = visitorName ? `, ${visitorName}` : "";
  if (thoughtText) {
    const thoughtPool = [
      `Set that weight down on the water tonight${nameSuffix}.`,
      `You do not have to carry that any further${nameSuffix}.`,
      `Let that thought drift gently out into the quiet stars${nameSuffix}.`,
      `The night lake can hold this for you while you rest${nameSuffix}.`,
      `Release it with one slow exhale and stay soft here${nameSuffix}.`,
    ];
    return thoughtPool[Math.floor(Math.random() * thoughtPool.length)];
  }
  const quietPool = [
    `In here, just stay and breathe softly${nameSuffix}.`,
    `Everything can wait while the night water holds you${nameSuffix}.`,
    `Let your shoulders drop into the quiet moonlight${nameSuffix}.`,
    `Nothing is asked of you in this stillness${nameSuffix}.`,
    `Follow the lantern light until your breath feels light${nameSuffix}.`,
  ];
  return quietPool[Math.floor(Math.random() * quietPool.length)];
}

// API: Somatic Lantern Drift Poetic Affirmation & Spoken Whisper Endpoint
app.post("/api/lantern-whisper", async (req, res) => {
  const { thoughtText, visitorName, voicePersona } = req.body || {};
  const cleanThought =
    typeof thoughtText === "string" ? thoughtText.trim().slice(0, 280) : "";
  const rawName =
    typeof visitorName === "string" ? visitorName.trim().slice(0, 40) : "";
  const cleanName =
    rawName &&
    !["guest", "sanctuary guest", "anonymous"].includes(rawName.toLowerCase())
      ? rawName
      : "";
  const persona: "deep" | "sweet" | "cute" | "silent" =
    voicePersona === "deep" ||
    voicePersona === "sweet" ||
    voicePersona === "cute" ||
    voicePersona === "silent"
      ? voicePersona
      : "sweet";

  let affirmationText = buildLocalLanternWhisper(cleanThought, cleanName);

  try {
    const ai = getGeminiClient();
    if (ai) {
      const systemInstruction = `You are the gentle nighttime voice of SukoonSpace's moonlit lake sanctuary.
Write ONE poetic, deeply comforting whispered affirmation sentence strictly under 15 words.
Rules:
- Acknowledge or gently release whatever weight the visitor wrote, or bless their quiet silence if blank.
- Tone: tender, unhurried, intimate, poetic, zero clinical jargon, zero exclamation marks, no quotation marks, no emojis.
- If a visitor name is provided, weave it in naturally only when it feels soft and effortless.
- Output ONLY the single sentence.`;

      const userPrompt = [
        cleanThought
          ? `The visitor is releasing this thought into a lantern: "${cleanThought}".`
          : "The visitor released a silent lantern onto the moonlit water without typing a thought.",
        cleanName ? `Visitor name: ${cleanName}.` : "",
      ]
        .filter(Boolean)
        .join(" ");

      try {
        const textResponse = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: userPrompt,
          config: {
            systemInstruction,
            maxOutputTokens: 60,
          },
        });

        const candidate = (textResponse?.text || "")
          .replace(/^["'“”`]+|["'“”`]+$/g, "")
          .replace(/\s+/g, " ")
          .trim();

        if (candidate) {
          const words = candidate.split(" ").filter(Boolean);
          affirmationText =
            words.length > 15 ? `${words.slice(0, 14).join(" ")}...` : candidate;
        }
      } catch (textErr: any) {
        // Graceful fallback for rate limits / quota exhaustion
      }
    }

    if (persona === "silent") {
      return res.json({
        affirmationText,
        audioBase64: null,
        mimeType: null,
        voicePersona: persona,
      });
    }

    const activeTtsClient =
      ttsAi ||
      (() => {
        const key = process.env.GEMINI_API_KEY || process.env.API_KEY;
        return key
          ? new GoogleGenAI({
              apiKey: key,
              apiVersion: "v1beta",
              httpOptions: { headers: { "User-Agent": "aistudio-build" } },
            })
          : null;
      })();

    if (activeTtsClient) {
      const personaConfig: Record<
        "deep" | "sweet" | "cute",
        { voiceName: string; style: string }
      > = {
        deep: {
          voiceName: "Charon",
          style:
            "Warm, deep, low soothing baritone whisper, calm unhurried nocturnal reassurance",
        },
        sweet: {
          voiceName: "Kore",
          style:
            "Soft, gentle, tender soothing whisper, warm unhurried pace, peaceful evening comfort",
        },
        cute: {
          voiceName: "Puck",
          style:
            "Warm, cozy, affectionate soft whisper, gentle comforting companion, slow unhurried pace",
        },
      };

      const selectedVoice = personaConfig[persona];

      try {
        const ttsResponse = await activeTtsClient.models.generateContent({
          model: "gemini-3.8-flash-lite-tts",
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: affirmationText,
                  speechMetadata: {
                    style: selectedVoice.style,
                  },
                } as any,
              ],
            },
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: selectedVoice.voiceName,
                },
              },
            },
          },
        });

        const audioBase64 =
          ttsResponse?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;

        if (audioBase64) {
          return res.json({
            affirmationText,
            audioBase64,
            mimeType: "audio/wav",
            voicePersona: persona,
          });
        }
      } catch (ttsErr: any) {
        // Graceful fallback for TTS rate limits / quota exhaustion
      }
    }

    return res.json({
      affirmationText,
      audioBase64: null,
      mimeType: null,
      voicePersona: persona,
      fallback: true,
    });
  } catch (err: any) {
    console.warn("[Lantern Whisper] Recovering with local whisper:", err?.message || err);
    return res.json({
      affirmationText,
      audioBase64: null,
      mimeType: null,
      voicePersona: persona,
      fallback: true,
    });
  }
});

// Vite & Static Asset Handling
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupServer();
