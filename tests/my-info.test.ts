import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/dashboard.page'
import env from '../resources/env.json'

test('add and check attachment', async ({ page }) => {
    const dashboardPage = new DashboardPage(page);

    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('My Info');
})