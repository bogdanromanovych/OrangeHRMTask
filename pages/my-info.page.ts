import { type Locator, type Page, type Download } from '@playwright/test';
//@ts-ignore
import path from 'node:path';

export class MyInfoPage {
    readonly page: Page;
    readonly attachment_section: Locator;
    readonly addAttachment_button: Locator;
    readonly uploadFile_button: Locator;
    readonly comment_textarea: Locator;
    readonly submitAttachment_button: Locator;
    readonly table_rows: Locator;
    readonly confirm_delete_button: Locator;
    readonly toast: Locator;

    constructor(page: Page) {
        this.page = page;
        this.attachment_section = page.locator('.orangehrm-attachment');
        this.addAttachment_button = this.attachment_section.getByRole('button', { name: 'Add' });
        this.uploadFile_button = this.attachment_section.locator('.oxd-file-input');
        this.comment_textarea = this.attachment_section.locator('textarea[placeholder="Type comment here"]');
        this.submitAttachment_button = this.attachment_section.locator('button[type="submit"]');
        this.table_rows = this.attachment_section.locator('.oxd-table-body .oxd-table-card');
        this.confirm_delete_button = page.getByRole('button', { name: 'Yes, Delete' });
        this.toast = page.locator('.oxd-toast');
    }

    attachmentRow(fileName: string, description?: string): Locator {
        let row = this.table_rows.filter({ hasText: fileName });
        if (description) {
            row = row.filter({ hasText: description });
        }
        return row;
    }

    async PressAddAttachmentButon() {
        await this.addAttachment_button.scrollIntoViewIfNeeded();
        await this.addAttachment_button.click();
    }

    async UploadFileFromTestData(fileName: string) {
        //@ts-ignore
        const filePath = path.resolve(process.cwd(), 'resources/test-data', fileName);
        await this.uploadFile_button.setInputFiles(filePath);
    }

    async EnterCommentToAttachment(commentText: string) {
        await this.comment_textarea.fill(commentText);
    }

    async PressSaveAttachmentButton() {
        await this.submitAttachment_button.click();
    }

    async DownloadAttachment(fileName: string, description?: string): Promise<Download> {
        const [download] = await Promise.all([
            this.page.waitForEvent('download'),
            this.attachmentRow(fileName, description).locator('.bi-download').click(),
        ]);
        return download;
    }

    async DeleteAttachment(fileName: string, description?: string) {
        await this.attachmentRow(fileName, description).locator('.bi-trash').click();
        await this.confirm_delete_button.click();
    }
}
