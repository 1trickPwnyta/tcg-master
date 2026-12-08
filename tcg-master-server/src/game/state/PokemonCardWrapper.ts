import { StatusDefOf } from "../../defs/defof/StatusDefOf.js";
import { PokemonCardDef } from "../../defs/PokemonCardDef.js";
import { StatusDef } from "../../defs/StatusDef.js";
import { IToken } from "../../IToken.js";
import { GameEngine } from "../engine/GameEngine.js";
import { MainEngine } from "../engine/MainEngine.js";
import { Card } from "./Card.js";
import { Location } from "./Location.js";
import { PokemonCard } from "./PokemonCard.js";
import { ClientSerialize, Serializable, Serialize } from "./serializer.js";

@Serializable()
export class PokemonCardWrapper extends PokemonCard {
    private static nextId: number = 1000000000;

    @ClientSerialize()
    public readonly isWrapper: boolean = true;

    @Serialize()
    public readonly wrapped: Card;

    public override get token(): IToken {
        return this.wrapped.token;
    }

    public constructor(engine: MainEngine, def: PokemonCardDef, wrapped: Card) {
        super(PokemonCardWrapper.nextId++, engine, def, wrapped.owner);
        this.wrapped = wrapped;
    }

    public override notify_postmove(_oldLocation: Location, newLocation: Location): void {
        if (!this.inPlay) {
            newLocation.cards.splice(newLocation.cards.indexOf(this), 1);
            newLocation.add(this.wrapped, false);
        }
    }

    public override cantAttackReason(): string | null {
        return "its rules";
    }

    public override cantRetreatReason(): string | null {
        return "its rules";
    }

    public override giveStatus(def: StatusDef, args?: any): void {
        if ([ StatusDefOf.Sleep, StatusDefOf.Confusion, StatusDefOf.Paralysis, StatusDefOf.Poison ].includes(def)) {
            this.engine.send(this, "cannot be Asleep, Confused, Paralyzed, or Poisoned.")
            return;
        }

        super.giveStatus(def, args);
    }
};
