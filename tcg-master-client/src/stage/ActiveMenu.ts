import $ from "jquery";
import { FloatMenu, FloatMenuOption } from "./FloatMenu";
import type { Stage } from "./stage";

export class ActiveMenu extends FloatMenu {
    public constructor(stage: Stage) {
        const attacks = stage.state!.self.active!.attacks;
        const attackOptions = attacks.map(a => {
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

            return FloatMenuOption.fromElement(element);
        });



        super(stage, [ ...attackOptions ]);
    }
};
