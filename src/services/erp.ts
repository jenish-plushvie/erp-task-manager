// import { ERPTask } from "../models/task";
// import { AuthService } from "./auth";
// import { TaskFilters } from "../models/filter";

// export class ERPService {
//   constructor(private auth: AuthService) {}

//   private filters: TaskFilters = {
//     status: "",
//     project: "",
//     due: "",
//   };

//   setFilters(filters: TaskFilters) {
//     this.filters = filters;
//   }

//   getFilters(): TaskFilters {
//     return this.filters;
//   }

//   async request(path: string, options: RequestInit = {}) {
//     const creds = await this.auth.getCredentials();

//     if (!creds.url || !creds.apiKey || !creds.apiSecret) {
//       throw new Error("Not connected to ERPNext");
//     }

//     const response = await fetch(`${creds.url}${path}`, {
//       ...options,
//       headers: {
//         Authorization: `token ${creds.apiKey}:${creds.apiSecret}`,
//         "Content-Type": "application/json",
//         ...(options.headers || {}),
//       },
//     });

//     if (!response.ok) {
//       throw new Error(`ERPNext Error (${response.status})`);
//     }

//     return response;
//   }

//   async testConnection() {
//     return this.request("/api/method/dev_tasks?action=login");
//   }

//   async getCurrentUser() {
//     const response = await this.request("/api/method/dev_tasks?action=login");

//     const data = await response.json();
//     //@ts-ignore
//     return data.message;
//   }

//   async getTasks(): Promise<ERPTask[]> {
//     const params = new URLSearchParams();

//     if (this.filters.status) {
//       params.append("status", this.filters.status);
//     }

//     if (this.filters.project) {
//       params.append("project", this.filters.project);
//     }

//     if (this.filters.due) {
//       params.append("due", this.filters.due);
//     }

//     const response = await this.request(
//       `/api/method/dev_tasks?action=list&${params.toString()}`,
//     );

//     const data = await response.json();
//     //@ts-ignore
//     return data.message as ERPTask[];
//   }

//   async getTaskDetails(task: string) {
//     const response = await this.request(
//       `/api/method/dev_tasks?action=detail&task=${encodeURIComponent(task)}`,
//     );

//     const data = await response.json();
//     //@ts-ignore
//     return data.message;
//   }

//   async updateTask(task: string, status: string) {
//     const response = await this.request("/api/method/dev_tasks?action=update", {
//       method: "POST",
//       body: JSON.stringify({
//         task,
//         status,
//       }),
//     });

//     const data = await response.json();
//     //@ts-ignore
//     return data.message;
//   }

//   async getFilterOptions() {
//     const response = await this.request("/api/method/dev_tasks?action=filters");

//     const data = await response.json();
//     //@ts-ignore
//     return data.message as {
//       projects: string[];
//       statuses: string[];
//     };
//   }
// }

import { ERPTask } from "../models/task";
import { TaskResponse } from "../models/taskResponse";
import { TaskFilters } from "../models/filter";
import { AuthService } from "./auth";

export class ERPService {
  constructor(private auth: AuthService) {}

  private filters: TaskFilters = {
    status: "",
    project: "",
    due: "",
  };

  setFilters(filters: TaskFilters) {
    this.filters = filters;
  }

  getFilters() {
    return this.filters;
  }

  async request(path: string, options: RequestInit = {}) {
    const creds = await this.auth.getCredentials();

    if (!creds.url || !creds.apiKey || !creds.apiSecret) {
      throw new Error("Not connected to ERPNext");
    }

    const response = await fetch(`${creds.url}${path}`, {
      ...options,
      headers: {
        Authorization: `token ${creds.apiKey}:${creds.apiSecret}`,
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });

    if (!response.ok) {
      throw new Error(`ERPNext Error (${response.status})`);
    }

    return response;
  }

  async testConnection() {
    return this.request("/api/method/dev_tasks?action=login");
  }

  async getTasks(): Promise<TaskResponse> {
    const params = new URLSearchParams();

    if (this.filters.status) {
      params.append("status", this.filters.status);
    }

    if (this.filters.project) {
      params.append("project", this.filters.project);
    }

    if (this.filters.due) {
      params.append("due", this.filters.due);
    }

    const response = await this.request(
      `/api/method/dev_tasks?action=list&${params.toString()}`,
    );

    const data = await response.json();
    //@ts-ignore
    return data.message;
  }

  async getCurrentUser() {
    const data = await this.getTasks();

    return data.user;
  }

  async getTaskDetails(task: string) {
    const response = await this.request(
      `/api/method/dev_tasks?action=detail&task=${encodeURIComponent(task)}`,
    );

    const data = await response.json();
    //@ts-ignore
    return data.message;
  }

  async updateTask(task: string, status: string) {
    const response = await this.request("/api/method/dev_tasks?action=update", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        task,
        status,
      }).toString(),
    });

    const data = await response.json();
    //@ts-ignore
    return data.message;
  }

  async getFilterOptions() {
    const data = await this.getTasks();
    return data.filters;
  }
}
