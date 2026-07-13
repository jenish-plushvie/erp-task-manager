// import * as vscode from "vscode";
// import { AuthService } from "../services/auth";
// import { ERPService } from "../services/erp";
// import { ERPTask } from "../models/task";

// export class TaskItem extends vscode.TreeItem {
//   constructor(
//     public readonly label: string,

//     public readonly collapsibleState: vscode.TreeItemCollapsibleState,

//     public readonly contextValue?: string,

//     public readonly taskName?: string,
//   ) {
//     super(label, collapsibleState);
//   }
// }

// export class TaskProvider implements vscode.TreeDataProvider<TaskItem> {
//   private _onDidChangeTreeData = new vscode.EventEmitter<
//     TaskItem | undefined | void
//   >();

//   readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

//   constructor(
//     private auth: AuthService,
//     private erp: ERPService,
//   ) {}

//   async refresh() {
//     this._onDidChangeTreeData.fire();
//   }

//   getTreeItem(element: TaskItem): vscode.TreeItem {
//     return element;
//   }

//   async getChildren(element?: TaskItem): Promise<TaskItem[]> {
//     // -------------------------------
//     // Root Level
//     // -------------------------------
//     if (!element) {
//       const loggedIn = await this.auth.isLoggedIn();

//       if (!loggedIn) {
//         const connect = new TaskItem(
//           "🔐 Connect to ERPNext",
//           vscode.TreeItemCollapsibleState.None,
//           "connect",
//         );

//         connect.command = {
//           command: "erp-task-manager.login",
//           title: "Connect",
//         };

//         return [connect];
//       }

//       const user = await this.erp.getCurrentUser();
//       const tasks = await this.erp.getTasks();

//       const statuses = [...new Set(tasks?.map((t) => t?.status))];

//       const rootItems: TaskItem[] = [];

//       rootItems.push(
//         new TaskItem(
//           `👤 ${user.full_name}`,
//           vscode.TreeItemCollapsibleState.None,
//           "user",
//         ),
//       );

//       for (const status of statuses) {
//         const count = tasks.filter((t) => t.status === status).length;

//         rootItems.push(
//           new TaskItem(
//             `${status} (${count})`,
//             vscode.TreeItemCollapsibleState.Collapsed,
//             status,
//           ),
//         );
//       }

//       return rootItems;
//     }

//     // -------------------------------
//     // Status Children
//     // -------------------------------

//     if (element.contextValue === "user") {
//       return [];
//     }

//     const tasks: ERPTask[] = await this.erp.getTasks();

//     const status = element.contextValue!;

//     return tasks
//       ?.filter((t) => t.status === status)
//       ?.map((task) => {
//         const item = new TaskItem(
//           `${task?.name} - ${task?.subject}`,
//           vscode.TreeItemCollapsibleState.None,
//           "task",
//           task?.name,
//         );

//         item.description = task.priority;

//         item.tooltip = `Due: ${task.exp_end_date ?? "-"}`;
//         item.iconPath = new vscode.ThemeIcon("tasklist");
//         item.command = {
//           command: "erp-task-manager.openTask",
//           title: "Open Task",
//           arguments: [task.name],
//         };

//         return item;
//       });
//   }
// }

import * as vscode from "vscode";
import { AuthService } from "../services/auth";
import { ERPService } from "../services/erp";
import { ERPTask } from "../models/task";

export class TaskItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly contextValue?: string,
    public readonly taskName?: string,
  ) {
    super(label, collapsibleState);
  }
}

export class TaskProvider implements vscode.TreeDataProvider<TaskItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<
    TaskItem | undefined | void
  >();

  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  constructor(
    private auth: AuthService,
    private erp: ERPService,
  ) {}

  refresh() {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: TaskItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: TaskItem): Promise<TaskItem[]> {
    // =====================================================
    // ROOT
    // =====================================================

    if (!element) {
      const loggedIn = await this.auth.isLoggedIn();

      if (!loggedIn) {
        const connect = new TaskItem(
          "🔐 Connect to ERPNext",
          vscode.TreeItemCollapsibleState.None,
          "connect",
        );

        connect.command = {
          command: "erp-task-manager.login",
          title: "Connect",
        };

        return [connect];
      }

      const data = await this.erp.getTasks();

      const user = data.user;
      const tasks = data.tasks;

      const statuses = data.filters.statuses;

      const rootItems: TaskItem[] = [];

      rootItems.push(
        new TaskItem(
          `👤 ${user.full_name}`,
          vscode.TreeItemCollapsibleState.None,
          "user",
        ),
      );

      for (const status of statuses) {
        const count = tasks.filter((t) => t.status === status).length;

        rootItems.push(
          new TaskItem(
            `${status} (${count})`,
            vscode.TreeItemCollapsibleState.Collapsed,
            status,
          ),
        );
      }

      return rootItems;
    }

    // =====================================================
    // USER NODE
    // =====================================================

    if (element.contextValue === "user") {
      return [];
    }

    // =====================================================
    // TASKS
    // =====================================================

    const data = await this.erp.getTasks();

    const tasks = data.tasks;

    const status = element.contextValue!;

    return tasks
      .filter((t) => t.status === status)
      .map((task) => {
        const item = new TaskItem(
          `${task.name} - ${task.subject}`,
          vscode.TreeItemCollapsibleState.None,
          "task",
          task.name,
        );

        item.description = task.priority;

        item.tooltip = `Priority : ${task.priority}
Project : ${task.project ?? "-"}
Due : ${task.exp_end_date ?? "-"}`;

        item.iconPath = new vscode.ThemeIcon("tasklist");

        item.command = {
          command: "erp-task-manager.openTask",
          title: "Open Task",
          arguments: [task.name],
        };

        return item;
      });
  }
}
