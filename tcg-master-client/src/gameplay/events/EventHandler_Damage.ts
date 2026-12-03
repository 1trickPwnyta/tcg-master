import "jquery.easing";
import { StageObject } from "../stage/objects/StageObject";
import { EventHandler } from "./EventHandler";
import { CARD_SIZE } from "../stage/Stage";
import type { PokemonCard } from "../stage/objects/PokemonCard";

export class EventHandler_Damage extends EventHandler {
    public onEvent(args: { receiver: number, amount: number }, callback: () => void) {
        const card = this.context.stage.getCard(args.receiver) as PokemonCard;
        const effect = new StageObject(this.context.stage, "damage");
        effect.persistent = true;
        effect.position = card.position;
        effect.perspective = card.perspective;
        effect.neverFlip = true;
        effect.render();
        effect.element.on("animationend", () => effect.remove());
        setTimeout(() => {
            const number = new StageObject(this.context.stage, "damage-number");
            number.persistent = true;
            number.element.text(args.amount.toString());
            number.position = card.position;
            number.perspective = card.perspective;
            number.neverFlip = true;
            number.render();
            number.element.animate({
                top: `${number.actualPosition.y - CARD_SIZE.y / 5}px`
            }, 2000, "easeOutCubic");

            setTimeout(() => {
                card.state.damage += args.amount;
                card.render();
                number.element.fadeOut(500, function() { number.remove(); });
                callback();
            }, 1500);
        }, 200);
    }
};
