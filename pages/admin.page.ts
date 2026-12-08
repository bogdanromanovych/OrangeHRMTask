import { type Locator, type Page } from '@playwright/test';

export class AdminPage {
    readonly page: Page;
    readonly username_dropdown: Locator;
    readonly dashboard_header: Locator;
    readonly tabItem_item: Locator;
    readonly dropdown_item: Locator;
    readonly header_txt: Locator;
    readonly add_button: Locator;
    readonly search_username_field: Locator;
    readonly search_button: Locator;
    readonly reset_button: Locator;
    readonly table_rows: Locator;
    readonly confirm_delete_button: Locator;
    readonly toast: Locator;

    constructor(page: Page) {
        this.page = page;
        this.username_dropdown = page.locator('.oxd-userdropdown-name');
        this.dashboard_header = page.locator('*[class="oxd-topbar-header-breadcrumb"]');
        this.tabItem_item = page.locator('.oxd-topbar-body-nav-tab-item');
        this.dropdown_item = page.locator('.oxd-dropdown-menu');
        this.header_txt = page.getByText('System Users');
        this.add_button = page.locator('div.orangehrm-header-container > button');
        this.search_username_field = page.locator('.oxd-table-filter .oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Username$/ }) })
            .locator('input');
        this.search_button = page.getByRole('button', { name: 'Search' });
        this.reset_button = page.getByRole('button', { name: 'Reset' });
        this.table_rows = page.locator('.oxd-table-body .oxd-table-card');
        this.confirm_delete_button = page.getByRole('button', { name: 'Yes, Delete' });
        this.toast = page.locator('.oxd-toast');
    }

    userRow(username: string): Locator {
        return this.table_rows.filter({ hasText: username });
    }

    async OpenTabItem(tabItem: string): Promise<void> {
        await this.tabItem_item.filter({ hasText: tabItem }).click();
    }

    async OpenDropDownItem(dropDownItem: string): Promise<void> {
        await this.dropdown_item.filter({ hasText: dropDownItem }).click();
    }

    async PressAddUserButton(): Promise<void> {
        await this.add_button.click();
    }

    async SearchByUsername(username: string): Promise<void> {
        await this.search_username_field.fill(username);
        await this.search_button.click();
        await this.page.waitForLoadState('networkidle');
    }

    async EditUser(username: string): Promise<void> {
        await this.userRow(username).locator('.bi-pencil-fill').click();
    }

    async DeleteUser(username: string): Promise<void> {
        await this.userRow(username).locator('.bi-trash').click();
        await this.confirm_delete_button.click();
    }
}
