import { type APIRequestContext, type APIResponse } from '@playwright/test';
import env from '../resources/env.json';

export type Employee = {
    empNumber: number;
    firstName: string;
    middleName: string;
    lastName: string;
    employeeId: string;
    subunit: {
        id: number | null;
        name: string | null;
    };
};

export type Subunit = {
    id: number;
    name: string;
    level: number;
};

export type JobDetails = {
    empNumber: number;
    joinedDate: string | null;
    jobTitle: { id: number | null };
    empStatus: { id: number | null };
    jobCategory: { id: number | null };
    subunit: { id: number | null; name: string | null };
    location: { id: number | null };
};

export type JobDetailsUpdate = {
    joinedDate?: string | null;
    jobTitleId?: number | null;
    empStatusId?: number | null;
    jobCategoryId?: number | null;
    subunitId?: number | null;
    locationId?: number | null;
};

export type SubunitDistributionItem = {
    subunit: { id: number; name: string };
    count: number;
};

export type SubunitDistribution = {
    data: SubunitDistributionItem[];
    meta: {
        otherEmployeeCount: number;
        unassignedEmployeeCount: number;
        totalSubunitCount: number;
    };
};

export class OrangeHrmApi {
    constructor(private readonly request: APIRequestContext) {}

    private apiUrl(path: string): string {
        const base = env.url.replace(/\/$/, '');
        return `${base}/web/index.php/api/v2${path}`;
    }

    private async json<T>(response: APIResponse): Promise<T> {
        if (!response.ok()) {
            throw new Error(`API ${response.status()}: ${await response.text()}`);
        }
        return response.json() as Promise<T>;
    }

    async getEmployees(limit = 50): Promise<Employee[]> {
        const response = await this.request.get(this.apiUrl('/pim/employees'), {
            params: { limit, model: 'detailed' },
        });
        const body = await this.json<{ data: Employee[] }>(response);
        return body.data;
    }

    async findEmployeeWithoutSubunit(): Promise<Employee> {
        const employees = await this.getEmployees(100);
        const employee = employees.find((item) => item.subunit?.id == null);
        if (!employee) {
            throw new Error('No employee without a subunit was found');
        }
        return employee;
    }

    async getEmployeeJobDetails(empNumber: number): Promise<JobDetails> {
        const response = await this.request.get(this.apiUrl(`/pim/employees/${empNumber}/job-details`));
        const body = await this.json<{ data: JobDetails }>(response);
        return body.data;
    }

    async updateEmployeeJobDetails(empNumber: number, update: JobDetailsUpdate): Promise<JobDetails> {
        const response = await this.request.put(this.apiUrl(`/pim/employees/${empNumber}/job-details`), {
            data: update,
            headers: { 'Content-Type': 'application/json' },
        });
        const body = await this.json<{ data: JobDetails }>(response);
        return body.data;
    }

    async getSubunits(): Promise<Subunit[]> {
        const response = await this.request.get(this.apiUrl('/admin/subunits'));
        const body = await this.json<{ data: Subunit[] }>(response);
        return body.data;
    }

    async getSubunitDistribution(): Promise<SubunitDistribution> {
        const response = await this.request.get(this.apiUrl('/dashboard/employees/subunit'));
        return this.json<SubunitDistribution>(response);
    }

    jobDetailsToUpdate(job: JobDetails, subunitId: number | null): JobDetailsUpdate {
        return {
            joinedDate: job.joinedDate,
            jobTitleId: job.jobTitle?.id ?? null,
            empStatusId: job.empStatus?.id ?? null,
            jobCategoryId: job.jobCategory?.id ?? null,
            locationId: job.location?.id ?? null,
            subunitId,
        };
    }
}
