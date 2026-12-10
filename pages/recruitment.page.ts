import { type Locator, type Page } from '@playwright/test';
import { ELEMENT_TIMEOUT } from '../resources/timeouts';

export class RecruitmentPage {
    readonly page: Page;
    readonly tabItem_item: Locator;
    readonly dropdown_option: Locator;
    readonly header_txt: Locator;
    readonly add_button: Locator;
    readonly job_title_dropdown: Locator;
    readonly vacancy_dropdown: Locator;
    readonly hiring_manager_dropdown: Locator;
    readonly status_dropdown: Locator;
    readonly search_button: Locator;
    readonly reset_button: Locator;
    readonly table_rows: Locator;
    readonly records_found_txt: Locator;
    readonly vacancy_name_field: Locator;
    readonly add_job_title_dropdown: Locator;
    readonly hiring_manager_field: Locator;
    readonly save_button: Locator;
    readonly confirm_delete_button: Locator;
    readonly toast: Locator;

    constructor(page: Page) {
        this.page = page;
        this.tabItem_item = page.locator('.oxd-topbar-body-nav-tab');
        this.dropdown_option = page.locator('.oxd-select-dropdown .oxd-select-option');
        this.header_txt = page.getByRole('heading', { name: 'Vacancies' });
        this.add_button = page.getByRole('button', { name: 'Add' });
        this.job_title_dropdown = page.locator('.oxd-table-filter .oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Job Title$/ }) })
            .locator('.oxd-select-text');
        this.vacancy_dropdown = page.locator('.oxd-table-filter .oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Vacancy$/ }) })
            .locator('.oxd-select-text');
        this.hiring_manager_dropdown = page.locator('.oxd-table-filter .oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Hiring Manager$/ }) })
            .locator('.oxd-select-text');
        this.status_dropdown = page.locator('.oxd-table-filter .oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Status$/ }) })
            .locator('.oxd-select-text');
        this.search_button = page.getByRole('button', { name: 'Search' });
        this.reset_button = page.getByRole('button', { name: 'Reset' });
        this.table_rows = page.locator('.oxd-table-body .oxd-table-card');
        this.records_found_txt = page.locator('.orangehrm-horizontal-padding .oxd-text--span').first();
        this.vacancy_name_field = page.locator('.oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Vacancy Name$/ }) })
            .locator('input');
        this.add_job_title_dropdown = page.locator('.oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Job Title$/ }) })
            .locator('.oxd-select-text');
        this.hiring_manager_field = page.locator('.oxd-input-group')
            .filter({ has: page.locator('.oxd-label', { hasText: /^Hiring Manager$/ }) })
            .locator('input');
        this.save_button = page.getByRole('button', { name: 'Save' });
        this.confirm_delete_button = page.getByRole('button', { name: 'Yes, Delete' });
        this.toast = page.locator('.oxd-toast');
    }

    vacancyRow(vacancyName: string): Locator {
        return this.table_rows.filter({ hasText: vacancyName });
    }

    async OpenTabItem(tabItem: string) {
        await this.tabItem_item.filter({ hasText: tabItem }).click();
    }

    private async selectDropdownOption(dropdown: Locator, value: string) {
        await dropdown.click();
        await this.dropdown_option.getByText(value, { exact: true }).click();
    }

    async SelectJobTitle(jobTitle: string) {
        await this.selectDropdownOption(this.job_title_dropdown, jobTitle);
    }

    async SelectVacancy(vacancy: string) {
        await this.selectDropdownOption(this.vacancy_dropdown, vacancy);
    }

    async SelectStatus(status: string) {
        await this.selectDropdownOption(this.status_dropdown, status);
    }

    async PressSearch() {
        await this.search_button.click();
        await this.page.waitForLoadState('networkidle');
    }

    async PressReset() {
        await this.reset_button.click();
        await this.page.waitForLoadState('networkidle');
    }

    async PressAddVacancy() {
        await this.add_button.click();
    }

    async EnterVacancyName(name: string) {
        await this.vacancy_name_field.fill(name);
    }

    async SelectAddJobTitle(jobTitle: string) {
        await this.selectDropdownOption(this.add_job_title_dropdown, jobTitle);
    }

    async SelectFirstAvailableJobTitle(): Promise<string> {
        await this.add_job_title_dropdown.click();
        const option = this.dropdown_option.nth(1);
        const jobTitle = (await option.innerText()).trim();
        await option.click();
        return jobTitle;
    }

    async EnterHiringManager(hint: string) {
        await this.hiring_manager_field.click();
        await this.hiring_manager_field.fill(hint);
        const option = this.page.locator('.oxd-autocomplete-dropdown .oxd-autocomplete-option')
            .filter({ hasNotText: 'Searching' })
            .filter({ hasNotText: 'No Records Found' })
            .first();
        await option.waitFor({ state: 'visible', timeout: ELEMENT_TIMEOUT });
        await option.click();
    }

    async PressSave() {
        await this.save_button.click();
    }

    async DeleteVacancy(vacancyName: string) {
        await this.vacancyRow(vacancyName).locator('.bi-trash').click();
        await this.confirm_delete_button.click();
    }
}
