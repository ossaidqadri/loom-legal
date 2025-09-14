import { API_CONFIG } from "@/lib/api-config";

export type IMessageResponse = {
    response: string;
    first_doc: {
        documents: Array<{
            content: string;
            metadata: {
                filename: string;
            };
            source: string;
            source_name: string;
        }>;
        sources: string[];
    };
    user_id: number;
    chat_id: number;
    message_id: number;
} | { command: string, new_message: string };

export class AIAdapter {
    private uid: number | string;
    private chatId: string | number;
    private _streamingMessageId: string | null = null;
    private COMMANDS = {
        'OUTGOING_MESSAGE': 'new_message',
    }
    private _streamDataBuffer: string = '';
    private transport: WebSocket | null = null;

    // Proxy object to access Socket State, no need for abstractions
    public get state() {
        return {
            OPEN: this.transport?.OPEN,
            CLOSED: this.transport?.CLOSED,
            CLOSING: this.transport?.CLOSING,
            CONNECTING: this.transport?.CONNECTING
        };
    }

    // Contains event listeners to call
    private EVENT_LISTENER_MAP: {
        onmessage: Array<({ id, content, data }: { id: string, content: string, data: IMessageResponse }) => any>,
        onstreamdelta: Array<({ id, content }: { id: string, content: string }) => any>,
    } = {
            'onmessage': [],
            'onstreamdelta': []
        }

    constructor(uid: string | number, chatId: string | number) {
        this.uid = uid;
        this.chatId = chatId;
    }

    addEventListener(name: keyof typeof this.EVENT_LISTENER_MAP, callback: any) {
        if (!Object.keys(this.EVENT_LISTENER_MAP).includes(name)) {
            throw new Error('Unrecognised event name: ' + name);
        }
        this.EVENT_LISTENER_MAP[name].push(callback);
    }

    private _onTransportMessage = (e: MessageEvent<any>) => {
        // Log empty-message
        if (!e.data) return;

        try {
            const data: IMessageResponse = JSON.parse(e.data);

            // Streaming message ended, response generated.
            if (this._streamingMessageId && 'response' in data && data.response) {
                for (const listener of this.EVENT_LISTENER_MAP.onmessage) {
                    // Data comes in markdown format.
                    listener({
                        id: this._streamingMessageId,
                        content: data.response,
                        data: data
                    });
                }
                // Reset streaming message ID after completion
                this._streamingMessageId = null;
                this._streamDataBuffer = '';
            }

            // Streaming message ongoing, no response generated yet 
            if (this._streamingMessageId && 'command' in data && data.command === this.COMMANDS.OUTGOING_MESSAGE) {
                for (const listener of this.EVENT_LISTENER_MAP.onstreamdelta) {
                    this._streamDataBuffer = this._streamDataBuffer.concat(data.new_message ?? '');
                    // Data comes in markdown format.
                    listener({
                        id: this._streamingMessageId,
                        content: this._streamDataBuffer
                    });
                }
            }
        } catch (error) {
            console.error('Error parsing WebSocket message:', error);
        }
    }

    async connect() {
        return new Promise<AIAdapter>((resolve, reject) => {
            this.transport = new WebSocket(API_CONFIG.AI.WEBSOCKET_URL);

            this.transport.addEventListener('open', (e) => {
                this.transport?.addEventListener('message', this._onTransportMessage);
                resolve(this);
            });

            this.transport.addEventListener('error', (e) => {
                reject(new Error('WebSocket connection failed'));
            });
        });
    }

    message({ id, content }: { id: string, content: string }) {
        if (!this.transport || this.transport.readyState !== WebSocket.OPEN) {
            throw new Error('WebSocket is not connected');
        }

        this.transport.send(JSON.stringify({
            "command": this.COMMANDS.OUTGOING_MESSAGE,
            "user_id": this.uid,
            "chat_id": this.chatId,
            "message": content,
        }));

        // Keep track of the current streaming message id
        this._streamingMessageId = id;
    }

    disconnect() {
        if (this.transport) {
            this.transport.close();
            this.transport = null;
        }
    }
}