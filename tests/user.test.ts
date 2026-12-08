import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/dashboard.page'
import { AdminPage } from '../pages/admin.page'
import { AddUserPage } from '../pages/add-user.page'
import env from '../resources/env.json'
import userInfo from '../resources/test-data/user-info.json'

test('add, edit and delete user', async ({ page }) => {
    const dashboardPage = new DashboardPage(page);
    const adminPage = new AdminPage(page);
    const addUserPage = new AddUserPage(page);
    const username = `${userInfo.username}${Date.now()}`;

    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('Admin');
    await adminPage.OpenTabItem('User Management');
    await adminPage.OpenDropDownItem('User');
    await expect(adminPage.header_txt).toBeVisible();
    await adminPage.PressAddUserButton();

    await addUserPage.SelectUserRole(userInfo.initialRole);
    await addUserPage.EnterEmployeeName(userInfo.employeeHint);
    await addUserPage.SelectStatus(userInfo.initialStatus);
    await addUserPage.EnterUsername(username);
    await addUserPage.EnterPassword(userInfo.password);
    await addUserPage.EnterConfirmPassword(userInfo.password);
    await addUserPage.PressSave();
    await expect(adminPage.toast).toContainText('Successfully Saved');
    await expect(adminPage.header_txt).toBeVisible();

    await adminPage.SearchByUsername(username);
    const createdRow = adminPage.userRow(username);
    await expect(createdRow).toBeVisible();
    await expect(createdRow).toContainText(userInfo.initialRole);
    await expect(createdRow).toContainText(userInfo.employeeName);
    await expect(createdRow).toContainText(userInfo.initialStatus);

    await adminPage.EditUser(username);
    await addUserPage.SelectStatus(userInfo.updatedStatus);
    await addUserPage.PressSave();
    await expect(adminPage.toast).toContainText('Successfully Updated');

    await adminPage.SearchByUsername(username);
    const updatedRow = adminPage.userRow(username);
    await expect(updatedRow).toBeVisible();
    await expect(updatedRow).toContainText(userInfo.updatedStatus);

    await adminPage.DeleteUser(username);
    await expect(adminPage.toast).toContainText('Successfully Deleted');

    await adminPage.SearchByUsername(username);
    await expect(adminPage.userRow(username)).toHaveCount(0);
});
