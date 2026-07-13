import { ERPTask } from "./task";

export interface TaskResponse {
  user: {
    user: string;
    full_name: string;
  };

  tasks: ERPTask[];

  filters: {
    projects: string[];
    statuses: string[];
  };
}