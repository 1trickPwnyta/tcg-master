import type { PokemonCard } from "../stage/objects/PokemonCard";
import { EventHandler } from "./EventHandler";

export class EventHandler_Orientation extends EventHandler {
    public onEvent(args: { target: number, orientation: "normal" | "confused" | "paralyzed" | "asleep" }, callback: () => void): void {
        const card = this.context.stage.getCard(args.target) as PokemonCard;
        card.state.orientation = args.orientation;
        card.render();
        callback();
    }
};
