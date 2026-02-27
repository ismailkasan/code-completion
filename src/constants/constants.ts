import { AiModel } from "../interfaces/common-interfaces";

export const aiModels: AiModel[] = [
    {
        label: "Qwen-2.5 Code",
        value: "qwen2.5-14b-coder",
        baseUrl: "http://localhost:1234/v1",
        apiUrl: "/chat/completions",
    },
];

export const editorCommentPrompts = [
    {
        language: 'javascript',
        promptPrefix: `Add JSDoc comments to the following JavaScript code.
Rules:
- Document all functions, parameters (@param) and return values (@returns) with correct types.
- Do NOT change any existing code logic.
- Return the complete code with comments added.
JavaScript Code:\n`
    },
    {
        language: 'typescript',
        promptPrefix: `Add TSDoc comments to the following TypeScript code.
Rules:
- Document all functions, parameters (@param) and return values (@returns) with correct types.
- Do NOT change any existing code logic.
- Return the complete code with comments added.
TypeScript Code:\n`
    },
    {
        language: 'csharp',
        promptPrefix: `Add XML documentation comments (/// <summary>) to the following C# code.
Rules:
- Document all methods, parameters (<param>) and return values (<returns>).
- Do NOT change any existing code logic.
- Return the complete code with comments added.
C# Code:\n`
    },
] as const;

export const editorRefactorPrompts = [
    {
        language: 'javascript',
        promptPrefix: `Refactor the following JavaScript code to improve readability, maintainability and performance.
Rules:
- Apply clean code principles (meaningful names, DRY, single responsibility).
- Do NOT change or remove any business logic.
- Return only the refactored code.
JavaScript Code:\n`
    },
    {
        language: 'typescript',
        promptPrefix: `Refactor the following TypeScript code to improve readability, maintainability and performance.
Rules:
- Apply clean code principles (meaningful names, DRY, single responsibility).
- Use proper TypeScript types; avoid using 'any'.
- Do NOT change or remove any business logic.
- Return only the refactored code.
TypeScript Code:\n`
    },
    {
        language: 'csharp',
        promptPrefix: `Refactor the following C# code to improve readability, maintainability and performance.
Rules:
- Apply clean code principles (meaningful names, DRY, single responsibility).
- Follow standard C# conventions (PascalCase for methods, LINQ where appropriate).
- Do NOT change or remove any business logic.
- Return only the refactored code.
C# Code:\n`
    },
]

export const HTML_OBJECT_IDS = {
    promptTextArea: 'prompt-text-area',
    sendButton: 'send-button',
    newChatButton: 'new-chat-button',
    clearHistoryButton: 'clear-history-button',
    startButton: 'start-button',
    saveButton: 'save-button',
    topPTextField: 'top-p-text-field',
    temperatureTextField: 'temperature-text-field',
    maxtokenTextField: 'max-token-text-field',
    modelSelectField: 'model-select-field',

} as const;

export const MESSAGE_COMMANDS = {
    PROMPT_RESPONDED: 'PROMPT_RESPONDED',
    HISTORY_DATA_SENT: 'HISTORY_DATA_SENT',
    INIT_VIEW: 'INIT_VIEW',
    HISTORY_CLEARED: 'HISTORY_CLEARED',
    PROMPT_CREATED: 'PROMPT_CREATED',
    DOWNLOAD_IMAGE: 'DOWNLOAD_IMAGE',
    EXIST_SETTINGS: 'EXIST_SETTINGS',
    TEST_MESSAGES: 'TEST_MESSAGES',
    WEBVIEW_READY: 'WEBVIEW_READY',
    OPEN_CHAT: 'OPEN_CHAT',
    SAVE_SETTINGS: 'SAVE_SETTINGS',
} as const;

export const HTTP_METHODS = {
    post: 'POST',
    get: 'GET',
    put: 'PUT',
    delete: 'DELETE'
} as const;