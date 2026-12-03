import type { GameContext } from "../../GameContext";
import type { PokemonCardState } from "../../state";
import { PokemonCard } from "../objects/PokemonCard";
import { BENCH_OFFSET, BENCH_POSITION, type Perspective } from "../Stage";

export class Renderer_Bench {
    public static render(context: GameContext, bench: PokemonCardState[], perspective: Perspective) {
        let benchPosition = BENCH_POSITION.translate(-(bench.length - 1) * BENCH_OFFSET / 2, 0);
        for (let i = 0; i < bench.length; i++) {
            const card = new PokemonCard(context, bench[i]);
            card.position = benchPosition;
            card.perspective = perspective;
            card.render();
            benchPosition = benchPosition.translate(BENCH_OFFSET, 0);
        }
    }
};
