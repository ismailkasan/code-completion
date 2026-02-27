
import * as vscode from 'vscode';
import { ChatViewPanel } from './panels/chat-view-panel';
import { GeneralSettingsViewProvider } from './panels/general-settings-view-panel';
import { registerCommand } from './utilities/context-menu-command';

import { KeyboardShortcutsViewProvider } from './panels/keyboard-shortcuts-view-panel';
import { DatabaseService } from './utilities/database.service';

export async function activate(context: vscode.ExtensionContext) {

	const db = new DatabaseService(context);
	await db.init();

	// Chat panel register
	const chatPanelCommand = vscode.commands.registerCommand("cc.openChat", (model: string) => {
		ChatViewPanel.render(context, db, model);
	});
	context.subscriptions.push(chatPanelCommand);


	// General Settings View Provider register
	const provider = new GeneralSettingsViewProvider(context.extensionUri, context, db);
	context.subscriptions.push(vscode.window.registerWebviewViewProvider(GeneralSettingsViewProvider.viewType, provider));

	// Keyboard shortcuts View Provider register
	const keyboardShortcutsProvider = new KeyboardShortcutsViewProvider(context.extensionUri);
	context.subscriptions.push(vscode.window.registerWebviewViewProvider(KeyboardShortcutsViewProvider.viewType, keyboardShortcutsProvider));


}

export function deactivate() { }
