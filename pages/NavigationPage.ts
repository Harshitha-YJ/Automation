import { Page, Locator } from '@playwright/test';

export class NavigationPage {
  readonly page: Page;
  readonly automationLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.automationLink = page.locator('a[name="automations"]');
  }

  async navigateToAutomation() {
    await this.automationLink.waitFor({ state: 'visible', timeout: 30000 });
    await this.automationLink.click();
    
    // Wait for the "+ Create" button to be visible to verify page load
    await this.page.locator('button[name="createOptions"]').first().waitFor({ state: 'visible', timeout: 30000 });
  }
}
