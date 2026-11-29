import { AcceptanceReport } from "../../AcceptanceReport.js";
import { Choice } from "../state/interrupts/Choice.js";
import { Interrupt } from "../state/interrupts/Interrupt.js";
import { TrainerContext } from "./TrainerContext.js";
import { TrainerWorker } from "./TrainerWorker.js";

export class TrainerWorker_Discard extends TrainerWorker {
    private readonly amount: number | "all";

    public constructor(args: any) {
        super();
        this.amount = args.amount;
    }

    private getTargetChoices(context: TrainerContext): Choice[] {
        return this.getValidChoices(context, context.player.hand.cards.map(c => new Choice(c)));
    }

    public override validate(context: TrainerContext): AcceptanceReport {
        if (this.amount !== "all" && this.getTargetChoices(context).length < this.amount) {
            return AcceptanceReport.Rejected("You don't have enough cards in your hand to discard.");
        }

        return AcceptanceReport.Accepted;
    }

    public override acquireTargets(context: TrainerContext): Interrupt | null {
        if (this.amount !== "all") {
            for (let i = 0; i < this.amount; i++) {
                const target = context.nextTarget();
                if (!target) {
                    return this.generateInterrupt(context)
                        .withPrompt("Select a card from your hand to discard.")
                        .withChoices(this.getTargetChoices(context));
                }
            }
        }

        return null;
    }

    public override execute(context: TrainerContext): void {
        if (this.amount === "all") {
            let card;
            while ((card = context.player.hand.cards.find(c => c.id !== context.card.id))) {
                card.discard();
            }
        } else {
            for (let i = 0; i < this.amount; i++) {
                const card = context.nextTargetCard()!;
                card.discard();
            }
        }
    }
};
