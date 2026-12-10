import { type Locator, type Page } from '@playwright/test';
import { ELEMENT_TIMEOUT } from '../resources/timeouts';

export class PIMPage {
    readonly page: Page;
    readonly tabItem_item: Locator;
    readonly addEmployee_button: Locator;
    readonly employee_name_field: Locator;
    readonly search_button: Locator;
    readonly reset_button: Locator;
    readonly table_rows: Locator;
    readonly confirm_delete_button: Locator;
    readonly toast: Locator;

    constructor(page: Page) {
        this.page = page;
        this.tabItem_item = page.locator('.oxd-topbar-body-nav-tab');
        this.addEmployee_button = page.locator('div.orangehrm-header-container > button');
        this.employee_name_field = page.locator('.oxd-table-filter .oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Employee Name$/ }) })
            .locator('input');
        this.search_button = page.getByRole('button', { name: 'Search' });
        this.reset_button = page.getByRole('button', { name: 'Reset' });
        this.table_rows = page.locator('.oxd-table-body .oxd-table-card');
        this.confirm_delete_button = page.getByRole('button', { name: 'Yes, Delete' });
        this.toast = page.locator('.oxd-toast');
    }

    employeeRow(name: string): Locator {
        return this.table_rows.filter({ hasText: name });
    }

    async OpenTabItem(tabItem: string) {
        await this.tabItem_item.filter({ hasText: tabItem }).click();
    }

    async PressAddEmployee() {
        await this.addEmployee_button.click();
    }

    async SearchByEmployeeName(name: string) {
        await this.employee_name_field.click();
        await this.employee_name_field.fill(name);
        const option = this.page.locator('.oxd-autocomplete-dropdown .oxd-autocomplete-option')
            .filter({ hasNotText: 'Searching' })
            .filter({ hasNotText: 'No Records Found' })
            .first();
        await option.waitFor({ state: 'visible', timeout: ELEMENT_TIMEOUT });
        await option.click();
        await this.search_button.click();
        await this.page.waitForLoadState('networkidle');
    }

    async DeleteEmployee(name: string) {
        await this.employeeRow(name).locator('.bi-trash').click();
        await this.confirm_delete_button.click();
    }
}
