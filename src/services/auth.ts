import * as vscode from "vscode";

export class AuthService {
    constructor(private context: vscode.ExtensionContext) {}

    async login() {
        const url = await vscode.window.showInputBox({
            prompt: "ERPNext URL",
            placeHolder: "https://erp.plushvie.in"
        });

        if (!url) {
            return false;
        }

        const apiKey = await vscode.window.showInputBox({
            prompt: "API Key"
        });

        if (!apiKey) {
            return false;
        }

        const apiSecret = await vscode.window.showInputBox({
            prompt: "API Secret",
            password: true
        });

        if (!apiSecret) {
            return false;
        }

        await this.context.secrets.store("erp_url", url);
        await this.context.secrets.store("erp_api_key", apiKey);
        await this.context.secrets.store("erp_api_secret", apiSecret);

        vscode.window.showInformationMessage("ERPNext account connected.");

        return true;
    }

    async getCredentials() {
        return {
            url: await this.context.secrets.get("erp_url"),
            apiKey: await this.context.secrets.get("erp_api_key"),
            apiSecret: await this.context.secrets.get("erp_api_secret"),
        };
    }

    async logout() {
        await this.context.secrets.delete("erp_url");
        await this.context.secrets.delete("erp_api_key");
        await this.context.secrets.delete("erp_api_secret");
    }

    async isLoggedIn() {
        const url = await this.context.secrets.get("erp_url");
        return !!url;
    }
}