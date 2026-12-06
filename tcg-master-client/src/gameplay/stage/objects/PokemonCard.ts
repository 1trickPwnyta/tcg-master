import { Vector } from "../math";
import { StageObject } from "./StageObject";
import { CARD_SIZE, STAGE_SIZE } from "../Stage";
import type { PokemonCardState } from "../../state";
import { Card } from "./Card";
import type { GameContext } from "../../GameContext";
import { ActiveMenu } from "../menus/ActiveMenu";
import { CardinalDirection } from "../menus/FloatMenu";
import { BenchMenu } from "../menus/BenchMenu";

const CARD_OFFSET = 15;
const CARD_ZINDEX = 100;

export class PokemonCard extends Card {
    private attachments: Card[];
    private damageCounters: StageObject;
    private statusCounters: StageObject[] = [];

    public override get state(): PokemonCardState {
        return super.state as PokemonCardState;
    }

    public constructor(context: GameContext, state: PokemonCardState) {
        super(context, state);
        this.damageCounters = new StageObject(context.stage, "counters");
        this.damageCounters.neverFlip = true;
        this.damageCounters.element.css({ visibility: "hidden" });
        this.attachments = state.attachments?.cards.map(c => new Card(context, c)) ?? [];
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
        if (this.state.damage) {
            this.damageCounters.position = this.position.translate(CARD_SIZE.x / 2, -(CARD_SIZE.y / 4));
            this.damageCounters.perspective = this.perspective;
            this.damageCounters.element.text(this.state.damage.toString());
            this.damageCounters.element.css({ visibility: "visible" });
            this.damageCounters.render();
        } else {
            this.damageCounters.element.css({ visibility: "hidden" });
        }

        let symbol, label;
        switch (this.state.orientation) {
            case "normal": this.element.css("rotate", "0deg"); break;
            case "confused": this.element.css("rotate", "180deg"); symbol = "😵‍💫"; label = "Confused"; break;
            case "paralyzed": this.element.css("rotate", "90deg"); symbol = "🫨"; label = "Paralyzed"; break;
            case "asleep": this.element.css("rotate", "270deg"); symbol = "😴"; label = "Asleep"; break;
        }

        for (const counter of this.statusCounters) {
            counter.remove();
        }
        this.statusCounters = [];

        if (this.state.orientation && this.state.orientation !== "normal") {
            this.renderStatusCounter(symbol!, label!);
        }

        for (const status of this.state.statuses ?? []) {
            if (status.def === "Poison") {
                this.renderStatusCounter("🤢", "Poison");
            }
        }
    }

    private renderStatusCounter(symbol: string, label: string) {
        const counter = new StageObject(this.context.stage, "counters");
        this.statusCounters.push(counter);
        counter.position = this.position.translate(CARD_SIZE.x / 2, -(CARD_SIZE.y / 4) + this.statusCounters.length * CARD_SIZE.y / 4);
        counter.perspective = this.perspective;
        counter.neverFlip = true;
        counter.element.text(symbol);
        counter.element.attr("title", label);
        counter.render();
    }

    protected override onClick(): void {
        const mainChoice = this.context.state.choices?.find(c => c.type === "play_card");
        if (mainChoice) {
            if (this.context.state.players.self.active?.id === this.id) {
                const menu = new ActiveMenu(this.context);
                menu.open(this.position.translate(-CARD_SIZE.x / 2 - 10, 0), CardinalDirection.Left);
            }

            if (this.context.state.players.self.bench.some((b: PokemonCardState) => b.id === this.id)) {
                const menu = new BenchMenu(this.context, this as PokemonCard);
                menu.open(
                    this.position.translate((this.position.x < STAGE_SIZE.x / 2 ? 1 : -1) * (CARD_SIZE.x / 2 + 10), 0),
                    this.position.x < STAGE_SIZE.x / 2 ? CardinalDirection.Right : CardinalDirection.Left
                );
            }
        }
    }
};