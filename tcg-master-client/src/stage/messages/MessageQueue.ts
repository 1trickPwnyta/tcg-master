import type { Socket } from "socket.io-client";
import type { StageEvent } from "../Stage";

const URGENT_MESSAGE_CODES = [ "WAIT", "INFO", "VIEW", "ERR", "NEW" ];

export type GameMessage = {
    code: string;
    urgent: boolean;
    payload: any;
};

export interface IMessageConsumer {
    busy: boolean;
    consumeMessage(message: GameMessage): void;
}

export class MessageQueue {
    private readonly consumer: IMessageConsumer;
    private queue: GameMessage[];

    public get any(): boolean {
        return this.queue.length > 0;
    }

    public get peek(): GameMessage | null {
        return this.queue[0] ?? null;
    }

    public constructor(consumer: IMessageConsumer, socket: Socket) {
        this.consumer = consumer;
        this.queue = [];
        socket.onAny((code: string, payload: any) => this.notify_socketMessage(code, payload));
    }

    public hasMessage(code: string): boolean {
        return this.queue.some(m => m.code === code);
    }

    public hasEvent(type: string): boolean {
        return this.queue.some(m => m.code === "EVENT" && JSON.parse(m.payload).type === type);
    }

    public next(): GameMessage | null {
        if (this.queue.length) {
            const next = this.queue.splice(0, 1)[0];
            return next;
        }

        return null;
    }

    private notify_socketMessage(code: string, payload: any) {
        const message = { code: code, urgent: URGENT_MESSAGE_CODES.includes(code), payload: payload };
        if (message.code === "ASK" || message.code === "WAIT") {
            this.queue = this.queue.filter(q => q.code !== "ASK");
        }
        if (message.urgent) {
            this.consumer.consumeMessage(message);
        } else {
            this.queue.push(message);
            if (this.queue.length === 1) {
                setTimeout(() => {
                    if (!this.consumer.busy) {
                        this.consumer.consumeMessage(this.next()!);
                    }
                }, 1); // Consume the queued message at the next opportunity but don't lock this flow
            }
        }
    }
};
