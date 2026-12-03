import { Vector } from "../math";
import { StageObject } from "./StageObject";
import { CARD_SIZE } from "../Stage";
import type { PokemonCardState } from "../../state";
import { Card } from "./Card";
import type { GameContext } from "../../GameContext";

const CARD_OFFSET = 15;
const CARD_ZINDEX = 100;

export class PokemonCard extends Card {
    public damage: number;
    private attachments: Card[];
    private damageCounters: StageObject;

    public override get state(): PokemonCardState {
        return super.state as PokemonCardState;
    }

    public constructor(context: GameContext, state: PokemonCardState) {
        super(context, state);
        this.damage = state.damage;
        this.damageCounters = new StageObject(context.stage, "damage-counters");
        this.damageCounters.neverFlip = true;
        this.damageCounters.element.css({ visibility: "hidden" });
        this.attachments = state.attachments.cards.map(c => new Card(context, c));
        for (let i = this.attachments.length - 1; i >= 0; i--) {
            this.element.append(this.attachments[i].element);
            this.attachments[i].position = new Vector(CARD_SIZE.x / 2, CARD_SIZE.y / 2 - CARD_OFFSET * (i + 1));
            this.attachments[i].perspective = this.perspective;
            this.attachments[i].element.css({ zIndex: CARD_ZINDEX - 1 - i });
            this.attachments[i].render();
        }
    }

    public override render() {
        super.render();
        if (this.damage) {
            this.damageCounters.position = this.position.translate(CARD_SIZE.x / 2, -(CARD_SIZE.y / 4));
            this.damageCounters.perspective = this.perspective;
            this.damageCounters.element.text(this.damage.toString());
            this.damageCounters.element.css({ visibility: "visible" });
            this.damageCounters.render();
        } else {
            this.damageCounters.element.css({ visibility: "hidden" });
        }
    }
};