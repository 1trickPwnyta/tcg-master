import type { GameContext } from "../../GameContext";
import type { CardState } from "../../state";
import { Card } from "../objects/Card";
import { StageObject } from "../objects/StageObject";
import { CARD_SIZE, DISCARD_POSITION, type Perspective } from "../Stage";

export class Renderer_Discard {
    public static render(context: GameContext, discard: CardState[], perspective: Perspective) {
        if (discard.length) {
            const card = new Card(context, discard[discard.length - 1]);
            card.element.css({
                boxShadow: `-${discard.length / 10}px ${discard.length / 5}px 0px #555228`
            });
            card.position = DISCARD_POSITION;
            card.perspective = perspective;
            card.render();

            const discardCount = new StageObject(context.stage, "card-count");
            discardCount.element.text(`x${discard.length}`);
            discardCount.position = DISCARD_POSITION.translate(CARD_SIZE.x * 3 / 8, CARD_SIZE.y * 3 / 8);
            discardCount.perspective = perspective;
            discardCount.neverFlip = true;
            discardCount.render();
        }
    }
}