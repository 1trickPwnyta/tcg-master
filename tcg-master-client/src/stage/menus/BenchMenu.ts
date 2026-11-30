import { Gameplay, type Choice } from "../../gameplay";
import type { Card } from "../cards";
import type { Stage } from "../stage";
import { FloatMenu, FloatMenuOption } from "./FloatMenu";

export class BenchMenu extends FloatMenu {
    public constructor(stage: Stage, benchedCard: Card) {
        let options: FloatMenuOption[] = [];

        const retreatChoice = Gameplay.instance.choices?.find(c => c.type === "retreat");
        if (retreatChoice) {
            const active = stage.state!.self.active!;
            options.push(FloatMenuOption.fromText(`Retreat ${active.name} ${active.retreatCost ? "(" + Array.from({ length: active.retreatCost }, () => "⚪").join("") + ")" : ""} and switch in ${benchedCard.name}`, () => {
                Gameplay.instance.send(`select ${retreatChoice.option}`);
                Gameplay.instance.addPromptListener({
                    once: true,
                    onPrompt: (choices: Choice[]) => {
                        const choice = choices.find(c => c.target === benchedCard.id);
                        if (choice) {
                            Gameplay.instance.send(`select ${choice.option}`);
                        }
                    }
                });
            }));
        }

        options.push(FloatMenuOption.Cancel);

        super(stage, options);
    }
};
