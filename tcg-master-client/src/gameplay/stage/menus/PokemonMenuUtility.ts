import $ from "jquery";
import type { GameContext } from "../../GameContext";
import type { PokemonCardState } from "../../state";
import { FloatMenuOption } from "./FloatMenu";

export class PokemonMenuUtility {
    public static makePowerOption(context: GameContext, state: PokemonCardState): FloatMenuOption | undefined {
        const powerChoice = context.state.choices?.find(c => c.type === "use_power");
        if (state.power && powerChoice) {
            const element = $("<div>", { class: "power-panel" });
            element.text(`Pokémon Power: ${state.power.name}`);
            return FloatMenuOption.fromElement(element, () => {
                powerChoice.select();
                context.game.addPromptPostProcessor({
                    onProcessed: () => {
                        const choice = context.state.choices!.find(c => c.target === state.id);
                        if (choice) {
                            choice.select();
                            context.game.addErrorPostProcessor({
                                onProcessed: () => context.sendCancel()
                            })
                        }
                    }
                });
            });
        }
    }
}