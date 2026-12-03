import { MessageProcessor } from "./MessageProcessor";
import type { GameMessage } from "./MessageQueue";

export class MessageProcessor_Showcase extends MessageProcessor {
    public _processMessage(message: GameMessage, callback: () => void) {
        this.context.game.showcase.show(message.payload as string);
        callback();
    }
};
