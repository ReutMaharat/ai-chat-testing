import express from "express";
import dotenv from "dotenv";
import { z } from "zod";
import OpenAI from "openai";

dotenv.config({ path: "./.env" });

const app = express();

app.use(express.json());

const ChatRequestSchema = z.object({
  prompt: z.string().trim().min(1),
});

app.get("/health", (_req, res) => {
  return res.status(200).json({ ok: true });
});

app.post("/chat", async (req, res) => {
  const parsed = ChatRequestSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid request",
      details: parsed.error.flatten(),
    });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Missing OPENAI_API_KEY",
    });
  }

  const openai = new OpenAI({ apiKey });

  const start = Date.now();

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant. Keep answers short and accurate.",
        },
        {
          role: "user",
          content: parsed.data.prompt,
        },
      ],
    });

    const answer =
      response.choices[0]?.message?.content?.trim();

    if (!answer) {
      return res.status(502).json({
        error: "OpenAI returned an empty response",
        meta: {
          latencyMs: Date.now() - start,
        },
      });
    }

    return res.status(200).json({
      answer,
      meta: {
        model: response.model,
        latencyMs: Date.now() - start,
      },
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Unknown OpenAI error";

    console.error("OpenAI request failed:", message);

    return res.status(502).json({
      error: "OpenAI request failed",
      details: message,
      meta: {
        latencyMs: Date.now() - start,
      },
    });
  }
});

const port = process.env.PORT
  ? Number(process.env.PORT)
  : 3000;

app.listen(port, () => {
  console.log(
    `Server listening on http://localhost:${port}`,
  );
});