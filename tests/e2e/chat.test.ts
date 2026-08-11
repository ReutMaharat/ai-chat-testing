import { test, expect } from "@playwright/test";
import { HomePage } from "../../src/pages/HomePage.js";
import { LlmClient } from "../../src/clients/LlmClient.js";
import { SearchAgent } from "../../src/agents/searchAgent.js";

test.describe("AI Chat E2E Tests", () => {
  let homePage: HomePage;
  let ai: LlmClient;
  let agent: SearchAgent;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    ai = new LlmClient();
    agent = new SearchAgent(ai, homePage);

    ai.clearMemory();

    await page.goto("/");
  });

  test("Smart Search Agent should find and validate a floral dress", async ({
    page,
  }) => {
    const userRequest = "I'm looking for a beautiful floral dress for summer";

    const bestMatch = await agent.executeSmartSearch(userRequest);

    console.log(`Agent's final selection: ${bestMatch}`);

    if (bestMatch !== "None") {
      expect(bestMatch.toLowerCase()).toContain("dress");
    } else {
      throw new Error("The AI Agent could not find a relevant product.");
    }
  });
});
