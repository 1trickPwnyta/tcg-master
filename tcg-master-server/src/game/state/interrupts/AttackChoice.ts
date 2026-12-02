import { Attack } from "../../attacks/Attack.js";
import { Serializable, Serialize } from "../serializer.js";
import { Choice, ChoiceMode } from "./Choice.js";

@Serializable()
export class AttackChoice extends Choice {
    private readonly attack: Attack;

    @Serialize()
    public override readonly mode: ChoiceMode = ChoiceMode.None;

    public override get data(): any {
        return {
            cost: this.attack.cost.map(e => e.symbol).join(""),
            name: this.attack.name,
            damage: this.attack.damageLabel,
            text: this.attack.text
        };
    }

    public constructor(attack: Attack) {
        super(attack);
        this.attack = attack;
    }
};
