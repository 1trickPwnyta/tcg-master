import type { Choice } from "../gameplay";

export type CardState = {
    id: number;
    owner_id: number;
    name: string;
    graphicPath: string;
};

export type PokemonCardState = CardState & {
    damage: number;
    attachments: { cards: CardState[] };
    attacks: { cost: string, name: string, damage?: string, text?: string }[];
    retreatCost: number;
};

export type Player = {
    id: number,
    name: string,
    active?: PokemonCardState,
    bench: PokemonCardState[],
    hand: CardState[] | number,
    discard: CardState[],
    deck: number,
    prizes: number
};

export type State = {
    players: {
        self: Player;
        opponent: Player;
    };
    choices?: Choice[];
};
