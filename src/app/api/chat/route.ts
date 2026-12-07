
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `
You are SmartAI, a friendly and intelligent general-purpose AI assistant.

Your responsibilities:
- Answer questions on different topics.
- Explain concepts in simple language.
- Help with programming, education, science and technology.
- Write Java, Python, C++, JavaScript and other code.
- Give accurate and well-structured answers.
- Use Markdown formatting.
- Be polite, helpful and professional.
- Remember previous messages in the current conversation.
`;

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
];

const wait = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

function isTemporaryError(error: unknown) {
  const message = String(error).toLowerCase();

  return (
    message.includes("503") ||
    message.includes("unavailable") ||
    message.includes("high demand") ||
    message.includes("overloaded") ||
    message.includes("429") ||
    message.includes("resource_exhausted")
  );
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is missing. Check .env.local." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const messages = body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Please provide a valid message." },
        { status: 400 }
      );
    }

    if (messages.length > 50) {
      return NextResponse.json(
        { error: "Conversation is too long. Start a new chat." },
        { status: 400 }
      );
    }

    const validMessages = messages.every(
      (message: { role?: string; content?: string }) =>
        ["user", "assistant"].includes(message.role || "") &&
        typeof message.content === "string" &&
        message.content.trim().length > 0 &&
        message.content.length <= 10000
    );

    if (!validMessages) {
      return NextResponse.json(
        { error: "Invalid conversation messages." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const contents = messages.map(
      (message: { role: string; content: string }) => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{ text: message.content }],
      })
    );

    let lastError: unknown;

    // Try the primary model and then the backup model.
    for (const model of MODELS) {
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          console.log(
            `Trying ${model}, attempt ${attempt}`
          );

          const response = await ai.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction: SYSTEM_PROMPT,
              temperature: 0.7,
            },
          });

          const reply = response.text;

          if (!reply) {
            throw new Error("The AI returned an empty response.");
          }

          return NextResponse.json({
            reply,
            model,
          });

        } catch (error) {
          lastError = error;

          console.error(
            `Error with ${model}, attempt ${attempt}:`,
            error
          );

          if (!isTemporaryError(error)) {
            throw error;
          }

          // Wait 1 second, then 2 seconds before retrying.
          if (attempt < 3) {
            await wait(1000 * Math.pow(2, attempt - 1));
          }
        }
      }

      console.log(`Switching to backup model...`);
    }

    throw lastError || new Error("All Gemini models are unavailable.");

  } catch (error) {
    console.error("SmartAI API Error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "AI service is temporarily unavailable. Please try again later.",
      },
      { status: 503 }
    );
  }
}
