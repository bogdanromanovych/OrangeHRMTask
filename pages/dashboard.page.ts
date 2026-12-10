import {type Locator, type Page} from '@playwright/test';
import { ELEMENT_TIMEOUT } from '../resources/timeouts';

export class DashboardPage {
    readonly page: Page;
    readonly username_dropdown: Locator;
    readonly dashboard_header: Locator;
    readonly menuItem_item: Locator;
    readonly time_at_work_widget: Locator;
    readonly sub_unit_chart_widget: Locator;

    constructor(page: Page) {
        this.page = page;
        this.username_dropdown = page.locator('.oxd-userdropdown-name');
        this.dashboard_header = page.locator('*[class="oxd-topbar-header-breadcrumb"]');
        this.menuItem_item = page.locator('.oxd-main-menu-item');
        this.time_at_work_widget = page.locator('.oxd-sheet.orangehrm-dashboard-widget')
            .filter({ hasText: 'Time at Work' });
        this.sub_unit_chart_widget = page.locator('.oxd-sheet.orangehrm-dashboard-widget')
            .filter({ hasText: 'Employee Distribution by Sub Unit' });
    }

    async OpenMenuItem(menuItem: string): Promise<void> {
        await this.menuItem_item.filter({ hasText: menuItem }).click();
    }

    private async getCanvasInfo(widget: Locator) {
        const canvas = widget.locator('canvas').first();
        await canvas.waitFor({ state: 'visible' });
        return canvas.evaluate((el: HTMLCanvasElement) => ({
            width: el.width,
            height: el.height,
            clientWidth: el.clientWidth,
            clientHeight: el.clientHeight,
            hasDrawing: el.toDataURL().length > 1000,
        }));
    }

    async GetTimeAtWorkChartInfo() {
        const widget = this.time_at_work_widget;
        await widget.scrollIntoViewIfNeeded();

        const weekTexts = widget.locator('.orangehrm-attendance-card-summary-week .oxd-text');
        return {
            title: (await widget.locator('.orangehrm-dashboard-widget-name .oxd-text').innerText()).trim(),
            state: (await widget.locator('.orangehrm-attendance-card-state').innerText()).trim(),
            details: (await widget.locator('.orangehrm-attendance-card-details').innerText()).trim(),
            today: (await widget.locator('.orangehrm-attendance-card-bar .orangehrm-attendance-card-fulltime').innerText()).trim(),
            weekLabel: (await weekTexts.nth(0).innerText()).trim(),
            weekRange: (await weekTexts.nth(1).innerText()).trim(),
            weekTotal: (await widget.locator('.orangehrm-attendance-card-summary-total .orangehrm-attendance-card-fulltime').innerText()).trim(),
            chart: await this.getCanvasInfo(widget),
        };
    }

    async GetSubUnitDistributionChartInfo() {
        const widget = this.sub_unit_chart_widget;
        await widget.scrollIntoViewIfNeeded();

        const legendItems = widget.locator('.oxd-chart-legend li');
        await legendItems.first().waitFor({ state: 'visible', timeout: ELEMENT_TIMEOUT });
        const count = await legendItems.count();
        const legend = [];
        for (let i = 0; i < count; i++) {
            const item = legendItems.nth(i);
            legend.push({
                label: (await item.locator('.oxd-text').innerText()).trim(),
                color: await item.locator('.oxd-chart-legend-key').evaluate((el: HTMLElement) => el.style.backgroundColor),
            });
        }

        return {
            title: (await widget.locator('.orangehrm-dashboard-widget-name .oxd-text').innerText()).trim(),
            legend,
            chart: await this.getCanvasInfo(widget),
        };
    }
}
