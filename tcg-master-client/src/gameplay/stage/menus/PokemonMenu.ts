import $ from "jquery";
import { GameContext } from "../../GameContext";
import { FloatMenu, FloatMenuOption } from "./FloatMenu";
import type { PokemonCard } from "../objects/PokemonCard";

export abstract class PokemonMenu extends FloatMenu {
    public constructor(context: GameContext, card: PokemonCard, options: FloatMenuOption[]) {
        const allOptions = [ ...options ];

        const powerChoice = context.state.choices?.find(c => c.type === "use_power");
        if (card.state.power && powerChoice) {
            const element = $("<div>", { class: "power-panel" });
            element.text(`Pokémon Power: ${card.state.power.name}`);
            allOptions.push(FloatMenuOption.fromElement(element, () => {
                powerChoice.select(choices => {
                    const choice = choices.find(c => c.target === card.id);
                    choice?.select(undefined, () => context.sendCancel());
                });
            }));
        }

        const discardTrainerCardPokemonChoice = context.state.choices?.find(c => c.type === "discard_trainer_pokemon");
        if (discardTrainerCardPokemonChoice && card.state.isTrainerCardPokemon) {
            allOptions.push(FloatMenuOption.fromText(`Discard ${card.name}`, () => {
                discardTrainerCardPokemonChoice.select(choices => {
                    const choice = choices.find(c => c.target === card.id);
                    choice?.select();
                });
            }));
        }

        allOptions.push(FloatMenuOption.cancel(context));

        super(context, allOptions);
    }
}