import { Game } from "../state/Game.js";
import { MainEngine } from "./MainEngine.js";

export class SimulationEngine extends MainEngine {
    public override readonly simulation: boolean = true;
    
    public constructor() {
        super();
    }

    public startSimulation(game: Game) {
        this._game = game;
    }
};
