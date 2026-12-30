import OpenAI from "openai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const key = process.env.OPENAI_API_KEY;

    if (!key) {
      return res.status(503).json({
        error: "AI connection is not configured."
      });
    }

    const messages = req.body?.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Please send a valid conversation."
      });
    }

    const cleanMessages = messages.slice(-30).map(m => {
      if (
        !["user", "assistant"].includes(m.role) ||
        typeof m.content !== "string"
      ) {
        throw new Error("Invalid message format.");
      }

      return {
        role: m.role,
        content: m.content.slice(0, 6000)
      };
    });

    const client = new OpenAI({ apiKey: key });

    const response = await client.responses.create({
      model: process.env.HASBAL_AI_MODEL || "gpt-4.1-mini",
      instructions:
        "You are HASBAL AI, a helpful, clear and respectful assistant. Explain things in accessible language.",
      input: cleanMessages
    });

    return res.status(200).json({
      reply: response.output_text || "Please try again."
    });

  } catch (error) {
    console.error("HASBAL AI error:", error);

    return res.status(500).json({
      error: "HASBAL AI could not complete your request. Please try again."
    });
  }
}
