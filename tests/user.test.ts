import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/dashboard.page'
import { AdminPage } from '../pages/admin.page'
import { AddUserPage } from '../pages/add-user.page'
import { PIMPage } from '../pages/pim.page'
import { AddEmployeePage } from '../pages/add-employee.page'
import env from '../resources/env.json'
import userInfo from '../resources/test-data/user-info.json'
import { TEST_TIMEOUT } from '../resources/timeouts'

let addUserPage: AddUserPage;
let adminPage: AdminPage;
let pimPage: PIMPage;
let addEmployeePage: AddEmployeePage;
let dashboardPage: DashboardPage;

let firstName: string | undefined;
let employeeListName: string | undefined;
let username: string | undefined;
let employeeCreated = false;
let userCreated = false;

async function openUserManagement() {
    await dashboardPage.OpenMenuItem('Admin');
    await adminPage.OpenTabItem('User Management');
    await adminPage.OpenDropDownItem('User');
    await expect(adminPage.header_txt).toBeVisible();
}

async function createUser(name: string) {
    await adminPage.PressAddUserButton();
    await addUserPage.SelectUserRole(userInfo.initialRole);
    await addUserPage.EnterEmployeeName(firstName!);
    await addUserPage.SelectStatus(userInfo.initialStatus);
    await addUserPage.EnterUsername(name);
    await addUserPage.EnterPassword(userInfo.password);
    await addUserPage.EnterConfirmPassword(userInfo.password);
    await addUserPage.PressSave();
    await expect(adminPage.toast).toContainText('Successfully Saved');
    await expect(adminPage.header_txt).toBeVisible();
    userCreated = true;
}

test.beforeEach(async ({ page }) => {
    test.setTimeout(TEST_TIMEOUT);

    dashboardPage = new DashboardPage(page);
    pimPage = new PIMPage(page);
    addEmployeePage = new AddEmployeePage(page);
    adminPage = new AdminPage(page);
    addUserPage = new AddUserPage(page);

    const employeeId = String(Date.now()).slice(-10);
    firstName = `${userInfo.firstName}${employeeId}`;
    employeeListName = `${firstName} ${userInfo.lastName}`;
    username = `${userInfo.username}${employeeId}`;
    employeeCreated = false;
    userCreated = false;

    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('PIM');
    await pimPage.PressAddEmployee();
    await addEmployeePage.EnterFirstName(firstName);
    await addEmployeePage.EnterMiddleName(userInfo.middleName);
    await addEmployeePage.EnterLastName(userInfo.lastName);
    await addEmployeePage.EnterEmployeeId(employeeId);
    await addEmployeePage.PressSaveButton();
    await expect(pimPage.toast).toContainText('Successfully Saved');
    employeeCreated = true;
});

test('add user', async () => {
    await openUserManagement();
    await createUser(username!);

    await adminPage.SearchByUsername(username!);
    const createdRow = adminPage.userRow(username!);
    await expect(createdRow).toBeVisible();
    await expect(createdRow).toContainText(userInfo.initialRole);
    await expect(createdRow).toContainText(employeeListName!);
    await expect(createdRow).toContainText(userInfo.initialStatus);
});

test('edit user', async () => {
    await openUserManagement();
    await createUser(username!);

    await adminPage.SearchByUsername(username!);
    await adminPage.EditUser(username!);
    await addUserPage.SelectStatus(userInfo.updatedStatus);
    await addUserPage.PressSave();
    await expect(adminPage.toast).toContainText('Successfully Updated');

    await adminPage.SearchByUsername(username!);
    const updatedRow = adminPage.userRow(username!);
    await expect(updatedRow).toBeVisible();
    await expect(updatedRow).toContainText(userInfo.updatedStatus);
});

test('delete user', async () => {
    await openUserManagement();
    await createUser(username!);

    await adminPage.SearchByUsername(username!);
    await adminPage.DeleteUser(username!);
    await expect(adminPage.toast).toContainText('Successfully Deleted');

    await adminPage.SearchByUsername(username!);
    await expect(adminPage.userRow(username!)).toHaveCount(0);
    userCreated = false;
});

test.afterEach(async ({ page }) => {
    if (userCreated && username) {
        await page.goto(env.url);
        await openUserManagement();
        await adminPage.SearchByUsername(username);
        if (await adminPage.userRow(username).count() > 0) {
            await adminPage.DeleteUser(username);
            await expect(adminPage.toast).toContainText('Successfully Deleted');
        }
        userCreated = false;
    }

    if (!employeeCreated || !firstName) {
        return;
    }

    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('PIM');
    await pimPage.OpenTabItem('Employee List');
    await pimPage.SearchByEmployeeName(firstName);
    await pimPage.DeleteEmployee(firstName);
    await expect(pimPage.toast).toContainText('Successfully Deleted');
    await expect(pimPage.employeeRow(firstName)).toHaveCount(0);

    employeeCreated = false;
    firstName = undefined;
    employeeListName = undefined;
    username = undefined;
});
