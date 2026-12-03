import $ from "jquery";
import { StageObject } from "./StageObject";
import { CARD_SIZE, STAGE_SIZE } from "../Stage";
import type { CardState, PokemonCardState } from "../../state";
import { CardinalDirection } from "../menus/FloatMenu";
import { ActiveMenu } from "../menus/ActiveMenu";
import { BenchMenu } from "../menus/BenchMenu";
import type { GameContext } from "../../GameContext";

const CARD_ZINDEX = 100;

export class Card extends StageObject {
    public readonly id: number;
    public readonly name: string;
    private readonly _state: CardState;
    protected readonly context: GameContext;

    public get state(): CardState {
        return this._state;
    }

    public constructor(context: GameContext, state: CardState) {
        super(context.stage, "card");
        this.context = context;
        this.id = state.id;
        this.name = state.name;
        this._state = state;
        this.element.css({
            width: `${CARD_SIZE.x}px`,
            height: `${CARD_SIZE.y}px`
        })
        const innerElement = $("<div>");
        innerElement.css({
            width: `${CARD_SIZE.x}px`,
            height: `${CARD_SIZE.y}px`,
            backgroundImage: `url("/card-images/${state.graphicPath}")`
        });
        innerElement.on("mouseover", () => this.context.game.showcase.show(state.graphicPath, true));
        innerElement.on("mouseout", () => this.context.game.showcase.revert());
        innerElement.on("click", () => {
            const choice = this.context.state.choices?.find(c => c.target === this.id);
            choice?.select();

            const mainChoice = this.context.state.choices?.find(c => c.type === "play_card");
            if (mainChoice) {
                if (this.context.state.players.self.active?.id === this.id) {
                    const menu = new ActiveMenu(this.context);
                    menu.open(this.position.translate(-CARD_SIZE.x / 2 - 10, 0), CardinalDirection.Left);
                }

                if (this.context.state.players.self.bench.some((b: PokemonCardState) => b.id === this.id)) {
                    const menu = new BenchMenu(this.context, this);
                    menu.open(
                        this.position.translate((this.position.x < STAGE_SIZE.x / 2 ? 1 : -1) * (CARD_SIZE.x / 2 + 10), 0),
                        this.position.x < STAGE_SIZE.x / 2 ? CardinalDirection.Right : CardinalDirection.Left
                    );
                }
            }
        });
        innerElement.css({ zIndex: CARD_ZINDEX });
        this.element.append(innerElement);
        this.context.stage.addCard(this);
    }

    public override remove() {
        super.remove();
        this.context.stage.removeCard(this);
    }
};
