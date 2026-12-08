import { type Locator, type Page } from '@playwright/test';

export class PIMPage {
    readonly page: Page;
    readonly addEmployee_button: Locator;
    readonly toast: Locator;

    constructor(page: Page) {
        this.page = page;
        this.addEmployee_button = page.locator('div.orangehrm-header-container > button');
        this.toast = page.locator('.oxd-toast');
    }

    async PressAddEmployee() {
        await this.addEmployee_button.click();
    }
}
