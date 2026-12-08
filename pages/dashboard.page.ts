import { type Locator, type Page } from '@playwright/test';

export class DashboardPage {
    readonly page: Page;
    readonly username_dropdown: Locator;
    readonly dashboard_header: Locator;
    readonly menuItem_item: Locator;

    constructor(page: Page) {
        this.page = page;
        this.username_dropdown = page.locator('.oxd-userdropdown-name');
        this.dashboard_header = page.locator('*[class="oxd-topbar-header-breadcrumb"]');
        this.menuItem_item = page.locator('.oxd-main-menu-item');
    }

    async OpenMenuItem(menuItem: string): Promise<void> {
        await this.menuItem_item.filter({hasText: menuItem}).click();
    }

}