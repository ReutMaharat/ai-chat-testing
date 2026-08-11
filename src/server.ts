import express from "express";
import dotenv from "dotenv";
import { z } from "zod";
import OpenAI from "openai";

dotenv.config({ path: "./.env" });

const app = express();
app.use(express.json());

const ChatRequestSchema = z.object({
  prompt: z.string().min(1),
});

app.get("/health", (_req, res) => res.json({ ok: true }));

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
      error: "Missing OPENAI_API_KEY (check .env location/content)",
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
        { role: "user", content: parsed.data.prompt },
      ],
    });

    const answer = response.choices?.[0]?.message?.content ?? "";

    return res.json({
      answer,
      meta: {
        model: response.model,
        latencyMs: Date.now() - start,
      },
    });
  } catch (err: any) {
    console.error(
      "OpenAI error:",
      err?.status,
      err?.message,
      err?.error?.message,
      err?.response?.data,
    );

    return res.status(500).json({
      error: "OpenAI request failed",
      details: err?.error?.message || err?.message || "unknown",
      status: err?.status,
      meta: { latencyMs: Date.now() - start },
    });
  }
});

const port = process.env.PORT ? Number(process.env.PORT) : 3000;
app.listen(port, () =>
  console.log(`Server listening on http://localhost:${port}`),
);
