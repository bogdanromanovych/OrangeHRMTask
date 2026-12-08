import { type Locator, type Page } from '@playwright/test';

export class AddUserPage {
    readonly page: Page;
    readonly user_role_dropdown: Locator;
    readonly employee_name_field: Locator;
    readonly status_dropdown: Locator;
    readonly username_field: Locator;
    readonly password_field: Locator;
    readonly confirm_password_field: Locator;
    readonly cancel_button: Locator;
    readonly save_button: Locator;
    readonly dropdown_option: Locator;

    constructor(page: Page) {
        this.page = page;

        this.user_role_dropdown = page.locator('.oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^User Role$/ }) })
            .locator('.oxd-select-text');
        this.employee_name_field = page.locator('.oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Employee Name$/ }) })
            .locator('input');
        this.status_dropdown = page.locator('.oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Status$/ }) })
            .locator('.oxd-select-text');
        this.username_field = page.locator('.oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Username$/ }) })
            .locator('input');
        this.password_field = page.locator('.oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Password$/ }) })
            .locator('input[type="password"]');
        this.confirm_password_field = page.locator('.oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Confirm Password$/ }) })
            .locator('input[type="password"]');
        this.cancel_button = page.getByRole('button', { name: 'Cancel' });
        this.save_button = page.getByRole('button', { name: 'Save' });
        this.dropdown_option = page.locator('.oxd-select-dropdown .oxd-select-option');
    }

    async SelectUserRole(role: string) {
        await this.user_role_dropdown.click();
        await this.dropdown_option.filter({ hasText: role }).click();
    }

    async EnterEmployeeName(name: string) {
        await this.employee_name_field.fill(name);
        await this.page.locator('.oxd-autocomplete-dropdown .oxd-autocomplete-option')
            .filter({ hasNotText: 'Searching' })
            .first()
            .click();
    }

    async SelectStatus(status: string) {
        await this.status_dropdown.click();
        await this.dropdown_option.filter({ hasText: status }).click();
    }

    async EnterUsername(username: string) {
        await this.username_field.fill(username);
    }

    async EnterPassword(password: string) {
        await this.password_field.fill(password);
    }

    async EnterConfirmPassword(password: string) {
        await this.confirm_password_field.fill(password);
    }

    async PressCancel() {
        await this.cancel_button.click();
    }

    async PressSave() {
        await this.save_button.click();
    }
}
