import $ from "jquery";
import { STAGE_SIZE, type Stage } from "./stage";
import type { Vector } from "./math";
import { Card } from "./cards";
import { Gameplay } from "../gameplay";

export enum CardinalDirection {
    Left, Up, Right, Down
};

export class FloatMenuOption {
    private static get base(): JQuery<HTMLElement> {
        return $("<div>", { class: "float-menu-option" });
    }

    public static fromText(text: string): FloatMenuOption {
        const element = FloatMenuOption.base.text(text);
        return new FloatMenuOption(element);
    }

    public static fromHtml(html: string): FloatMenuOption {
        const element = FloatMenuOption.base.html(html);
        return new FloatMenuOption(element);
    }

    public static fromElement(element: JQuery<HTMLElement>): FloatMenuOption {
        element.addClass("float-menu-option");
        return new FloatMenuOption(element);
    }

    public readonly element: JQuery<HTMLElement>;

    private constructor(element: JQuery<HTMLElement>) {
        this.element = element;
    }
};

export class FloatMenu {
    private readonly stage: Stage;
    private readonly options: FloatMenuOption[];
    public readonly element: JQuery<HTMLElement>;

    public constructor(stage: Stage, options: FloatMenuOption[]) {
        this.stage = stage;
        this.options = options;

        this.element = $("<div>", { class: "float-menu" });
        for (let i = 0; i < this.options.length; i++) {
            this.element.append(this.options[i].element);
            if (i < this.options.length - 1) {
                this.element.append("<hr>");
            }
        }
    }

    public open(position: Vector, ...forcedDirections: CardinalDirection[]) {
        const css: any = {};

        if (!forcedDirections.includes(CardinalDirection.Left) && (position.x < STAGE_SIZE.x / 2 || forcedDirections.includes(CardinalDirection.Right))) {
            css.left = `${position.x}px`;
            css["max-width"] = `${Math.min(0.45 * STAGE_SIZE.x, STAGE_SIZE.x * 0.9 - position.x)}px`;
        } else {
            css.right = `${STAGE_SIZE.x - position.x}px`;
            css["max-width"] = `${Math.min(0.45 * STAGE_SIZE.x, position.x - STAGE_SIZE.x * 0.1)}px`;
        }

        if (!forcedDirections.includes(CardinalDirection.Up) && (position.y < STAGE_SIZE.y / 2 || forcedDirections.includes(CardinalDirection.Down))) {
            css.top = `${position.y}px`;
            css["max-height"] = `${Math.min(0.9 * STAGE_SIZE.y, STAGE_SIZE.y * 0.9 - position.y)}px`;
        } else {
            css.bottom = `${STAGE_SIZE.y - position.y}px`;
            css["max-height"] = `${Math.min(0.9 * STAGE_SIZE.y, position.y - STAGE_SIZE.y * 0.1)}px`;
        }

        this.element.css(css);
        setTimeout(() => {
            this.stage.element.append(this.element);
            this.stage.registerFloatMenu(this);
        }, 1); // Wait a ms to avoid click anywhere from immediately closing the menu
    }

    public close() {
        this.element.remove();
        const cancelChoice = Gameplay.instance.choices?.find(c => c.type === "cancel");
        if (cancelChoice) {
            Gameplay.instance.send(`select ${cancelChoice.option}`);
        }
        this.stage.unregisterFloatMenu(this);
    }
};
