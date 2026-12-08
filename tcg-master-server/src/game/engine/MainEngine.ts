import { ClientEvent } from "../../Client.js";
import { Card } from "../state/Card.js";
import { Game } from "../state/Game.js";
import { Interrupt } from "../state/interrupts/Interrupt.js";
import { IllegalMoveError } from "../state/interrupts/InterruptResolver.js";
import { Player } from "../state/Player.js";
import { InterruptEngine } from "./InterruptEngine.js";
import { SearchEngine } from "./SearchEngine.js";
import { SetupEngine } from "./SetupEngine.js";
import { TurnEngine } from "./TurnEngine.js";

export abstract class MainEngine {
    protected _game?: Game;
    public abstract simulation: boolean;

    public readonly setup: SetupEngine;
    public readonly turns: TurnEngine;
    public readonly interrupts: InterruptEngine;
    public readonly search: SearchEngine;

    public constructor() {
        this.setup = new SetupEngine(this);
        this.turns = new TurnEngine(this);
        this.interrupts = new InterruptEngine(this);
        this.search = new SearchEngine(this);
    }

    public get game(): Game {
        return this._game!;
    }

    public saveGame() { }

    public end(winner_id: number, ...message: any[]) {
        this.game.interrupt = null;
        this.game.winner_id = winner_id;
    }

    public sendInterrupt(interrupt: Interrupt) { }

    public send(...parts: any[]) { }

    public sendTo(player: Player, ...parts: any[]) { }

    public sendToWithId(player: Player, id: number, ...parts: any[]) { }

    public sendEvent(event: ClientEvent, ...message: any[]) { };

    public sendEventTo(player: Player, event: ClientEvent, ...message: any[]) { }

    public sendSync() { }

    public showcase(card: Card) { }

    public sendError(player: Player, message: string) {
        throw new IllegalMoveError(message);
    }

    public sendWait(player: Player) { }

    public sendEndOfTurn() { }
};
