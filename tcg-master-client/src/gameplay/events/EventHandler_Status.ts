import type { PokemonCard } from "../stage/objects/PokemonCard";
import { EventHandler } from "./EventHandler";

export class EventHandler_Status extends EventHandler {
    public onEvent(args: { target: number, mode: "add" | "remove", status: string }, callback: () => void): void {
        const card = this.context.stage.getCard(args.target) as PokemonCard;
        if (args.mode === "add") {
            card.state.statuses.push({ def: args.status, args: null });
        } else {
            card.state.statuses.splice(card.state.statuses.findIndex(s => s.def === args.status), 1);
        }
        card.render();
        callback();
    }
};
