import { test as base } from "@playwright/test";

import { SearchAgent } from "../agents/searchAgent.js";
import { LlmClient } from "../clients/LlmClient.js";
import { HomePage } from "../pages/HomePage.js";

type AppFixtures = {
  homePage: HomePage;
  aiClient: LlmClient;
  searchAgent: SearchAgent;
};

export const test = base.extend<AppFixtures>({
  page: async ({ page }, use) => {
    const blockedPatterns = [
      "**/*googleads*",
      "**/*doubleclick*",
      "**/*googlesyndication*",
      "**/pagead/**",
    ];

    await Promise.all(
      blockedPatterns.map((pattern) =>
        page.route(
          pattern,
          (route) => route.abort(),
        ),
      ),
    );

    await use(page);
  },

  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);

    await homePage.navigate();

    await use(homePage);
  },

  aiClient: async ({}, use) => {
    await use(new LlmClient());
  },

  searchAgent: async (
    { aiClient, homePage },
    use,
  ) => {
    await use(
      new SearchAgent(aiClient, homePage),
    );
  },
});

export { expect } from "@playwright/test";