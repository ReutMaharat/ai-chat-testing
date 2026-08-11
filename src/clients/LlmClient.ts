import OpenAI from "openai";
import * as dotenv from "dotenv";

dotenv.config();

export class LlmClient {
  private openai: OpenAI;
  private failedTerms: string[] = [];

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error("Missing OPENAI_API_KEY in environment variables");
    }

    this.openai = new OpenAI({
      apiKey: apiKey,
    });
  }

  clearMemory() {
    this.failedTerms = [];
  }

  async analyzePage(prompt: string): Promise<string> {
    const response = await this.openai.chat.completions.create({
      model: "gpt-4o", // או דגם אחר שאת מעדיפה
      messages: [{ role: "user", content: prompt }],
    });

    return response.choices[0]?.message.content || "";
  }

  async decide(options: string[], description: string): Promise<string> {
    const prompt = `
    Given these navigation options: [${options.join(", ")}]
    Which one best matches this goal: "${description}"?
    Respond with ONLY the exact name from the list. If none match, respond 'None'.
  `;

    const response = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content:
            "You are a precise navigation assistant. Answer with one word only.",
        },
        { role: "user", content: prompt },
      ],
    });

    return response.choices[0]?.message?.content?.trim() || "None";
  }

  async extractSearchTerm(userRequest: string): Promise<string> {
    const prompt = `
      Based on this user request: "${userRequest}"
      Extract ONLY one English keyword for a clothing store catalog.
      
      **Avoid these words (they previously returned 0 results): [${this.failedTerms.join(", ")}]**
      If there are failed words, try a more general category or a different attribute.
      
      Respond with the keyword only.
    `;

    const response = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a search expert. You adapt based on failures.",
        },
        { role: "user", content: prompt },
      ],
    });

    const term = response.choices?.[0]?.message?.content?.trim() || "";
    return term;
  }

  markAsFailed(term: string) {
    if (term && !this.failedTerms.includes(term)) {
      this.failedTerms.push(term);
    }
  }

  async rankResults(
    productNames: string[],
    userIntent: string,
  ): Promise<string> {
    const prompt = `
    User wants: "${userIntent}"
    Found these products: [${productNames.join(", ")}]
    Which one is the best match? 
    Respond with the product name only. If none are relevant, say 'None'.
  `;

    const response = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
    });

    return response.choices[0]?.message.content || "None";
  }
}
