import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page'
import { DashboardPage } from '../pages/dashboard.page'
import { ForgotPage } from '../pages/forgot.page'

import env from '../resources/env.json'
import invalidLoginData from '../resources/test-data/invalid-login.json'
import missingLoginData from '../resources/test-data/missing-login.json'

test('valid login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.GoTo(env.url)

    await loginPage.Login(env.username, env.password);
    await expect(dashboardPage.dashboard_header).toBeVisible();
});

for (const data of invalidLoginData) {
    test(`invalid login - ${data.case}`, async ({ page }) => {
        const loginPage = new LoginPage(page);

        await loginPage.GoTo(env.url);
        await loginPage.Login(data.username, data.password);
        await expect(loginPage.error_message).toHaveText(data.expectedError);
    });
}

for (const data of missingLoginData) {
    test(`missing login - ${data.case}`, async ({ page }) => {
        const loginPage = new LoginPage(page);

        await loginPage.GoTo(env.url);
        await loginPage.Login(data.username, data.password);
        await expect(loginPage.field_error_messages).toHaveCount(data.expectedNumberOfErrors);
    });
}

test('forgot password behavior', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const forgotpage = new ForgotPage(page);

    await loginPage.GoTo(env.url)

    await loginPage.PressForgotPassword();
    await forgotpage.EnterUsername(env.username);
    await forgotpage.PressConfirm()
    await expect(forgotpage.message_txt).toBeVisible();
});

test('forgot password return behaivor', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const forgotpage = new ForgotPage(page);

    await loginPage.GoTo(env.url)

    await loginPage.PressForgotPassword();
    await forgotpage.EnterUsername(env.username);
    await forgotpage.PressCancel()
    await expect(loginPage.username_field).toBeVisible();
});
