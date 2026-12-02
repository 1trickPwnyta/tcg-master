import $ from "jquery";
import { MessageProcessor } from "./MessageProcessor";
import type { GameMessage } from "./MessageQueue";

export class MessageProcessor_NewGame extends MessageProcessor {
    protected _processMessage(_: GameMessage, callback: () => void): boolean {
        $("#console").empty();
        $("#prompt").text("Setting up...");
        $("#choices").html("");
        $("#showcase").html("");

        callback();
        return true;
    }
};
