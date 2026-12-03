import { Vector } from "../stage/math";
import { StageObject } from "../stage/objects/StageObject";
import { STAGE_SIZE } from "../stage/Stage";
import { EventHandler } from "./EventHandler";

export class EventHandler_CoinFlip extends EventHandler {
    public onEvent(args: { results: boolean[] }, callback: () => void) {
        const positions = this.calculatePositions(args.results.length, 50 * Math.min(args.results.length, 10));
        for (let i = 0; i < positions.length; i++) {
            setTimeout(() => {
                this.flip(STAGE_SIZE.half().translate(positions[i].x, positions[i].y), args.results[i]);
            }, 100 * i);
        }
        setTimeout(callback, 1700 + (positions.length - 1) * 100);
    }

    private flip(position: Vector, result: boolean) {
        const coin = new StageObject(this.context.stage, "coin");
        coin.persistent = true;
        coin.element.addClass("coin-flip");
        coin.position = position;
        let front = true;
        let flipping = true;
        coin.element.on("animationiteration", function() {
            if (!flipping) return;
            front = !front;
            coin.element.css("background-image", `url("/coin-images/${front ? "front" : "back"}.png")`);
        });
        coin.render();

        const shadow = new StageObject(this.context.stage, "coin-shadow");
        shadow.position = coin.position;
        shadow.element.css("z-index", 999);
        shadow.render();

        setTimeout(() => {
            flipping = false;
            shadow.remove();
            coin.element.removeClass("coin-flip");
            coin.element.css("background-image", `url("/coin-images/${result ? "front" : "back"}.png")`);
            setTimeout(() => coin.element.fadeOut(1000, function() { coin.remove(); }), 1000);
        }, 700);
    }

    private calculatePositions(amount: number, radius: number): Vector[] {
        if (amount <= 0) return [];
        if (amount === 1) return [ new Vector() ];

        const goldenAngle = Math.PI * (3 - Math.sqrt(5));
        const offset = Math.random() * 2 * Math.PI;
        const points = [];

        for (let i = 0; i < amount; i++) {
            const r = radius * Math.sqrt((i + 0.5) / amount);
            const theta = offset + i * goldenAngle;
            points.push(new Vector(r * Math.cos(theta), r * Math.sin(theta)));
        }

        return points;
    }
};
