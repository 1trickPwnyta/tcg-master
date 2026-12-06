import type { GameContext } from "../../GameContext";
import type { Player } from "../../state";
import { Perspective } from "../Stage";
import { Renderer_Active } from "./Renderer_Active";
import { Renderer_Bench } from "./Renderer_Bench";
import { Renderer_Deck } from "./Renderer_Deck";
import { Renderer_Discard } from "./Renderer_Discard";
import { Renderer_Hand } from "./Renderer_Hand";
import { Renderer_Prizes } from "./Renderer_Prizes";

export class Renderer_Player {
    public static render(context: GameContext, player: Player, perspective: Perspective) {
        Renderer_Active.render(context, player.active, perspective);
        Renderer_Bench.render(context, player.bench, perspective);
        Renderer_Deck.render(context, player.id, player.deck, perspective);
        Renderer_Discard.render(context, player.discard, perspective);
        Renderer_Prizes.render(context, player.prizes, perspective);
        Renderer_Hand.render(context, player.hand);
    }
};
