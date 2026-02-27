import { fetch } from 'undici';
import { TextDecoderStream } from 'node:stream/web';
import { Observable } from 'rxjs';
import { Prompt, Settings } from '../interfaces/common-interfaces';
import { HTTP_METHODS, aiModels } from '../constants/constants';

/**
 * Creates an async request to LmStudio (or any Custom Backend) API and returns a stream.
 * @param prompt the query to ask the model.
 * @param settings containing model properties and URLs
 */
export function askLmStudioAsStream(prompt: Prompt, settings: Settings): Observable<string> {

    return new Observable<string>(observer => {

        const backend = aiModels.find(a => a.value === settings.model);
        if (!backend) {
            observer.error('Custom Model url cannot be found');
            return;
        }

        const response = fetch(`${backend.baseUrl}${backend.apiUrl}`, {
            method: HTTP_METHODS.post,
            body: JSON.stringify({
                model: settings.model,
                messages: [
                    { role: "system", content: "You are a senior backend developer." },
                    { role: "user", content: prompt.prompt }
                ],
                temperature: Number(settings.temperature),
                stream: true // LmStudio typically supports standard OpenAI streaming format
            }),
            headers: {
                'Content-Type': 'application/json'
            },
        });

        let content = '';
        response.then(async res => {
            const textStream = res.body?.pipeThrough(new TextDecoderStream());
            if (textStream) {
                for await (const chunk of textStream) {
                    const lines = chunk.split('\n');
                    for (const line of lines) {
                        const str = line.trim();
                        if (str === 'data: [DONE]') {
                            break;
                        }
                        if (str.startsWith('data: ')) {
                            try {
                                const jsonStr = str.substring(6);
                                const data: any = JSON.parse(jsonStr);
                                const thisContent = data.choices[0]?.delta?.content || '';
                                content += thisContent;
                                observer.next(thisContent);
                            } catch (e) {
                                // sometimes fragmented JSON comes in chunks, handled passively.
                            }
                        }
                    }
                }
            }
            observer.complete(); // finalize stream
        }).catch((err: Error) => {
            observer.error(err?.message);
        });
    });
}

/**
 * Creates an async non-streaming request to generate a short title for the chat history.
 * @param query the first prompt of the user
 * @param settings containing model properties and URLs
 */
export async function generateTitle(query: string, settings: Settings): Promise<string> {
    const backend = aiModels.find(a => a.value === settings.model);
    if (!backend) {
        return "New Chat";
    }

    try {
        const response = await fetch(`${backend.baseUrl}${backend.apiUrl}`, {
            method: HTTP_METHODS.post,
            body: JSON.stringify({
                model: settings.model,
                messages: [
                    { role: "system", content: "You are a helpful assistant. Generate a maximum 3-word title for the following prompt. Do not use quotes or prefixes, just return the raw title." },
                    { role: "user", content: query }
                ],
                temperature: Number(settings.temperature),
                stream: false
            }),
            headers: {
                'Content-Type': 'application/json'
            },
        });

        if (!response.ok) {
            return "New Chat";
        }

        const data: any = await response.json();
        const content = data.choices && data.choices[0]?.message?.content;
        return content ? content.trim().replace(/^["']|["']$/g, '') : "New Chat";
    } catch {
        return "New Chat";
    }
}

/**
 * Creates a non-streaming request to LmStudio and returns the full response text.
 * @param prompt the query to ask the model.
 * @param settings containing model properties and URLs
 */
export async function askLmStudio(prompt: Prompt, settings: Settings): Promise<{ text: string }> {
    const backend = aiModels.find(a => a.value === settings.model);
    if (!backend) {
        throw new Error('Custom Model url cannot be found');
    }

    const response = await fetch(`${backend.baseUrl}${backend.apiUrl}`, {
        method: HTTP_METHODS.post,
        body: JSON.stringify({
            model: settings.model,
            messages: [
                { role: "system", content: "You are a senior software developer. Return only the requested code without any explanation or markdown formatting." },
                { role: "user", content: prompt.prompt }
            ],
            temperature: Number(settings.temperature),
            stream: false
        }),
        headers: {
            'Content-Type': 'application/json'
        },
    });

    if (!response.ok) {
        throw new Error(`LmStudio API error: ${response.status} ${response.statusText}`);
    }

    const data: any = await response.json();
    const text = data.choices?.[0]?.message?.content ?? '';
    return { text };
}
