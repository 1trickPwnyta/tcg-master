import $ from "jquery";
import { FloatMenuOption } from "./FloatMenu";
import type { GameContext } from "../../GameContext";
import { PokemonMenu } from "./PokemonMenu";
import type { PokemonCard } from "../objects/PokemonCard";

export class ActiveMenu extends PokemonMenu {
    public constructor(context: GameContext) {
        let options: FloatMenuOption[] = [];

        const active = context.stage.getCard(context.state.players.self.active!.id) as PokemonCard;

        const attackChoice = context.state.choices?.find(c => c.type === "attack");
        if (attackChoice) {
            const attacks = active.state.attacks;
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
                    attackChoice.select(choices => {
                        const choice = choices.find(c => c.type === "attack_name" && c.data.name === a.name);
                        choice?.select(undefined, () => context.sendCancel());
                    });
                });
            }) ];
        }

        const retreatChoice = context.state.choices?.find(c => c.type === "retreat");
        if (retreatChoice) {
            options.push(FloatMenuOption.fromText(`Retreat ${Array.from({ length: active.state.retreatCost }, () => "⚪").join("")}`, () => {
                retreatChoice.select();
            }));
        }

        super(context, active, options);
    }
};
