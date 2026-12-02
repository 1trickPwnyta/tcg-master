import { MessageProcessor } from "./MessageProcessor";
import type { GameMessage } from "./MessageQueue";

export class MessageProcessor_Showcase extends MessageProcessor {
    public _processMessage(message: GameMessage, callback: () => void): boolean {
        this.context.game.showcase(message.payload as string);
        callback();
        return true;
    }
};
