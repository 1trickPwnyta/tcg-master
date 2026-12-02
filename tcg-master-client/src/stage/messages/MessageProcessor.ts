import type { Gameplay } from "../../gameplay";
import type { UI } from "../../ui";
import type { Stage } from "../Stage";
import type { GameMessage } from "./MessageQueue";

export type MessageContext = {
    game: Gameplay;
    ui: UI;
    stage: Stage;
};

export interface IMessagePostProcessor {
    onProcessed(message: GameMessage): void;
};

export abstract class MessageProcessor {
    protected readonly context: MessageContext;
    private readonly postProcessors: IMessagePostProcessor[] = [];
    private readonly ephemeralPostProcessors: IMessagePostProcessor[] = [];

    public constructor(context: MessageContext) {
        this.context = context;
    }

    public processMessage(message: GameMessage, callback: () => void): boolean {
        const finishedSync = this._processMessage(message, callback);
        while (this.ephemeralPostProcessors.length) {
            const processor = this.ephemeralPostProcessors.pop()!;
            processor.onProcessed(message);
        }
        for (const processor of this.postProcessors) {
            processor.onProcessed(message);
        }
        return finishedSync;
    }

    protected abstract _processMessage(message: GameMessage, callback: () => void): boolean;

    public addPostProcessor(postProcessor: IMessagePostProcessor, ephemeral: boolean = true) {
        if (ephemeral) {
            this.ephemeralPostProcessors.push(postProcessor);
        } else {
            this.postProcessors.push(postProcessor);
        }
    }
};
