import { Locator, type Page } from '@playwright/test';

export class ForgotPage {
    readonly page: Page;
    readonly username_field: Locator;
    readonly cancel_button: Locator;
    readonly confirm_button: Locator;
    readonly message_txt: Locator;

    constructor(page: Page) {
        this.page = page;
        this.username_field = page.locator('input[name="username"]');
        this.cancel_button = page.locator('.orangehrm-forgot-password-button-container');
        this.confirm_button = page.locator('button[type="submit"]');
        this.message_txt = page.getByText('Reset password link was not sent', { exact: true });
    }

    async EnterUsername(username: string): Promise<void> {
        await this.username_field.fill(username);
    }

    async PressCancel(){
        await this.cancel_button.click();
    }

    async PressConfirm(){
        await this.confirm_button.click();
    }
}