import { test, expect } from '@playwright/test';
import { startOfWeek, endOfWeek, format, addWeeks, subWeeks } from 'date-fns';
import { DashboardPage } from '../pages/dashboard.page'
import { OrangeHrmApi, type JobDetailsUpdate } from '../api/orangehrm.api'
import env from '../resources/env.json'
import {TEST_TIMEOUT} from "../resources/timeouts";

const weekStartsOnMonday = { weekStartsOn: 1 as const };

function weekRangeLabel(date: Date): string {
    const start = startOfWeek(date, weekStartsOnMonday);
    const end = endOfWeek(date, weekStartsOnMonday);
    return `${format(start, 'MMM dd')} - ${format(end, 'MMM dd')}`;
}

let api: OrangeHrmApi | undefined;
let updatedEmpNumber: number | undefined;
let restoreJobDetails: JobDetailsUpdate | undefined;

test.afterEach(async () => {
    if (!api || updatedEmpNumber == null || !restoreJobDetails) {
        return;
    }

    await api.updateEmployeeJobDetails(updatedEmpNumber, restoreJobDetails);
    updatedEmpNumber = undefined;
    restoreJobDetails = undefined;
});

test('check time at work chart', async ({ page }) => {
    test.setTimeout(TEST_TIMEOUT);

    const dashboardPage = new DashboardPage(page);

    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('Dashboard');

    const info = await dashboardPage.GetTimeAtWorkChartInfo();

    const workedHoursPattern = /(\d+)h\s+(\d+)m/;

    const today = new Date();
    const thisWeekRange = weekRangeLabel(today);
    const previousWeekRange = weekRangeLabel(subWeeks(today, 1));
    const nextWeekRange = weekRangeLabel(addWeeks(today, 1));

    expect(info.title).toBe('Time at Work');
    expect(info.state.length).toBeGreaterThan(0);
    expect(info.details).toContain(info.state);
    expect(info.today).toMatch(workedHoursPattern);
    expect(info.weekLabel).toBe('This Week');
    expect(info.weekRange).toBe(thisWeekRange);
    expect(info.weekRange).not.toBe(previousWeekRange);
    expect(info.weekRange).not.toBe(nextWeekRange);
    expect(info.weekTotal).toMatch(workedHoursPattern);

    expect(info.chart.clientWidth).toBeGreaterThan(0);
    expect(info.chart.clientHeight).toBeGreaterThan(0);
    expect(info.chart.hasDrawing).toBe(true);
});

test('check employee distribution by sub unit chart', async ({ page }) => {
    test.setTimeout(TEST_TIMEOUT);

    const dashboardPage = new DashboardPage(page);
    api = new OrangeHrmApi(page.context().request);

    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('Dashboard');

    const beforeInfo = await dashboardPage.GetSubUnitDistributionChartInfo();
    expect(beforeInfo.title).toBe('Employee Distribution by Sub Unit');
    expect(beforeInfo.legend.length).toBeGreaterThan(0);
    expect(beforeInfo.chart.hasDrawing).toBe(true);

    const beforeLabels = beforeInfo.legend.map((item) => item.label);
    expect(new Set(beforeLabels).size).toBe(beforeLabels.length);

    const distributionBefore = await api.getSubunitDistribution();
    const usedSubunitIds = new Set(distributionBefore.data.map((item) => item.subunit.id));
    const employee = await api.findEmployeeWithoutSubunit();
    const jobDetails = await api.getEmployeeJobDetails(employee.empNumber);
    const subunits = await api.getSubunits();
    const targetSubunit = subunits.find((subunit) => subunit.level > 0 && !usedSubunitIds.has(subunit.id));
    expect(targetSubunit, 'Expected a subunit that is not present on the chart').toBeTruthy();

    restoreJobDetails = api.jobDetailsToUpdate(jobDetails, jobDetails.subunit?.id ?? null);
    updatedEmpNumber = employee.empNumber;

    await api.updateEmployeeJobDetails(
        employee.empNumber,
        api.jobDetailsToUpdate(jobDetails, targetSubunit!.id),
    );

    await page.reload();
    await dashboardPage.OpenMenuItem('Dashboard');

    const afterInfo = await dashboardPage.GetSubUnitDistributionChartInfo();
    const afterLabels = afterInfo.legend.map((item) => item.label);
    const distributionAfter = await api.getSubunitDistribution();
    const isShownOnChart = distributionAfter.data.some(
        (item) => item.subunit.id === targetSubunit!.id,
    );

    expect(afterInfo.title).toBe('Employee Distribution by Sub Unit');
    if (isShownOnChart) {
        expect(afterLabels).toContain(targetSubunit!.name);
        expect(afterLabels).not.toEqual(beforeLabels);
    } else {
        expect(afterLabels).not.toContain(targetSubunit!.name);
        expect(distributionAfter.meta.otherEmployeeCount).toBeGreaterThan(0);
    }
    expect(afterInfo.chart.clientWidth).toBeGreaterThan(0);
    expect(afterInfo.chart.clientHeight).toBeGreaterThan(0);
    expect(afterInfo.chart.hasDrawing).toBe(true);

    for (const item of afterInfo.legend) {
        expect(item.label.length).toBeGreaterThan(0);
        expect(item.color).toMatch(/^rgb\(/);
    }
});
