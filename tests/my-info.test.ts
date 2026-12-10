import { test, expect } from '@playwright/test';
//@ts-ignore
import fs from 'node:fs';
//@ts-ignore
import path from 'node:path';
import { DashboardPage } from '../pages/dashboard.page'
import { MyInfoPage } from '../pages/my-info.page'
import env from '../resources/env.json'
import attachmentInfo from '../resources/test-data/attachment-info.json'
import {TEST_TIMEOUT} from "../resources/timeouts";

test('add and check attachment', async ({ page }) => {
    test.setTimeout(TEST_TIMEOUT);

    const dashboardPage = new DashboardPage(page);
    const myInfoPage = new MyInfoPage(page);
    const description = `${attachmentInfo.description} ${Date.now()}`;
    //@ts-ignore
    const sourcePath = path.resolve(process.cwd(), 'resources/test-data', attachmentInfo.fileName);
    const sourceContent = fs.readFileSync(sourcePath);

    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('My Info');

    await myInfoPage.PressAddAttachmentButon();
    await myInfoPage.UploadFileFromTestData(attachmentInfo.fileName);
    await myInfoPage.EnterCommentToAttachment(description);
    await myInfoPage.PressSaveAttachmentButton();
    await expect(myInfoPage.toast).toContainText('Successfully Saved');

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
});
