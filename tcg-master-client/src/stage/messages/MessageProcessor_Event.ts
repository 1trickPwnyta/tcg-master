import type { StageEvent } from "../Stage";
import { MessageProcessor } from "./MessageProcessor";
import type { GameMessage } from "./MessageQueue";

export class MessageProcessor_Event extends MessageProcessor {
    public _processMessage(message: GameMessage, callback: () => void): boolean {
        const event = JSON.parse(message.payload) as StageEvent;
        this.context.stage.handleEvent(event, callback);
        return false;
    }
};
