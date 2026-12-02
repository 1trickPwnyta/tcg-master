import $ from "jquery";
import { UI } from "../../ui";
import { MessageProcessor } from "./MessageProcessor";
import type { GameMessage } from "./MessageQueue";

export class MessageProcessor_Message extends MessageProcessor {
    private lastLogEntry: number = -1;

    public _processMessage(message: GameMessage, callback: () => void): boolean {
        if (message.payload.tokens.length) {
            const entry = message.payload as { id: number, tokens: { name: string, type?: string }[] };
            if (entry.id < 0 || this.lastLogEntry < entry.id) {
                const log = $("#console");
                log.append(UI.detokenize(entry.tokens));
                this.context.ui.nextLine();
                if (entry.id >= 0) {
                    this.lastLogEntry = entry.id;
                }
            }
        } else {
            this.context.ui.nextLine();
        }

        callback();
        return true;
    }
};
