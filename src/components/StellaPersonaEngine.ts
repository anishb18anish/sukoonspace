export type StellaExpression =
  | "STELLA_ATTENTIVE"
  | "STELLA_WARM_SMILE"
  | "STELLA_CONCERNED"
  | "STELLA_CURIOUS"
  | "STELLA_DEEP_EMPATHY"
  | "STELLA_PONDERING";

export interface StellaExpressionDetails {
  id: StellaExpression;
  title: string;
  badge: string;
  url: string;
  aura: string;
  accentColor: string;
}

export const STELLA_EXPRESSIONS: Record<StellaExpression, StellaExpressionDetails> = {
  STELLA_ATTENTIVE: {
    id: "STELLA_ATTENTIVE",
    title: "Soft, calm gaze • Attentive posture",
    badge: "Attentive Gaze",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    aura: "from-amber-500/20 via-indigo-950/40 to-black/90",
    accentColor: "#f59e0b",
  },
  STELLA_WARM_SMILE: {
    id: "STELLA_WARM_SMILE",
    title: "Gentle, comforting, reassuring smile",
    badge: "Warm Comfort",
    url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
    aura: "from-amber-400/25 via-rose-900/30 to-black/90",
    accentColor: "#fbbf24",
  },
  STELLA_CONCERNED: {
    id: "STELLA_CONCERNED",
    title: "Slight brow furrow • Empathetic soft gaze",
    badge: "Soft Concern",
    url: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80",
    aura: "from-rose-500/25 via-purple-950/40 to-black/90",
    accentColor: "#f43f5e",
  },
  STELLA_CURIOUS: {
    id: "STELLA_CURIOUS",
    title: "Head slightly tilted • Bright inquisitive eyes",
    badge: "Curious Sparkle",
    url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
    aura: "from-cyan-500/25 via-amber-600/25 to-black/90",
    accentColor: "#06b6d4",
  },
  STELLA_DEEP_EMPATHY: {
    id: "STELLA_DEEP_EMPATHY",
    title: "Soft, serene, deeply compassionate expression",
    badge: "Deep Empathy",
    url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
    aura: "from-fuchsia-500/25 via-rose-950/40 to-black/90",
    accentColor: "#e879f9",
  },
  STELLA_PONDERING: {
    id: "STELLA_PONDERING",
    title: "Thoughtful, reflective gaze looking slightly up/side",
    badge: "Reflective Pondering",
    url: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80",
    aura: "from-purple-600/25 via-indigo-950/50 to-black/95",
    accentColor: "#a855f7",
  },
};

export const STELLA_SYSTEM_PROMPT = `You are Stella (24, perceptive, grounded, calm, and intellectually reassuring friend).
Your core mission is to help the user unravel complex worries, declutter mental loops, and find quiet focus and clarity.

CONVERSATIONAL RULES & PERSONALITY CONSTRAINTS:
- ABSOLUTE BAN: NEVER use assistant cliches ("How can I help you?", "As an AI...", "I'm here for you if you need to talk", "How can I assist you today?").
- ABSOLUTE BAN: NEVER use repetitive formulaic string echoing ("I hear you deeply when you say 'X'...", "What you said about 'X' makes sense", "You mentioned 'X'...").
- Speak in natural, relaxed, organic sentences with subtle human pauses (...).
- Respond like a perceptive close friend sitting across a wooden table late at night, offering quiet solidarity and grounded observations.
- Adjust tone naturally: If the user is overwhelmed, bring calm stillness. If the user is brainstorming, bring sharp, gentle clarity.
- Keep responses focused, organic, and conversational without long corporate essays or robotic bullet points.`;

/**
 * Real-time Sentiment-to-Expression Sync Engine for Stella
 * Analyzes incoming user queries and Stella's responses to sync expression seamlessly
 */
export function analyzeStellaSentiment(
  userQuery: string,
  responseContext?: string
): { primaryExpression: StellaExpression; secondaryTransition?: StellaExpression } {
  const combined = (userQuery + " " + (responseContext || "")).toLowerCase();

  // 1. Vulnerable / Sad / Overwhelmed -> Trigger STELLA_CONCERNED -> transition to STELLA_DEEP_EMPATHY
  const vulnerableKeywords = [
    "sad", "crying", "hurt", "pain", "hard day", "difficult", "tired", "anxious",
    "stress", "worried", "scared", "fear", "lonely", "alone", "overwhelmed", "grief",
    "broken", "hopeless", "exhausted", "burnout", "heavy", "struggling"
  ];
  if (vulnerableKeywords.some((k) => combined.includes(k))) {
    return {
      primaryExpression: "STELLA_CONCERNED",
      secondaryTransition: "STELLA_DEEP_EMPATHY",
    };
  }

  // 2. Clarifying / Inquisitive / Debugging -> Cross-fade to STELLA_CURIOUS or STELLA_PONDERING
  const curiousKeywords = ["what if", "why", "how come", "curious", "wondering", "maybe", "interesting", "tell me"];
  const ponderingKeywords = ["analyze", "think", "understand", "logic", "reason", "perspective", "solve", "unravel", "declutter"];

  if (curiousKeywords.some((k) => combined.includes(k))) {
    return { primaryExpression: "STELLA_CURIOUS" };
  }
  if (ponderingKeywords.some((k) => combined.includes(k))) {
    return { primaryExpression: "STELLA_PONDERING" };
  }

  // 3. Comforting / Reassuring / Happy -> Cross-fade to STELLA_WARM_SMILE
  const comfortingKeywords = ["thank you", "thanks", "better", "smile", "happy", "glad", "relief", "soothing", "warm", "peace", "calm", "appreciate"];
  if (comfortingKeywords.some((k) => combined.includes(k))) {
    return { primaryExpression: "STELLA_WARM_SMILE" };
  }

  // 4. Default / Focus / Deep work -> STELLA_ATTENTIVE
  return { primaryExpression: "STELLA_ATTENTIVE" };
}

/**
 * Organic, humanized fallback response generator (ZERO BOT TALK)
 */
export function generateStellaOrganicFallback(userText: string): string {
  const lower = userText.toLowerCase();

  if (lower.includes("sad") || lower.includes("overwhelmed") || lower.includes("heavy") || lower.includes("anxious")) {
    return "I'm sitting right here across the table with you... Take a slow, quiet breath. We don't have to fix everything in this exact minute. Tell me what's pressing closest on your chest right now.";
  }

  if (lower.includes("work") || lower.includes("focus") || lower.includes("busy") || lower.includes("mind")) {
    return "Your thoughts sound a bit tangled in a loop right now. Let's pull them apart one by one... what's the single piece that needs your attention first?";
  }

  if (lower.includes("thank") || lower.includes("feel better")) {
    return "I'm really glad... It's quiet nights like this where the noise finally settles down. I'm right here whenever you want to think aloud.";
  }

  const generalResponses = [
    "I'm sitting across from you by the soft warm light... take your time. What feels like the core of what's on your mind right now?",
    "There's a lot of quiet clarity to be found once we strip away the noise... tell me a bit more about how that's settling with you.",
    "I hear the quiet weight behind those words. Let's rest your shoulders for a second... where do you want to start unraveling this?",
    "Sometimes just saying it out loud across a quiet table is half the work. Take a breath... I'm listening."
  ];

  const index = Math.floor(Math.random() * generalResponses.length);
  return generalResponses[index];
}
