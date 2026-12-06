import type { GameContext } from "../../GameContext";
import { Deck } from "../objects/Deck";
import { type Perspective } from "../Stage";

export class Renderer_Deck {
    public static render(context: GameContext, player: number, count: number, perspective: Perspective) {
        if (count) {
            const deck = new Deck(context.stage, player, count);
            deck.perspective = perspective;
            deck.render();
        }
    }
};
