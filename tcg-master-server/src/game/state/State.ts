import { MainEngine } from "../engine/MainEngine.js";
import { ClientSerialize, Serialize } from "./serializer.js";

export abstract class State {
    @Serialize() @ClientSerialize()
    public readonly id: number;

    public readonly engine: MainEngine;

    public constructor(id: number, engine: MainEngine) {
        this.id = id;
        this.engine = engine;
    }
};
