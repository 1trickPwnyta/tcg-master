import $ from "jquery";
import { StageObject } from "./StageObject";
import { CARD_SIZE } from "../Stage";
import type { CardState } from "../../state";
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
            this.onClick();    
        });
        innerElement.css({ zIndex: CARD_ZINDEX });
        this.element.append(innerElement);
        this.context.stage.addCard(this);
    }

    public override remove() {
        super.remove();
        this.context.stage.removeCard(this);
    }

    protected onClick() { }
};
