import type { GameContext } from "../../GameContext";
import { StageObject } from "../objects/StageObject";
import { CARD_SIZE, DECK_POSITION, type Perspective } from "../Stage";

export class Renderer_Deck {
    public static render(context: GameContext, count: number, perspective: Perspective) {
        if (count) {
            const deck = new StageObject(context.stage, "facedown");
            deck.element.css({
                width: `${CARD_SIZE.x}px`,
                height: `${CARD_SIZE.y}px`,
                boxShadow: `-${count / 10}px ${count / 5}px 0px #373455`
            });
            deck.position = DECK_POSITION;
            deck.perspective = perspective;
            deck.render();

            const deckCount = new StageObject(context.stage, "card-count");
            deckCount.element.text(`x${count}`);
            deckCount.position = DECK_POSITION.translate(CARD_SIZE.x * 3 / 8, CARD_SIZE.y * 3 / 8);
            deckCount.perspective = perspective;
            deckCount.neverFlip = true;
            deckCount.render();
        }
    }
};
