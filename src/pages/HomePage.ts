import { expect, type Locator, type Page } from "@playwright/test";

export class HomePage {
  readonly page: Page;
  readonly logo: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly navItems: Locator;
  readonly productNames: Locator;
  readonly closeModalButtons: Locator;

  constructor(page: Page) {
    this.page = page;

    this.logo = page.locator(".logo img");
    this.searchInput = page.getByPlaceholder("Search Product");
    this.searchButton = page.locator("#submit_search");
    this.navItems = page.locator(".navbar-nav li a");
    this.productNames = page.locator(".productinfo p");
    this.closeModalButtons = page.getByRole("button", {
      name: /close|dismiss/i,
    });
  }

  async navigate(): Promise<void> {
    await this.page.goto("/products");

    await expect(this.searchInput).toBeVisible();
  }

  async searchProduct(searchTerm: string): Promise<void> {
    await this.searchInput.fill(searchTerm);
    await this.searchButton.click();
  }

  async getNavOptions(): Promise<string[]> {
    const options = await this.navItems.allInnerTexts();

    return options
      .map((option) => option.trim())
      .filter(Boolean);
  }

  async getAllProductNames(): Promise<string[]> {
    const count = await this.productNames.count();

    if (count === 0) {
      return [];
    }

    await expect(this.productNames.first()).toBeVisible({
      timeout: 5_000,
    });

    const names = await this.productNames.allInnerTexts();

    return names
      .map((name) => name.trim())
      .filter(Boolean);
  }

  async clickNavOption(optionName: string): Promise<void> {
    const navItem = this.navItems
      .filter({ hasText: optionName })
      .first();

    try {
      await navItem.click();
    } catch (error) {
      await this.dismissAdPopupIfPresent();

      try {
        await navItem.click();
      } catch {
        throw new Error(
          `Failed to click navigation option: "${optionName}"`,
          {
            cause: error,
          },
        );
      }
    }
  }

  async takeFullPageScreenshot(name: string): Promise<string> {
    const path = `screenshots/${name}_${Date.now()}.png`;

    await this.page.screenshot({
      path,
      fullPage: true,
    });

    return path;
  }

  private async dismissAdPopupIfPresent(): Promise<void> {
    const closeButton = this.closeModalButtons.first();

    if (await closeButton.isVisible().catch(() => false)) {
      await closeButton.click();
    }
  }
}