import type { Player } from "../state";
import { MessageProcessor } from "./MessageProcessor";
import type { GameMessage } from "./MessageQueue";

export class MessageProcessor_Sync extends MessageProcessor {
    protected _processMessage(message: GameMessage, callback: () => void): boolean {
        const players = JSON.parse(message.payload) as { self: Player, opponent: Player };

        if (!this.context.stage.context.state) {
            this.context.stage.context.state = { players: players };
        } else {
            this.context.stage.context.state.players = players;
        }
        this.context.stage.render();
        this.context.game.clearDirty();

        callback();
        return true;
    }
};
