import $ from "jquery";
import { MessageProcessor } from "./MessageProcessor";
import type { GameMessage } from "./MessageQueue";
import { detokenize } from "../../text";

export class MessageProcessor_Error extends MessageProcessor {
    protected _processMessage(message: GameMessage, callback: () => void): void {
        const errorMessage = message.payload as { id: number, tokens: { name: string, type?: string }[] };

        const log = $("#console");
        log.append(detokenize(errorMessage.tokens));
        this.context.ui.nextLine();
        
        const error = $("#error");
        error.html(`<span>${detokenize(errorMessage.tokens)}</span>`);
        error.css("display", "flex");
        const span = error.find("span");
        span.addClass("jitter");
        setTimeout(() => span.removeClass("jitter"), 300);
        setTimeout(() => {
            error.fadeOut(500, function() {
                callback();
            });
        }, 1000);
    }
};
