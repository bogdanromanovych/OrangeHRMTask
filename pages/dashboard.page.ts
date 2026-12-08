import { type Locator, type Page } from '@playwright/test';

export class DashboardPage {
    readonly page: Page;
    readonly username_dropdown: Locator;

    constructor(page: Page) {
        this.page = page;
        this.username_dropdown = page.locator('.oxd-userdropdown-name');
    }

    async GetUsername(): Promise<string | null> {
        return this.username_dropdown.textContent();
    }
}