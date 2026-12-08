import { Locator, type Page } from '@playwright/test';

export class LoginPage {
    readonly page: Page;
    readonly username_field: Locator;
    readonly password_field: Locator;
    readonly login_button: Locator;
    readonly forgotPassword_link: Locator;
    readonly error_message: Locator;
    readonly field_error_messages: Locator;
    readonly pageLoaded_div: string;

    constructor(page: Page) {
        this.page = page;
        this.username_field = page.locator('input[name="username"]');
        this.password_field = page.locator('input[name="password"]');
        this.login_button = page.locator('button[type="submit"]');
        this.forgotPassword_link = page.locator('div[class="orangehrm-login-forgot"]');
        this.error_message = page.locator('.oxd-alert-content-text');
        this.field_error_messages = page.locator('.oxd-input-field-error-message');
        this.pageLoaded_div = '*[class="orangehrm-login-slot"]';
    }

    async GoTo(url: string): Promise<void> {
        await this.page.goto(url);
        await this.page.waitForSelector(this.pageLoaded_div);
    }

    async EnterUsername(username: string) {
        await this.username_field.fill(username);
    }

    async EnterPassword(password: string) {
        await this.password_field.waitFor({ state: 'attached' });
        await this.password_field.fill(password);
    }

    async PressLogin() {
        await this.login_button.waitFor({ state: 'attached' });
        await this.login_button.click();
    }

    async PressForgotPassword() {
        await this.forgotPassword_link.waitFor({ state: 'attached' });
        await this.forgotPassword_link.click();
    }

    async Login(username: string, password: string) {
        await this.EnterUsername(username);
        await this.EnterPassword(password);
        await this.PressLogin();
    }
}
