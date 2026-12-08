import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { DashboardPage } from '../pages/dashboard.page';
import env from '../resources/env.json';
// @ts-ignore
import path from 'path';

// @ts-ignore
const authFile = path.resolve(process.cwd(), 'playwright/.auth/user.json');

setup('authenticate', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.GoTo(env.url);
    await loginPage.Login(env.username, env.password);

    await expect(dashboardPage.dashboard_header).toBeVisible();

    await page.context().storageState({ path: authFile });
});
