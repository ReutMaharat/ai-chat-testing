import { LlmClient } from "../clients/LlmClient.js";
import { HomePage } from "../pages/HomePage.js";

export class SearchAgent {
  constructor(
    private readonly ai: LlmClient,
    private readonly homePage: HomePage,
  ) {}

  async executeSmartSearch(userInput: string): Promise<string> {
    const normalizedInput = userInput.trim();

    if (!normalizedInput) {
      throw new Error("Search input must not be empty");
    }

    await this.navigateIfRelevant(normalizedInput);

    const products = await this.searchProducts(normalizedInput);

    if (products.length === 0) {
      return "None";
    }

    const bestMatch = await this.ai.rankResults(products, normalizedInput);

    if (bestMatch === "None") {
      return "None";
    }

    await this.homePage.takeFullPageScreenshot("search_result");

    return bestMatch;
  }

  private async navigateIfRelevant(userInput: string): Promise<void> {
    const navOptions = await this.homePage.getNavOptions();
    const targetPage = await this.ai.decide(navOptions, userInput);

    if (targetPage !== "None") {
      await this.homePage.clickNavOption(targetPage);
    }
  }

  private async searchProducts(userInput: string): Promise<string[]> {
    const searchTerm = await this.ai.extractSearchTerm(userInput);

    await this.homePage.searchProduct(searchTerm);

    return this.homePage.getAllProductNames();
  }
}