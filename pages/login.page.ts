import { type Locator, type Page } from '@playwright/test';

export class LoginPage {
    readonly page: Page;
    readonly username_field: Locator;
    readonly password_field: Locator;
    readonly login_buton: Locator;
    readonly forgotPassword_link: Locator;

    constructor(page: Page) {
        this.page = page;
        this.username_field = page.locator('input[name="username"]');
        this.password_field = page.locator('input[name="password"]');
        this.login_buton = page.locator('button[type="submit"]');
        this.forgotPassword_link = page.locator('div[class="orangehrm-login-forgot"]');
    }

    async goto() {
        await this.page.goto('https://opensource-demo.orangehrmlive.com/');
    }

    async EnterUsername(username: string) {
        await this.username_field.fill(username);
    }

    async EnterPassword(password: string) {
        await this.password_field.fill(password);
    }

    async PressLogin() {
        await this.login_buton.click();
    }

    async PressForgotPassword() {
        await this.forgotPassword_link.click();
    }

    async Login(username: string, password: string) {
        this.EnterUsername(username);
        this.EnterPassword(password);
        this.PressLogin();
    }
}