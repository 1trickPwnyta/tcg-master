import { MessageProcessor } from "./MessageProcessor";
import type { GameMessage } from "./MessageQueue";

export class MessageProcessor_GameOver extends MessageProcessor {
    protected _processMessage(_: GameMessage, _callback: () => void): boolean {
        this.context.game.clearSyncInterval();
        $("#prompt").text("Game over!");
        $("#instruction").text("Game over!");
        $("#choices").html("");
        return true;
    }
};
