import { EventHandler } from "./EventHandler";

export class EventHandler_Shuffle extends EventHandler {
    public onEvent(args: { player: number }, callback: () => void): void {
        const deck = this.context.stage.getDeck(args.player);
        if (deck) {
            deck.shuffle(callback);
        } else {
            callback();
        }
    }
};
