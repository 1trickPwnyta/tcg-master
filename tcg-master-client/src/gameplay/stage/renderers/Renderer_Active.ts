import type { GameContext } from "../../GameContext";
import type { PokemonCardState } from "../../state";
import { PokemonCard } from "../objects/PokemonCard";
import { ACTIVE_POSITION, Perspective } from "../Stage";

export class Renderer_Active {
    public static render(context: GameContext, active?: PokemonCardState, perspective: Perspective = Perspective.Favoring) {
        if (active) {
            const card = new PokemonCard(context, active);
            card.position = ACTIVE_POSITION;
            card.perspective = perspective;
            card.render();
        }
    }
};
