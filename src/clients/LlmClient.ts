import OpenAI from "openai";
import * as dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const navigationDecisionSchema = z.object({
  selected: z.string().min(1),
});

const searchTermSchema = z.object({
  searchTerm: z.string().trim().min(1),
});

const rankedResultSchema = z.object({
  bestMatch: z.string().min(1),
});

export class LlmClient {
  private readonly openai: OpenAI;
  private readonly model = "gpt-4o-mini";

  constructor(apiKey = process.env.OPENAI_API_KEY) {
    if (!apiKey) {
      throw new Error(
        "Missing OPENAI_API_KEY in environment variables",
      );
    }

    this.openai = new OpenAI({ apiKey });
  }

  async decide(
    options: string[],
    description: string,
  ): Promise<string> {
    if (options.length === 0) {
      return "None";
    }

    const content = await this.createJsonCompletion(
      `Select exactly one option from: ${JSON.stringify(options)}. If none is relevant, return "None". Return JSON: {"selected":"string"}.`,
      description,
    );

    const result = this.parseJson(
      content,
      navigationDecisionSchema,
      "navigation decision",
    );

    if (result.selected === "None") {
      return "None";
    }

    const matchedOption = options.find(
      (option) =>
        option.toLowerCase() === result.selected.toLowerCase(),
    );

    if (!matchedOption) {
      throw new Error(
        `LLM returned an unknown navigation option: "${result.selected}"`,
      );
    }

    return matchedOption;
  }

  async extractSearchTerm(
    userRequest: string,
  ): Promise<string> {
    const content = await this.createJsonCompletion(
      'Extract one concise product-category search term suitable for a simple search bar (for example: "dress", "top", "jeans"). Return JSON: {"searchTerm":"string"}.',
      userRequest,
    );

    const result = this.parseJson(
      content,
      searchTermSchema,
      "search term",
    );

    return result.searchTerm;
  }

  async rankResults(
    productNames: string[],
    userIntent: string,
  ): Promise<string> {
    if (productNames.length === 0) {
      return "None";
    }

    const content = await this.createJsonCompletion(
      `Given this product list: ${JSON.stringify(productNames)}, select the best match for the user request. Consider category, color, pattern, and style. If no product is relevant, return "None". Return JSON: {"bestMatch":"string"}.`,
      userIntent,
    );

    const result = this.parseJson(
      content,
      rankedResultSchema,
      "ranked result",
    );

    if (result.bestMatch === "None") {
      return "None";
    }

    const matchedProduct = productNames.find(
      (product) =>
        product.toLowerCase() ===
        result.bestMatch.toLowerCase(),
    );

    if (!matchedProduct) {
      throw new Error(
        `LLM returned a product that was not present in the UI: "${result.bestMatch}"`,
      );
    }

    return matchedProduct;
  }

  private async createJsonCompletion(
    systemPrompt: string,
    userPrompt: string,
  ): Promise<string> {
    const response =
      await this.openai.chat.completions.create({
        model: this.model,
        temperature: 0,
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: userPrompt,
          },
        ],
        response_format: {
          type: "json_object",
        },
      });

    const content =
      response.choices[0]?.message?.content;

    if (!content) {
      throw new Error("LLM returned an empty response");
    }

    return content;
  }

  private parseJson<T>(
    content: string,
    schema: z.ZodType<T>,
    context: string,
  ): T {
    let parsed: unknown;

    try {
      parsed = JSON.parse(content);
    } catch (error) {
      throw new Error(
        `LLM returned invalid JSON for ${context}`,
        {
          cause: error,
        },
      );
    }

    const result = schema.safeParse(parsed);

    if (!result.success) {
      throw new Error(
        `LLM returned an invalid payload for ${context}: ${result.error.message}`,
      );
    }

    return result.data;
  }
}