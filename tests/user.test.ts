import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/dashboard.page'
import { AdminPage } from '../pages/admin.page'
import { AddUserPage } from '../pages/add-user.page'
import { PIMPage } from '../pages/pim.page'
import { AddEmployeePage } from '../pages/add-employee.page'
import env from '../resources/env.json'
import userInfo from '../resources/test-data/user-info.json'
import { TEST_TIMEOUT } from '../resources/timeouts'

test('add, edit and delete user', async ({ page }) => {
    test.setTimeout(TEST_TIMEOUT);

    const dashboardPage = new DashboardPage(page);
    const adminPage = new AdminPage(page);
    const addUserPage = new AddUserPage(page);
    const pimPage = new PIMPage(page);
    const addEmployeePage = new AddEmployeePage(page);

    const suffix = Date.now();
    const username = `${userInfo.username}${suffix}`;
    const firstName = `${userInfo.firstName}${suffix}`;
    const employeeListName = `${firstName} ${userInfo.lastName}`;

    await page.goto(env.url);

    await dashboardPage.OpenMenuItem('PIM');
    await pimPage.PressAddEmployee();
    await addEmployeePage.EnterFirstName(firstName);
    await addEmployeePage.EnterMiddleName(userInfo.middleName);
    await addEmployeePage.EnterLastName(userInfo.lastName);
    await addEmployeePage.PressSaveButton();
    await expect(pimPage.toast).toContainText('Successfully Saved');

    await dashboardPage.OpenMenuItem('Admin');
    await adminPage.OpenTabItem('User Management');
    await adminPage.OpenDropDownItem('User');
    await expect(adminPage.header_txt).toBeVisible();
    await adminPage.PressAddUserButton();

    await addUserPage.SelectUserRole(userInfo.initialRole);
    await addUserPage.EnterEmployeeName(firstName);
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
    await expect(createdRow).toContainText(employeeListName);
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
