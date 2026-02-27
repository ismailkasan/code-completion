import * as vscode from 'vscode';
import { join } from 'path';
import { Low } from 'lowdb';
// Lowdb v5 CommonJS uyumlu import
const { JSONFile } = require('lowdb/node');
import { History, DataSchema, Settings, HistoryItem } from '../interfaces/common-interfaces';

export class DatabaseService {
    private db: any;

    constructor(private context: vscode.ExtensionContext) { }

    async init() {
        const storageUri = this.context.globalStorageUri;
        await vscode.workspace.fs.createDirectory(storageUri);
        const dbPath = join(storageUri.fsPath, 'db.json');

        // Adaptörü ve DB'yi oluştur
        const adapter = new JSONFile(dbPath);
        this.db = new Low(adapter);

        // Mevcut veriyi oku
        await this.db.read();

        // Eğer dosya boşsa (ilk açılış), varsayılan verileri yükle
        this.db.data ||= { histories: [], settings: [] } as DataSchema;
        await this.db.write();
    }

    private generateTitle(prompt: string): string {
        const trimmed = prompt.trim();
        return trimmed.length > 40
            ? trimmed.substring(0, 40) + "..."
            : trimmed;
    }

    async createHistory(model: string, firstPrompt: string): Promise<History> {

        const history: History = {
            id: crypto.randomUUID(),
            model,
            title: this.generateTitle(firstPrompt), // Initial generic title
            date: new Date(),
            chats: []
        };

        this.db.data.histories.push(history);
        await this.db.write();

        return history;
    }

    async updateHistoryTitle(historyId: string, newTitle: string): Promise<void> {
        const history = this.db.data.histories.find(
            (h: History) => h.id === historyId
        );

        if (history) {
            history.title = newTitle;
            await this.db.write();
        }
    }

    async addHistoryItem(
        historyId: string,
        prompt: string,
        answer: string,
        urls: string[] = []
    ) {

        const history = this.db.data.histories.find(
            (h: History) => h.id === historyId
        );

        if (!history) {
            throw new Error("History not found");
        }

        const item: HistoryItem = {
            id: crypto.randomUUID(),
            prompt,
            answer,
            urls,
            date: new Date()
        };

        history.chats.push(item);
        history.date = new Date(); // Güncel sohbet sırasını en üstte tutmak için tarihi güncelliyoruz

        await this.db.write();
    }

    getHistoriesByModel(model: string): History[] {
        return this.db.data.histories
            .filter((h: History) => h.model === model)
            .sort((a: History, b: History) =>
                new Date(b.date).getTime() - new Date(a.date).getTime()
            );
    }

    getHistoryById(historyId: string): History | undefined {
        return this.db.data.histories.find(
            (h: History) => h.id === historyId
        );
    }

    async deleteHistory(historyId: string) {

        this.db.data.histories = this.db.data.histories.filter(
            (h: History) => h.id !== historyId
        );

        await this.db.write();
    }
    async clearHistories(model?: string) {

        if (model) {
            this.db.data.histories =
                this.db.data.histories.filter((h: History) => h.model !== model);
        } else {
            this.db.data.histories = [];
        }

        await this.db.write();
    }
    // Geçmişi Silme
    async clearHistory() {
        this.db.data.history = [];
        await this.db.write();
    }

    // Mesaj Ekleme
    async addSettings(setting: Settings) {
        const model = this.db.data.settings.find((setting: Settings) => setting.model === setting.model);
        if (model) {
            // Ayar zaten varsa, güncelle
            const index = this.db.data.settings.findIndex((s: Settings) => s.model === setting.model);
            this.db.data.settings[index] = setting;
        } else {
            // Yeni ayar ekle
            this.db.data.settings.push(setting);
        }
        await this.db.write(); // Dosyaya kaydet
    }

    getSettings(model: string | null): Settings {
        if (model === null) {
            return this.db.data.settings[this.db.data.settings.length - 1]; // Son eklenen ayarı döndür
        }
        return this.db.data.settings.find((setting: Settings) => setting.model === model);
    }

    // Ayarları Silme
    async clearSettings() {
        this.db.data.settings = [];
        await this.db.write();
    }
}