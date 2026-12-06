import $ from "jquery";
import { STAGE_SIZE } from "../Stage";
import type { Vector } from "../math";
import type { GameContext } from "../../GameContext";

export enum CardinalDirection {
    Left, Up, Right, Down
};

export class FloatMenuOption {
    private static get base(): JQuery<HTMLElement> {
        return $("<div>", { class: "float-menu-option" });
    }

    public static fromText(text: string, action: () => void): FloatMenuOption {
        const element = FloatMenuOption.base.text(text);
        return new FloatMenuOption(element, action);
    }

    public static fromHtml(html: string, action: () => void): FloatMenuOption {
        const element = FloatMenuOption.base.html(html);
        return new FloatMenuOption(element, action);
    }

    public static fromElement(element: JQuery<HTMLElement>, action: () => void): FloatMenuOption {
        element.addClass("float-menu-option");
        return new FloatMenuOption(element, action);
    }

    public static cancel(context: GameContext): FloatMenuOption {
        return FloatMenuOption.fromText("Cancel", () => {
            context.sendCancel();
        });
    }

    public menu: FloatMenu | undefined;
    public readonly element: JQuery<HTMLElement>;

    private constructor(element: JQuery<HTMLElement>, action: () => void) {
        this.element = element;
        const This = this;
        this.element.on("click", function() {
            action();
            This.menu?.close(false);
        });
    }
};

export class FloatMenu {
    protected readonly context: GameContext;
    private readonly options: FloatMenuOption[];
    public readonly element: JQuery<HTMLElement>;
    private readonly cancelOnClickOutside: boolean;
    private onCloseActions: (() => void)[] = [];

    public constructor(context: GameContext, options: FloatMenuOption[], cancelOnClickOutside: boolean = false) {
        this.context = context;
        this.options = options;
        for (const option of this.options) {
            option.menu = this;
        }
        this.cancelOnClickOutside = cancelOnClickOutside;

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
            css["transform-origin"] = "left";
        } else {
            css.right = `${STAGE_SIZE.x - position.x}px`;
            css["max-width"] = `${Math.min(0.45 * STAGE_SIZE.x, position.x - STAGE_SIZE.x * 0.1)}px`;
            css["transform-origin"] = "right";
        }

        if (!forcedDirections.includes(CardinalDirection.Up) && (position.y < STAGE_SIZE.y / 2 || forcedDirections.includes(CardinalDirection.Down))) {
            css.top = `${position.y}px`;
            css["max-height"] = `${Math.min(0.9 * STAGE_SIZE.y, STAGE_SIZE.y * 0.9 - position.y)}px`;
            css["transform-origin"] += " top";
        } else {
            css.bottom = `${STAGE_SIZE.y - position.y}px`;
            css["max-height"] = `${Math.min(0.9 * STAGE_SIZE.y, position.y - STAGE_SIZE.y * 0.1)}px`;
            css["transform-origin"] += " bottom";
        }

        this.element.css(css);
        setTimeout(() => {
            this.context.stage.element.append(this.element);
            this.element.fadeTo(50, 1);
            this.element.animate({ scale: 1 }, { duration: 50, queue: false });
            this.context.stage.registerFloatMenu(this);
        }, 1); // Wait a ms to avoid click anywhere from immediately closing the menu
    }

    public close(cancel: boolean) {
        const This = this;
        this.element.fadeTo(100, 0, function() {
            This.element.remove();
            if (cancel) This.context.sendCancel();
            This.context.stage.unregisterFloatMenu(This);
            for (const action of This.onCloseActions) {
                action();
            }
        });
    }

    public onClose(action: () => void) {
        this.onCloseActions.push(action);
    }

    public onClickOutside() {
        this.close(this.cancelOnClickOutside);
    }
};
