import * as vscode from 'vscode';
import { getNonce, getAsWebviewUri } from '../utilities/utility.service';
import { InitGeneralSettingsViewData } from '../interfaces/common-interfaces';
import { HTML_OBJECT_IDS, MESSAGE_COMMANDS } from '../constants/constants';
import { DatabaseService } from '../utilities/database.service';

export class GeneralSettingsViewProvider implements vscode.WebviewViewProvider {

	public static readonly viewType = 'general-settings';
	constructor(
		private readonly _extensionUri: vscode.Uri,
		private readonly _context: vscode.ExtensionContext,
		private readonly _db: DatabaseService
	) { }

	public resolveWebviewView(
		webviewView: vscode.WebviewView,
		context: vscode.WebviewViewResolveContext,
		_token: vscode.CancellationToken,
	) {
		webviewView.webview.options = {
			// Allow scripts in the webview
			enableScripts: true,
			localResourceRoots: [
				vscode.Uri.joinPath(this._extensionUri, 'out'),
				vscode.Uri.joinPath(this._extensionUri, 'out/assets'),
				vscode.Uri.joinPath(this._extensionUri, 'out/assets/js'),
				vscode.Uri.joinPath(this._extensionUri, 'out/assets/css'),
				vscode.Uri.joinPath(this._extensionUri, 'out/assets/media'),
				vscode.Uri.joinPath(this._extensionUri, 'out/assets/webfonts')
			]

		};

		webviewView.webview.html = this._getHtmlForWebview(webviewView.webview, this._extensionUri);

		// Register message events that comes from the js.
		this.addReceiveMessageEvents(webviewView.webview);
	}

	/**
	 * Add listener for event comes from js.
	 * @param webview :vscode.Webview
	 */
	private addReceiveMessageEvents(webview: vscode.Webview) {
		const disposable = webview.onDidReceiveMessage((message: any) => {
			const command = message.command;
			switch (command) {
				case MESSAGE_COMMANDS.WEBVIEW_READY:
					// console.log('PANEL-MESSAGE_COMMANDS.WEBVIEW_READY');
					const settingsData = this._db.getSettings(null);

					const initData: InitGeneralSettingsViewData = {
						setting: settingsData
					};
					// console.log('PANEL-MESSAGE_COMMANDS.SETTING_DATA', initData);

					webview.postMessage({
						command: MESSAGE_COMMANDS.EXIST_SETTINGS,
						data: initData
					});

					break;
				case MESSAGE_COMMANDS.OPEN_CHAT:
					this.startChatGptWebViewPanel(message.data);
					break;
				case MESSAGE_COMMANDS.SAVE_SETTINGS:
					const responseMessage = `Settings saved successfully.`;
					this._db.addSettings(message.data);
					vscode.window.showInformationMessage(responseMessage);
					break;
			}
		});

		this._context.subscriptions.push(disposable);
	}

	/**
	 * start chat panel. 
	 */
	private startChatGptWebViewPanel(model: string): void {
		vscode.commands.executeCommand('cc.openChat', model);
	}

	/**
	 * Gets html content of webview.
	 * @param webview: vscode.Webview
	 * @param extensionUri: vscode.Uri
	 * @returns string
	 */
	private _getHtmlForWebview(webview: vscode.Webview, extensionUri: vscode.Uri) {

		// Get the local path to main script run in the webview, then convert it to a uri we can use in the webview.
		const scriptUri = getAsWebviewUri(webview, extensionUri, ["out", "general-settings-view.js"]);
		const bootstrapScriptUri = getAsWebviewUri(webview, extensionUri, ["out/assets/js", "bootstrap.bundle.min.js"]);

		// Stylesheets.
		const stylesCssVSCodeUri = getAsWebviewUri(webview, extensionUri, ['out/assets/css', 'styles.css']);
		const allCssVSCodeUri = getAsWebviewUri(webview, extensionUri, ['out/assets/css', 'all.css']);
		const bootstrapCssVSCodeUri = getAsWebviewUri(webview, extensionUri, ['out/assets/css', 'bootstrap.min.css']);

		// Logo
		const logoPath = getAsWebviewUri(webview, extensionUri, ['out/assets/media', 'code-companion-logo.svg']);


		// Use a nonce to only allow a specific script to be run.
		const nonce = getNonce();

		return `<!DOCTYPE html>
				<html lang="en">

				<head>
					<meta charset="UTF-8">
					<meta http-equiv="Content-Security-Policy"
						content="img-src ${webview.cspSource}; style-src ${webview.cspSource}; font-src ${webview.cspSource}; script-src 'nonce-${nonce}' ${webview.cspSource};">
					<meta name="viewport" content="width=device-width, initial-scale=1.0">
					<link href="${bootstrapCssVSCodeUri}" rel="stylesheet">
					<link href="${stylesCssVSCodeUri}" rel="stylesheet">
					<link href="${allCssVSCodeUri}" rel="stylesheet">
					<title>Panel</title>
				</head>

				<body>
				
					<div class="code-companion-card">
						<img src="${logoPath}" alt="Code Completion Logo" class="logo" />
						<h2>Code Completion</h2>
						<p>Code Completion ettings:</p>
						
						<div class="row">
					  		<div class="col">
								<label class="note"><i class="fas fa-key"></i> Model:</label>
								<select class="form-select" id="${HTML_OBJECT_IDS.modelSelectField}" aria-label="Default select example">
								</select>
							</div>
						</div>
						<div class="row">
					  		<div class="col">
								<label class="note"><i class="fas fa-key"></i> Top P:</label>
								<input id="${HTML_OBJECT_IDS.topPTextField}" placeholder="top_p" />
							</div>
						</div>
						<div class="row">
							<div class="col">
									<label class="note"><i class="fas fa-temperature-low"></i> Temperature:
										<a href="#" data-bs-toggle="tooltip" data-bs-placement="top" title="What sampling temperature to use, between 0 and 2. Higher values like 0.8 will make the output more random,
										while lower values like 0.2 will make it more focused and deterministic."> <i class="fas fa-info-circle"></i>
										</a> </label>
									<input id="${HTML_OBJECT_IDS.temperatureTextField}" placeholder="0.8" />
							</div>
						</div>
						<div class="row">
							<div class="col">
									<label class="note"><i class="fas fa-list-ol"></i> Max Token: <a href="#" data-bs-toggle="tooltip"
											data-bs-placement="top"
											title="Max token.">
											<i class="fas fa-info-circle"></i> </a></label>
									<input id="${HTML_OBJECT_IDS.maxtokenTextField}" placeholder="Number of max tokens." />
							</div>
						</div>
						<div class="row">
								<div class="flex-container-center">
									<button id="${HTML_OBJECT_IDS.startButton}" type="button" class="btn btn-secondary btn-sm"><i
											class="far fa-comment-alt"></i>
										Chat</button>
									<button id="${HTML_OBJECT_IDS.saveButton}" type="button" class="btn btn-success btn-sm"> <i
											class="fas fa-save"></i> Save</button>
								</div>
						</div>						
					</div>
					<script nonce="${nonce}" src="${bootstrapScriptUri}"></script>
					<script nonce="${nonce}" src="${scriptUri}"></script>
				</body>
				</html>`;
	}
}