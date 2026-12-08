import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page'
import { DashboardPage } from '../pages/dashboard.page'
import credantials from '../resources/credentials.json'

test('Validate Login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.goto()
    await loginPage.Login(credantials.username, credantials.password);
    expect('TestUser user').toEqual(dashboardPage.GetUsername())
});