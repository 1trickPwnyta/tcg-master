import type { UI } from "../../ui";
import type { Gameplay } from "../Gameplay";
import type { Stage } from "../stage/Stage";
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

    public processMessage(message: GameMessage, callback: () => void) {
        this._processMessage(message, callback);
        for (const processor of [ ...this.ephemeralPostProcessors, ...this.postProcessors ]) {
            processor.onProcessed(message);
        }
        this.clearPostProcessors();
    }

    protected abstract _processMessage(message: GameMessage, callback: () => void): void;

    public addPostProcessor(postProcessor: IMessagePostProcessor, ephemeral: boolean = true) {
        if (ephemeral) {
            this.ephemeralPostProcessors.push(postProcessor);
        } else {
            this.postProcessors.push(postProcessor);
        }
    }

    public clearPostProcessors(ephemeralOnly: boolean = true) {
        this.ephemeralPostProcessors.length = 0;
        if (!ephemeralOnly) {
            this.postProcessors.length = 0;
        }
    }
};
