import type { GameContext } from "../../gameplay";

export abstract class EventHandler {
    protected context: GameContext;

    public constructor(context: GameContext) {
        this.context = context;
    }

    public abstract onEvent(args: any, callback: () => void): void;
};
