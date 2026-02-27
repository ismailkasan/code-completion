
import * as vscode from 'vscode';
import { window, ProgressLocation } from 'vscode';
import { getNewGuid } from './utility.service';
import { editorCommentPrompts, editorRefactorPrompts } from '../constants/constants';
import { askLmStudio } from './lmstudio-api.service';
import { Prompt, Settings } from '../interfaces/common-interfaces';

export function registerCommand(settings: Settings[]) {

    const setting = settings[0];
    /*Refactor */
    vscode.commands.registerCommand("cc.refactor", () => {
        refactorCode(setting)
    });

    /*Add Comment */
    vscode.commands.registerCommand("cc.addDocumentation", () => {
        addDocumentation(setting);
    });

    /*Insert Guid */
    vscode.commands.registerCommand("cc.insertGuid", () => {
        insertGuid();
    });
}

/**
 * Refactor code via LmStudio local API
 * @param settings :Settings
 * @returns 
 */
function refactorCode(settings: Settings) {
    const textEditor = vscode.window.activeTextEditor;
    if (!textEditor) {
        return; // No open text editor
    }
    var selection = textEditor.selection;
    var selectedText = textEditor.document.getText(selection).replace(/"/g, "'");

    const language = textEditor.document.languageId;
    const promptPrefix = editorRefactorPrompts.find(a => a.language === language).promptPrefix;
    const prompt = promptPrefix + selectedText;

    askAiPlatforms(prompt, settings, textEditor);
}

/**
 * Add documentation comments via LmStudio local API
 * @param settings :Settings
 * @returns 
 */
function addDocumentation(settings: Settings) {
    const textEditor = vscode.window.activeTextEditor;
    if (!textEditor) {
        return; // No open text editor
    }
    var selection = textEditor.selection;
    var selectedText = textEditor.document.getText(selection).replace(/"/g, "'");

    const language = textEditor.document.languageId;
    const promptPrefix = editorCommentPrompts.find(a => a.language === language).promptPrefix;
    const prompt = promptPrefix + selectedText;

    askAiPlatforms(prompt, settings, textEditor);
}

function askAiPlatforms(prompt: string, settings: Settings, textEditor: vscode.TextEditor) {

    const model = {
        prompt: prompt,
        settings: settings
    } as Prompt;

    askLmStudio(model, settings)
        .then(result => {
            textEditor.edit(editBuilder => editBuilder.replace(textEditor.selection, result.text));
        }).catch((err: Error) => {
            var selectedText = textEditor.document.getText(textEditor.selection).replace(/"/g, "'");
            const errorContent = `/* ${err.message} */ \n ${selectedText}`;
            textEditor.edit(editBuilder => editBuilder.replace(textEditor.selection, errorContent));
        });

}

/**
 * Insert Guid
 * @returns 
 */
function insertGuid() {
    const textEditor = vscode.window.activeTextEditor;
    if (!textEditor) {
        return; // No open text editor
    }

    const newGuid = getNewGuid();
    textEditor.edit(editBuilder => {
        editBuilder.insert(textEditor.selection.active, newGuid);
    });
}

function showProgressRunning() {
    let customCancellationToken: vscode.CancellationTokenSource | null = null;

    window.withProgress({
        location: ProgressLocation.Notification,
        title: "I am long running!",
        cancellable: true
    }, (progress, token) => {

        customCancellationToken = new vscode.CancellationTokenSource();
        customCancellationToken.token.onCancellationRequested(() => {
            customCancellationToken?.dispose();
            customCancellationToken = null;

            vscode.window.showInformationMessage("Cancelled the progress");
            return;
        });


        token.onCancellationRequested(() => {
            customCancellationToken?.cancel()
            console.log("User canceled the long running operation");
        });

        progress.report({ increment: 0 });

        setTimeout(() => {
            progress.report({ increment: 10, message: "Running..." });
        }, 1000);

        setTimeout(() => {
            progress.report({ increment: 40, message: "Running..." });
        }, 2000);

        setTimeout(() => {
            progress.report({ increment: 50, message: "Running..." });
        }, 3000);

        const p = new Promise<void>(resolve => {
            setTimeout(() => {
                resolve();
            }, 5000);
        });

        return p;
    });
}
