import type { GameContext } from "../../GameContext";
import { Vector } from "../math";
import { StageObject } from "../objects/StageObject";
import { CARD_SIZE, PRIZE_POSITION, type Perspective } from "../Stage";

export class Renderer_Prizes {
    public static render(context: GameContext, count: number, perspective: Perspective) {
        if (count) {
            const prizePositions = Renderer_Prizes.getPrizePositions(count);
            for (let i = 0; i < prizePositions.length; i++) {
                const prize = new StageObject(context.stage, "facedown");
                prize.element.css({
                    width: `${CARD_SIZE.x}px`,
                    height: `${CARD_SIZE.y}px`
                });
                prize.position = PRIZE_POSITION.translate(prizePositions[i].x, prizePositions[i].y);
                prize.perspective = perspective;
                prize.render();
            }
        }
    }

    private static getPrizePositions(amount: number): Vector[] {
        if (amount <= 0) return [];

        const angleStep = 2 * Math.PI / amount;
        const points = [];

        for (let i = 0; i < amount; i++) {
            const angle = i * angleStep - Math.PI / 2;
            points.push(new Vector(25 * Math.cos(angle), 25 * Math.sin(angle)));
        }

        return points;
    }
};
