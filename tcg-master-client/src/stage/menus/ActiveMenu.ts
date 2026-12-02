import $ from "jquery";
import { FloatMenu, FloatMenuOption } from "./FloatMenu";
import { type Choice, type GameContext } from "../../gameplay";
import type { GameMessage } from "../messages/MessageQueue";

export class ActiveMenu extends FloatMenu {
    public constructor(context: GameContext) {
        let options: FloatMenuOption[] = [];

        const attackChoice = context.state.choices?.find(c => c.type === "attack");
        if (attackChoice) {
            const attacks = context.state.players.self.active!.attacks;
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
                    attackChoice.select();
                    context.game.addPromptPostProcessor({
                        onProcessed: () => {
                            const choice = context.state.choices!.find(c => c.type === "attack_name" && c.data.name === a.name);
                            if (choice) {
                                choice.select();
                                context.game.addErrorPostProcessor({
                                    onProcessed: () => context.sendCancel()
                                });
                            }
                        }
                    });
                });
            }) ];
        }

        const retreatChoice = context.state.choices?.find(c => c.type === "retreat");
        if (retreatChoice) {
            options.push(FloatMenuOption.fromText(`Retreat ${Array.from({ length: context.state.players.self.active!.retreatCost }, () => "⚪").join("")}`, () => {
                retreatChoice.select();
            }));
        }

        options.push(FloatMenuOption.cancel(context));

        super(context, options);
    }
};
