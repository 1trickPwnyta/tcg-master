import { Game } from "../state/Game.js";
import { MainEngine } from "./MainEngine.js";

export abstract class SubEngine {
    protected readonly engine: MainEngine;
    
    public constructor(game: MainEngine) {
        this.engine = game;
    }

    protected get state(): Game {
        return this.engine.game;
    }
};
