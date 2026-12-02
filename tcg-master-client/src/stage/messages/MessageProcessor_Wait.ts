import $ from "jquery";
import { MessageProcessor } from "./MessageProcessor";
import type { GameMessage } from "./MessageQueue";

export class MessageProcessor_Wait extends MessageProcessor {
    protected _processMessage(_: GameMessage, callback: () => void): boolean {
        this.context.stage.context.state.choices = undefined;
        $("#prompt").text("Please stand by...");
        $("#instruction").text("Please stand by...");
        $("#choices").html("");

        callback();
        return true;
    }
};
