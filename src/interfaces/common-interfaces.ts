export interface AiModel {
    label: string;
    value: string;
    apiUrl: string;
    baseUrl: string;
}

export interface HistoryItem {
    prompt: string;
    answer: string;
    date: Date;
    id: string;
    urls: string[];
}

export interface History {
    id: string;
    chats: HistoryItem[];
    date: Date;
    title: string;
    model: string;
}

export interface Prompt {
    prompt: string;
    historyId: string;
    chatId: string;
    settings: Settings;
    date: Date;
}

export interface PromptResponse extends Prompt {
    answer: string;
    date: Date;
}


export interface InitGeneralSettingsViewData {
    setting: Settings;
}

export interface InitChatViewData extends InitGeneralSettingsViewData {
    history: History[];
    logoPath: string;
    settings: Settings;
}

export interface DataSchema {
    histories: History[];
    settings: Settings[];
}

export interface Settings {
    topP: string;
    temperature: number;
    maxToken: number;
    model: string;
}
