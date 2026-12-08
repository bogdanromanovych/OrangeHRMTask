import { type Locator, type Page } from '@playwright/test';

export class MyInfoPage {
    readonly page: Page;
    readonly addAttachment_button: Locator;

    constructor(page: Page) {
        this.page = page;
        this.addAttachment_button = page.locator('div.orangehrm-horizontal-padding.orangehrm-vertical-padding > div > button');

    }
}