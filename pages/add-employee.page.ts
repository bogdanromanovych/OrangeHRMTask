import { type Locator, type Page } from '@playwright/test';

export class AddEmployeePage {
    readonly page: Page;
    readonly firstName: Locator;
    readonly middleName: Locator;
    readonly lastName: Locator;
    readonly employeeId: Locator;
    readonly save_button: Locator;

    constructor(page: Page) {
        this.page = page;
        this.firstName = page.locator('input[name="firstName"]');
        this.middleName = page.locator('input[name="middleName"]');
        this.lastName = page.locator('input[name="lastName"]');
        this.employeeId = page.locator('.oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Employee Id$/ }) })
            .locator('input');
        this.save_button = page.locator('button[type="submit"]');
    }

    async EnterFirstName(firstName: string) {
        await this.firstName.fill(firstName);
    }

    async EnterMiddleName(middleName: string) {
        await this.middleName.fill(middleName);
    }

    async EnterLastName(lastName: string) {
        await this.lastName.fill(lastName);
    }

    async EnterEmployeeId(employeeId: string) {
        await this.employeeId.fill(employeeId);
    }

    async PressSaveButton() {
        await this.save_button.click();
    }
}
