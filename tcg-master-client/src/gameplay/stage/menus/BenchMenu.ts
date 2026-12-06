import type { GameContext } from "../../GameContext";
import type { PokemonCard } from "../objects/PokemonCard";
import { FloatMenuOption } from "./FloatMenu";
import { PokemonMenu } from "./PokemonMenu";

export class BenchMenu extends PokemonMenu {
    public constructor(context: GameContext, benchedCard: PokemonCard) {
        let options: FloatMenuOption[] = [];

        const retreatChoice = context.state.choices?.find(c => c.type === "retreat");
        if (retreatChoice) {
            const active = context.state.players.self.active!;
            options.push(FloatMenuOption.fromText(`Retreat ${active.name} ${active.retreatCost ? "(" + Array.from({ length: active.retreatCost }, () => "⚪").join("") + ")" : ""} and switch in ${benchedCard.name}`, () => {
                retreatChoice.select(choices => {
                    const choice = choices.find(c => c.target === benchedCard.id);
                    choice?.select();
                });
            }));
        }

        super(context, benchedCard, options);
    }
};
