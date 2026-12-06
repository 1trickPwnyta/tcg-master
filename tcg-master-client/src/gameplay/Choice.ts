import type { GameContext } from "./GameContext";

export class Choice {
    private readonly context: GameContext;
    public readonly option: string;
    public readonly target: string | number | null;
    public readonly label?: string;
    public readonly mode: "menu" | "button" | "none";
    public readonly type?: string;
    public readonly parts: any[];
    public readonly data: any;

    public constructor(context: GameContext, choice: any) {
        this.context = context;
        this.option = choice.option;
        this.target = choice.target;
        this.label = choice.label;
        this.mode = choice.mode;
        this.type = choice.type;
        this.parts = choice.parts;
        this.data = choice.data;
    }

    public select(next?: (choices: Choice[]) => void, error?: () => void) {
        if (this.context.state.choices?.some(c => c.type === this.type && c.option === this.option)) {
            this.context.send(`select ${this.option}`);
            if (next) {
                this.context.game.addPromptPostProcessor({ onProcessed: () => next(this.context.state.choices!) });
            }
            if (error) {
                this.context.game.addErrorPostProcessor({ onProcessed: error });
            }
        }
    }
};