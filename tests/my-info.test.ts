import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { DashboardPage } from '../pages/dashboard.page'
import { MyInfoPage } from '../pages/my-info.page'
import env from '../resources/env.json'
import attachmentInfo from '../resources/test-data/attachment-info.json'
import {TEST_TIMEOUT} from "../resources/timeouts";

let dashboardPage: DashboardPage;
let myInfoPage: MyInfoPage;
let description: string | undefined;
let attachmentCreated = false;

test('add and check attachment', async ({ page }) => {
    test.setTimeout(TEST_TIMEOUT);

    dashboardPage = new DashboardPage(page);
    myInfoPage = new MyInfoPage(page);
    description = `${attachmentInfo.description} ${Date.now()}`;
    attachmentCreated = false;
    const sourcePath = path.resolve(process.cwd(), 'resources/test-data', attachmentInfo.fileName);
    const sourceContent = fs.readFileSync(sourcePath);

    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('My Info');

    await myInfoPage.PressAddAttachmentButon();
    await myInfoPage.UploadFileFromTestData(attachmentInfo.fileName);
    await myInfoPage.EnterCommentToAttachment(description);
    await myInfoPage.PressSaveAttachmentButton();
    await expect(myInfoPage.toast).toContainText('Successfully Saved');
    attachmentCreated = true;

    const uploadedRow = myInfoPage.attachmentRow(attachmentInfo.fileName, description);
    await expect(uploadedRow).toBeVisible();
    await expect(uploadedRow).toContainText(attachmentInfo.fileName);
    await expect(uploadedRow).toContainText(description);

    const download = await myInfoPage.DownloadAttachment(attachmentInfo.fileName, description);
    expect(download.suggestedFilename()).toBe(attachmentInfo.fileName);
    const downloadedPath = await download.path();
    expect(downloadedPath).toBeTruthy();
    expect(fs.readFileSync(downloadedPath!)).toEqual(sourceContent);

    await myInfoPage.DeleteAttachment(attachmentInfo.fileName, description);
    await expect(myInfoPage.toast).toContainText('Successfully Deleted');
    await expect(myInfoPage.attachmentRow(attachmentInfo.fileName, description)).toHaveCount(0);
    attachmentCreated = false;
});

test.afterEach(async ({ page }) => {
    if (!attachmentCreated || !description) {
        return;
    }

    dashboardPage = new DashboardPage(page);
    myInfoPage = new MyInfoPage(page);

    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('My Info');
    await myInfoPage.DeleteAttachment(attachmentInfo.fileName, description);
    await expect(myInfoPage.toast).toContainText('Successfully Deleted');
    await expect(myInfoPage.attachmentRow(attachmentInfo.fileName, description)).toHaveCount(0);

    attachmentCreated = false;
    description = undefined;
});
