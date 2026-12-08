import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page'
import { DashboardPage } from '../pages/dashboard.page'
import credentials from '../resources/credentials.json'

test('valid login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.goto();
    await loginPage.page.waitForLoadState();
    await loginPage.Login(credentials.username, credentials.password);

    await dashboardPage.page.waitForLoadState();
    await expect(dashboardPage.dashboard_img).toBeVisible();
});