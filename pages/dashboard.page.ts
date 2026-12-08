import { type Locator, type Page } from '@playwright/test';

export class DashboardPage {
    readonly page: Page;
    readonly username_dropdown: Locator;
    readonly dashboard_img: Locator;

    constructor(page: Page) {
        this.page = page;
        this.username_dropdown = page.locator('.oxd-userdropdown-name');
        this.dashboard_img = page.locator('img[alt="client brand banner"]');
    }


}