import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/dashboard.page'
import { RecruitmentPage } from '../pages/recruitment.page'
import env from '../resources/env.json'
import vacancySearch from '../resources/test-data/vacancy-search.json'

test('search vacancies by filters', async ({ page }) => {
    test.setTimeout(90_000);

    const dashboardPage = new DashboardPage(page);
    const recruitmentPage = new RecruitmentPage(page);
    const vacancyName = `${vacancySearch.vacancyPrefix}_${Date.now()}`;

    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('Recruitment');
    await recruitmentPage.OpenTabItem('Vacancies');
    await expect(recruitmentPage.header_txt).toBeVisible();

    await recruitmentPage.PressAddVacancy();
    await recruitmentPage.EnterVacancyName(vacancyName);
    const jobTitle = await recruitmentPage.SelectFirstAvailableJobTitle();
    await recruitmentPage.EnterHiringManager(vacancySearch.hiringManagerHint);
    await recruitmentPage.PressSave();
    await expect(page.getByRole('heading', { name: 'Edit Vacancy' })).toBeVisible({ timeout: 15_000 });

    await recruitmentPage.OpenTabItem('Vacancies');
    await expect(recruitmentPage.header_txt).toBeVisible();

    await recruitmentPage.SelectVacancy(vacancyName);
    await recruitmentPage.SelectStatus(vacancySearch.status);
    await recruitmentPage.PressSearch();

    await expect(recruitmentPage.records_found_txt).toContainText('Record');
    const resultRows = recruitmentPage.vacancyRow(vacancyName);
    await expect(resultRows).toHaveCount(1);
    await expect(resultRows.first()).toContainText(vacancyName);
    await expect(resultRows.first()).toContainText(jobTitle);
    await expect(resultRows.first()).toContainText(vacancySearch.status);
});

