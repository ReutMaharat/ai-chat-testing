import { Locator } from "@playwright/test";
import { LlmClient } from "../clients/LlmClient.js";
import { HomePage } from "../pages/HomePage.js";

export class SearchAgent {
  constructor(
    private ai: LlmClient,
    private homePage: HomePage,
  ) {}

  async executeSmartSearch(userInput: string): Promise<string> {
    const navOptions = await this.homePage.getNavOptions();
    const targetPage = await this.ai.decide(navOptions, userInput);

    if (targetPage !== "None") {
      await this.homePage.clickNavOption(targetPage);
    }

    const products = await this.searchWithRetries(userInput);

    if (products.length > 0) {
      const bestMatch = await this.ai.rankResults(products, userInput);

      // צילום מסך של התוצאה הסופית
      await this.homePage.page.screenshot({
        path: `screenshots/search_${Date.now()}.png`,
        fullPage: true,
      });

      return bestMatch;
    }

    return "None";
  }

  private async searchWithRetries(userInput: string): Promise<string[]> {
    let products: string[] = [];
    let attempts = 0;

    while (products.length === 0 && attempts < 3) {
      const searchTerm = await this.ai.extractSearchTerm(userInput);

      await this.homePage.sendMessage(searchTerm);

      products = await this.homePage.getAllProductNames();

      if (products.length === 0) {
        this.ai.markAsFailed(searchTerm);
        attempts++;
      }
    }
    return products;
  }

  async handlePopups() {
    // רשימה של סלקטורים אפשריים לכפתורי סגירה של פרסומות
    const closeButtons = ["#dismiss-button", 'text="Close"', 'text="Dismiss"'];

    for (const selector of closeButtons) {
      const button = this.homePage.page.locator(selector).first();
      if (await button.isVisible()) {
        console.log(`Found a popup! Closing it using: ${selector}`);
        await button.click();
        return; // מצאנו וסגרנו, אפשר להמשיך
      }
    }
  }

  async safeClick(locator: Locator) {
    try {
      await locator.click();
    } catch (error) {
      console.log("Something is blocking the click, looking for pop-ups...");
      await this.handlePopups(); // פונקציה שתסגור את הפרסומת
      await locator.click(); // ניסיון שני אחרי הניקוי
    }
  }
}
