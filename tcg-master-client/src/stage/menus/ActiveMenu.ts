import $ from "jquery";
import { FloatMenu, FloatMenuOption } from "./FloatMenu";
import type { Stage } from "../stage";
import { Gameplay, type Choice } from "../../gameplay";

export class ActiveMenu extends FloatMenu {
    public constructor(stage: Stage) {
        let options: FloatMenuOption[] = [];

        const attackChoice = Gameplay.instance.choices?.find(c => c.type === "attack");
        if (attackChoice) {
            const attacks = stage.state!.self.active!.attacks;
            options = [ ...options, ...attacks.map(a => {
                const element = $("<div>");
                const attackPanel = $("<div>", { class: "attack-panel" });

                const cost = $("<div>", { class: "attack-cost" });
                cost.text(a.cost);
                attackPanel.append(cost);

                const name = $("<div>", { class: "attack-name" });
                name.text(a.name);
                attackPanel.append(name);

                const damage = $("<div>", { class: "attack-damage" });
                damage.text(a.damage ?? "");
                attackPanel.append(damage);

                element.append(attackPanel);

                if (a.text) {
                    const text = $("<div>", { class: "attack-text" });
                    text.html(a.text);
                    element.append(text);
                }

                return FloatMenuOption.fromElement(element, () => {
                    Gameplay.instance.send(`select ${attackChoice.option}`);
                    Gameplay.instance.addPromptListener({
                        once: true,
                        onPrompt: (choices: Choice[]) => {
                            const choice = choices.find(c => c.type === "attack_name" && c.data.name === a.name);
                            if (choice) {
                                Gameplay.instance.send(`select ${choice.option}`);
                                Gameplay.instance.addErrorListener({
                                    once: true,
                                    onError: (_: string) => {
                                        Gameplay.instance.sendCancel();
                                    }
                                });
                            }
                        }
                    });
                });
            }) ];
        }

        const retreatChoice = Gameplay.instance.choices?.find(c => c.type === "retreat");
        if (retreatChoice) {
            options.push(FloatMenuOption.fromText(`Retreat ${Array.from({ length: stage.state!.self.active!.retreatCost }, () => "⚪").join("")}`, () => {
                Gameplay.instance.send(`select ${retreatChoice.option}`);
            }));
        }

        options.push(FloatMenuOption.Cancel);

        super(stage, options);
    }
};
