import { test, expect } from '@playwright/test';
import { startOfWeek, endOfWeek, format, addWeeks, subWeeks } from 'date-fns';
import { DashboardPage } from '../pages/dashboard.page'
import env from '../resources/env.json'
import {TEST_TIMEOUT} from "../resources/timeouts";

const weekStartsOnMonday = { weekStartsOn: 1 as const };

function weekRangeLabel(date: Date): string {
    const start = startOfWeek(date, weekStartsOnMonday);
    const end = endOfWeek(date, weekStartsOnMonday);
    return `${format(start, 'MMM dd')} - ${format(end, 'MMM dd')}`;
}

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
    const dashboardPage = new DashboardPage(page);

    await page.goto(env.url);
    await dashboardPage.OpenMenuItem('Dashboard');

    const info = await dashboardPage.GetSubUnitDistributionChartInfo();

    expect(info.title).toBe('Employee Distribution by Sub Unit');
    expect(info.legend.length).toBeGreaterThan(0);

    const labels = info.legend.map((item) => item.label);
    for (const item of info.legend) {
        expect(item.label.length).toBeGreaterThan(0);
        expect(item.color).toMatch(/^rgb\(/);
    }
    expect(new Set(labels).size).toBe(labels.length);

    expect(info.chart.clientWidth).toBeGreaterThan(0);
    expect(info.chart.clientHeight).toBeGreaterThan(0);
    expect(info.chart.hasDrawing).toBe(true);
});
