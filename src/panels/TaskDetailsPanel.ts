import * as vscode from "vscode";
import { ERPService } from "../services/erp";
import { TaskProvider } from "../providers/TaskProvider";

export class TaskDetailsPanel {
  private static currentPanel: TaskDetailsPanel | undefined;

  private readonly panel: vscode.WebviewPanel;

  private readonly extensionUri: vscode.Uri;

  private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
    this.panel = panel;
    this.extensionUri = extensionUri;
  }

  public static async show(
    extensionUri: vscode.Uri,
    erp: ERPService,
    provider: TaskProvider,
    taskName: string,
  ) {
    const task = await erp.getTaskDetails(taskName);

    if (TaskDetailsPanel.currentPanel) {
      TaskDetailsPanel.currentPanel.panel.reveal(vscode.ViewColumn.Beside);

      await TaskDetailsPanel.currentPanel.render(task);

      return;
    }

    const panel = vscode.window.createWebviewPanel(
      "erpTaskDetails",
      task.subject,
      vscode.ViewColumn.Beside,
      {
        enableScripts: true,
        retainContextWhenHidden: true,

        localResourceRoots: [
          vscode.Uri.joinPath(extensionUri, "media"),
          vscode.Uri.joinPath(extensionUri, "src", "media"),
        ],
      },
    );

    TaskDetailsPanel.currentPanel = new TaskDetailsPanel(panel, extensionUri);
    panel.webview.onDidReceiveMessage(async (message) => {
      switch (message.command) {
        case "updateStatus":
          try {
            await erp.updateTask(message.task, message.status);

            provider.refresh();

            // Reload latest task data
            const updatedTask = await erp.getTaskDetails(message.task);

            await TaskDetailsPanel.currentPanel?.render(updatedTask);

            // Notify WebView that save completed
            TaskDetailsPanel.currentPanel?.panel.webview.postMessage({
              command: "saved",
            });

            vscode.window.showInformationMessage(
              "✅ Task updated successfully.",
            );
          } catch (err: any) {
            vscode.window.showErrorMessage(err.message);
          }

          break;
      }
    });

    panel.onDidDispose(() => {
      TaskDetailsPanel.currentPanel = undefined;
    });

    await TaskDetailsPanel.currentPanel.render(task);
  }

  private async render(task: any) {
    const webview = this.panel.webview;

    const cssUri = webview.asWebviewUri(
      vscode.Uri.joinPath(
        this.extensionUri,
        "src",
        "media",
        "css",
        "taskDetails.css",
      ),
    );

    const jsUri = webview.asWebviewUri(
      vscode.Uri.joinPath(
        this.extensionUri,
        "src",
        "media",
        "js",
        "taskDetails.js",
      ),
    );

    const nonce = Date.now().toString();

    this.panel.title = task.subject;

    webview.html = `
<!DOCTYPE html>
<html lang="en">

<head>

<meta charset="UTF-8">

<meta
http-equiv="Content-Security-Policy"
content="
default-src 'none';
img-src ${webview.cspSource} https:;
style-src ${webview.cspSource} 'unsafe-inline';
script-src 'nonce-${nonce}' ${webview.cspSource};
">

<meta
name="viewport"
content="width=device-width, initial-scale=1.0">

<link
rel="stylesheet"
href="${cssUri}">

</head>

<body>

<div id="app"></div>

<script nonce="${nonce}">
window.erpTask = ${JSON.stringify(task)};
</script>

<script
nonce="${nonce}"
src="${jsUri}">
</script>

</body>

</html>
`;
  }
}
