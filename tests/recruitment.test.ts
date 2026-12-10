import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/dashboard.page'
import { RecruitmentPage } from '../pages/recruitment.page'
import env from '../resources/env.json'
import vacancySearch from '../resources/test-data/vacancy-search.json'
import { ELEMENT_TIMEOUT, TEST_TIMEOUT } from '../resources/timeouts'

let vacancyName: string | undefined;
let jobTitle: string | undefined;
let vacancyCreated = false;
let dashboardPage: DashboardPage;
let recruitmentPage: RecruitmentPage;

test.beforeEach(async ({ page }) => {
    test.setTimeout(TEST_TIMEOUT);

    dashboardPage = new DashboardPage(page);
    recruitmentPage = new RecruitmentPage(page);
    vacancyName = `${vacancySearch.vacancyPrefix}_${Date.now()}`;
    vacancyCreated = false;

    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('Recruitment');
    await recruitmentPage.OpenTabItem('Vacancies');
    await expect(recruitmentPage.header_txt).toBeVisible();

    await recruitmentPage.PressAddVacancy();
    await recruitmentPage.EnterVacancyName(vacancyName);
    jobTitle = await recruitmentPage.SelectFirstAvailableJobTitle();
    await recruitmentPage.EnterHiringManager(vacancySearch.hiringManagerHint);
    await recruitmentPage.PressSave();
    await expect(page.getByRole('heading', { name: 'Edit Vacancy' })).toBeVisible({ timeout: ELEMENT_TIMEOUT });
    vacancyCreated = true;
});

test('search vacancies by job title', async () => {
    await recruitmentPage.OpenTabItem('Vacancies');
    await expect(recruitmentPage.header_txt).toBeVisible();

    await recruitmentPage.SelectJobTitle(jobTitle!);
    await recruitmentPage.PressSearch();

    await expect(recruitmentPage.records_found_txt).toContainText('Record');
    const resultRows = recruitmentPage.vacancyRow(vacancyName!);
    await expect(resultRows).toHaveCount(1);
    await expect(resultRows.first()).toContainText(vacancyName!);
    await expect(resultRows.first()).toContainText(jobTitle!);
});

test('search vacancies by vacancy name', async () => {
    await recruitmentPage.OpenTabItem('Vacancies');
    await expect(recruitmentPage.header_txt).toBeVisible();

    await recruitmentPage.SelectVacancy(vacancyName!);
    await recruitmentPage.PressSearch();

    await expect(recruitmentPage.records_found_txt).toContainText('Record');
    const resultRows = recruitmentPage.vacancyRow(vacancyName!);
    await expect(resultRows).toHaveCount(1);
    await expect(resultRows.first()).toContainText(vacancyName!);
});

test('search vacancies by status', async () => {
    await recruitmentPage.OpenTabItem('Vacancies');
    await expect(recruitmentPage.header_txt).toBeVisible();

    await recruitmentPage.SelectStatus(vacancySearch.status);
    await recruitmentPage.PressSearch();

    await expect(recruitmentPage.records_found_txt).toContainText('Record');
    const resultRows = recruitmentPage.vacancyRow(vacancyName!);
    await expect(resultRows).toHaveCount(1);
    await expect(resultRows.first()).toContainText(vacancyName!);
    await expect(resultRows.first()).toContainText(vacancySearch.status);
});

test.afterEach(async ({ page }) => {
    if (!vacancyCreated || !vacancyName) {
        return;
    }
    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('Recruitment');
    await recruitmentPage.OpenTabItem('Vacancies');
    await expect(recruitmentPage.header_txt).toBeVisible();

    await recruitmentPage.PressReset();
    await recruitmentPage.SelectVacancy(vacancyName);
    await recruitmentPage.PressSearch();
    await recruitmentPage.DeleteVacancy(vacancyName);
    await expect(recruitmentPage.vacancyRow(vacancyName)).toHaveCount(0);

    vacancyCreated = false;
    vacancyName = undefined;
    jobTitle = undefined;
});