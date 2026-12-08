import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page'
import { DashboardPage } from '../pages/dashboard.page'

import env from '../resources/env.json'

test('valid login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.GoTo(env.url)

    await loginPage.Login(env.username, env.password);
    await expect(dashboardPage.dashboard_header).toBeVisible();
});