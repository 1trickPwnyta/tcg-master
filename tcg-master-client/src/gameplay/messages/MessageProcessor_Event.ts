import type { StageEvent } from "../stage/Stage";
import { MessageProcessor } from "./MessageProcessor";
import type { GameMessage } from "./MessageQueue";

export class MessageProcessor_Event extends MessageProcessor {
    public _processMessage(message: GameMessage, callback: () => void) {
        const event = JSON.parse(message.payload) as StageEvent;
        this.context.stage.handleEvent(event, callback);
    }
};
