import { Page, Locator } from "@playwright/test";

export class HomePage {
  readonly page: Page;
  readonly logo: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.logo = page.locator(".logo img");
    this.searchInput = page.locator("#search_product");
    this.searchButton = page.locator("#submit_search");
  }

  async navigate() {
    await this.page.goto("/products");
  }

  async sendMessage(text: string) {
    await this.searchInput.waitFor({ state: "visible" });
    await this.searchInput.fill(text);
    await this.searchButton.click();
  }

  async getLatestResponse(): Promise<string> {
    return await this.page.locator(".productinfo p").first().innerText();
  }

  async getNavOptions(): Promise<string[]> {
    const options = await this.page.locator(".navbar-nav li a").allInnerTexts();
    return options.map((opt) => opt.trim());
  }

  async getAllProductNames(): Promise<string[]> {
    const productLocators = this.page.locator(".productinfo p");
    try {
      await productLocators
        .first()
        .waitFor({ state: "visible", timeout: 5000 });
    } catch (e) {
      return [];
    }

    return await productLocators.allInnerTexts();
  }

  async clickNavOption(optionName: string) {
    const navItem = this.page.locator(".navbar-nav").getByText(optionName);

    await navItem.waitFor({ state: "visible" });
    await navItem.click();
  }
}
