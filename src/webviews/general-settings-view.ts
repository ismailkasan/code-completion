import { aiModels, HTML_OBJECT_IDS, MESSAGE_COMMANDS } from "../constants/constants";
import { InitGeneralSettingsViewData, Settings } from "../interfaces/common-interfaces";

const vsCodeApi = acquireVsCodeApi();

window.addEventListener("load", generalSettingsMain);

// Declare Html elements.
const startButton = document.getElementById(HTML_OBJECT_IDS.startButton);
const saveButton = document.getElementById(HTML_OBJECT_IDS.saveButton) as any;
const topPTextField = document.getElementById(HTML_OBJECT_IDS.topPTextField) as any;
const temperatureTextField = document.getElementById(HTML_OBJECT_IDS.temperatureTextField) as any;
const maxTokenTextField = document.getElementById(HTML_OBJECT_IDS.maxtokenTextField) as any;
const modelSelect = document.getElementById(HTML_OBJECT_IDS.modelSelectField) as HTMLSelectElement;

let settingsHistory: Settings;

function generalSettingsMain() {

    window.addEventListener('message', event => {

        // console.log("VIEW-RAW-MESSAGE", event.data)

        const message = event.data; // The json data that the extension sent
        switch (message.command) {
            case MESSAGE_COMMANDS.EXIST_SETTINGS:
                // console.log('VIEW-MESSAGE_COMMANDS.EXIST_SETTINGS', message.data);

                const initViewData = message.data as InitGeneralSettingsViewData;
                settingsHistory = initViewData?.setting;
                initWebView(initViewData);
                break;

            case 'error':
                console.log(message);
                break;
        }
    });

    vsCodeApi.postMessage({
        command: MESSAGE_COMMANDS.WEBVIEW_READY,
        data: "",
    });

    // Add eventLsteners of Html elements.
    startButton?.addEventListener("click", handleStartButtonClick);
    saveButton?.addEventListener("click", handleSaveClick);
}

function initWebView(initViewData: InitGeneralSettingsViewData) {

    // Sayfa ilk yüklendiğinde
    populateModels();
    if (initViewData?.setting) {

        topPTextField.value = initViewData?.setting.topP;
        temperatureTextField.value = initViewData?.setting.temperature;
        maxTokenTextField.value = initViewData?.setting.maxToken;
        modelSelect.value = initViewData?.setting.model;
    }
}

function handleStartButtonClick() {
    // Send messages to Panel.
    vsCodeApi.postMessage({
        command: MESSAGE_COMMANDS.OPEN_CHAT,
        data: modelSelect?.value,
    });
}

function handleSaveClick() {
    const settings = {
        topP: topPTextField?.value,
        temperature: temperatureTextField?.value,
        maxToken: maxTokenTextField?.value,
        model: modelSelect?.value,
    } as Settings;

    vsCodeApi.postMessage({
        command: MESSAGE_COMMANDS.SAVE_SETTINGS,
        data: settings,
    });
}

function populateModels(): void {
    if (!modelSelect) return;

    modelSelect.innerHTML = "";

    aiModels.forEach(model => {
        const option = document.createElement("option");
        option.value = model.value;
        option.textContent = model.label;
        modelSelect.appendChild(option);
    });
}