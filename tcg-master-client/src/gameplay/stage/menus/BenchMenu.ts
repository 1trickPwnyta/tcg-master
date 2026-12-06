import type { GameContext } from "../../GameContext";
import type { PokemonCardState } from "../../state";
import type { Card } from "../objects/Card";
import { FloatMenu, FloatMenuOption } from "./FloatMenu";
import { PokemonMenuUtility } from "./PokemonMenuUtility";

export class BenchMenu extends FloatMenu {
    public constructor(context: GameContext, benchedCard: Card) {
        let options: FloatMenuOption[] = [];

        const powerOption = PokemonMenuUtility.makePowerOption(context, benchedCard.state as PokemonCardState);
        if (powerOption) {
            options.push(powerOption);
        }

        const retreatChoice = context.state.choices?.find(c => c.type === "retreat");
        if (retreatChoice) {
            const active = context.state.players.self.active!;
            options.push(FloatMenuOption.fromText(`Retreat ${active.name} ${active.retreatCost ? "(" + Array.from({ length: active.retreatCost }, () => "⚪").join("") + ")" : ""} and switch in ${benchedCard.name}`, () => {
                retreatChoice.select();
                context.game.addPromptPostProcessor({
                    onProcessed: () => {
                        const choice = context.state.choices!.find(c => c.target === benchedCard.id);
                        choice?.select();
                    }
                });
            }));
        }

        options.push(FloatMenuOption.cancel(context));

        super(context, options);
    }
};
