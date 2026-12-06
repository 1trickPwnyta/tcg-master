import $ from "jquery";
import type { CardState } from "../state";
import { EventHandler } from "./EventHandler";
import { Vector } from "../stage/math";
import { STAGE_SIZE, HAND_POSITION, Perspective } from "../stage/Stage";
import { Card } from "../stage/objects/Card";

export class EventHandler_Trainer extends EventHandler {
    public onEvent(args: { owner: number, trainer: CardState }, callback: () => void) {
        const trainerCardFromHand = this.context.stage.hand.children().filter(function() {
            return $(this).prop("card_id") === args.trainer.id;
        });
        const card = new Card(this.context, args.trainer);
        if (trainerCardFromHand.length) {
            const rect = trainerCardFromHand.parent()[0].getBoundingClientRect();
            card.position = new Vector(parseInt(trainerCardFromHand.css("left")) / rect.width * STAGE_SIZE.x, HAND_POSITION.y);
            trainerCardFromHand.remove();
        } else {
            card.position = HAND_POSITION;
            card.perspective = Perspective.Opposing;
        }
        card.element.css("z-index", 500);
        card.render();
        const stage = this.context.stage;
        card.element.animate({
            left: `${STAGE_SIZE.half().x}px`,
            top: `${STAGE_SIZE.half().y}px`
        }, 200, function() {
            stage.centerCard = args.trainer;
            card.persistent = true;
            stage.render();
            setTimeout(() => {
                callback();
                card.persistent = false;
                stage.render();
            }, 500);
        });
    }
};
