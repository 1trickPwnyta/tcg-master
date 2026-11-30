import { Attack } from "../../attacks/Attack.js";
import { Serializable } from "../serializer.js";
import { Choice } from "./Choice.js";

@Serializable()
export class AttackChoice extends Choice {
    private readonly attack: Attack;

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
