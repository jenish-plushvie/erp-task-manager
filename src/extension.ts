import * as vscode from "vscode";

import { TaskProvider } from "./providers/TaskProvider";
import { AuthService } from "./services/auth";
import { ERPService } from "./services/erp";
import { TaskDetailsPanel } from "./panels/TaskDetailsPanel";

export function activate(context: vscode.ExtensionContext) {
  console.log("ERP Task Manager Activated");

  const auth = new AuthService(context);
  const erp = new ERPService(auth);

  const provider = new TaskProvider(auth, erp);
  vscode.window.registerTreeDataProvider("taskView", provider);

  const loginCommand = vscode.commands.registerCommand(
    "erp-task-manager.login",
    async () => {
      const ok = await auth.login();

      if (!ok) {
        return;
      }

      try {
        const response = await erp.testConnection();

        if (!response.ok) {
          vscode.window.showErrorMessage("Unable to connect to ERPNext");
          return;
        }

        const data = await response.json();

        vscode.window.showInformationMessage(
          //@ts-ignore
          `Connected as ${data.message}`,
        );

        provider.refresh();
      } catch (err: any) {
        vscode.window.showErrorMessage(err.message);
      }
    },
  );

  const changeStatusCommand = vscode.commands.registerCommand(
    "erp-task-manager.changeStatus",
    async (task) => {
      const response = await erp.request("/api/method/get_task_status_list");

      const data = await response.json();
      //@ts-ignore
      const status = await vscode.window.showQuickPick(data.message, {
        placeHolder: `Update status for ${task.name}`,
      });

      if (!status) {
        return;
      }

      await erp.updateTask(task.name, status);

      vscode.window.showInformationMessage("Task Updated Successfully");

      provider.refresh();
    },
  );

  const refreshCommand = vscode.commands.registerCommand(
    "erp-task-manager.refresh",
    async () => {
      provider.refresh();

      vscode.window.showInformationMessage("Tasks refreshed");
    },
  );

  const openTaskCommand = vscode.commands.registerCommand(
    "erp-task-manager.openTask",
    async (taskName: string) => {
      await TaskDetailsPanel.show(
        context.extensionUri,
        erp,
        provider,
        taskName,
      );
    },
  );

  const filterCommand = vscode.commands.registerCommand(
    "erp-task-manager.filters",
    async () => {
      const choice = await vscode.window.showQuickPick(
        ["Status", "Project", "Due Date", "Clear Filters"],
        {
          placeHolder: "Choose Filter",
        },
      );

      if (!choice) {
        return;
      }

      const filters = erp.getFilters();

      // Get latest filter options from ERPNext
      const options = await erp.getFilterOptions();

      switch (choice) {
        // -----------------------
        // STATUS
        // -----------------------
        case "Status": {
          const status = await vscode.window.showQuickPick(
            ["All Statuses", ...options.statuses],
            {
              placeHolder: "Select Status",
            },
          );

          if (!status) {
            return;
          }

          filters.status = status === "All Statuses" ? "" : status;

          break;
        }

        // -----------------------
        // PROJECT
        // -----------------------
        case "Project": {
          const project = await vscode.window.showQuickPick(
            ["All Projects", ...options.projects],
            {
              placeHolder: "Select Project",
            },
          );

          if (!project) {
            return;
          }

          filters.project = project === "All Projects" ? "" : project;

          break;
        }

        // -----------------------
        // DUE DATE
        // -----------------------
        case "Due Date": {
          const due = await vscode.window.showQuickPick(
            ["Any", "Today", "This Week", "Overdue"],
            {
              placeHolder: "Select Due Date",
            },
          );

          if (!due) {
            return;
          }

          filters.due = due === "Any" ? "" : due;

          break;
        }

        // -----------------------
        // CLEAR
        // -----------------------
        case "Clear Filters":
          filters.status = "";
          filters.project = "";
          filters.due = "";

          break;
      }

      erp.setFilters(filters);

      provider.refresh();

      vscode.window.showInformationMessage("Filters Applied");
    },
  );

  context.subscriptions.push(filterCommand);
  context.subscriptions.push(openTaskCommand);

  context.subscriptions.push(refreshCommand);

  context.subscriptions.push(changeStatusCommand);

  context.subscriptions.push(loginCommand);
}

export function deactivate() {}
