import $ from "jquery";
import type { Socket } from "socket.io-client";
import type { Stage } from "./stage/Stage";
import type { State } from "./state";
import type { Gameplay } from "./Gameplay";

export class GameContext {
    public readonly game: Gameplay;
    private readonly socket: Socket;
    private _stage?: Stage;
    private _state?: State;

    public get stage(): Stage {
        return this._stage!;
    }

    public set stage(stage: Stage) {
        this._stage = stage;
    }

    public get state(): State {
        return this._state!;
    }

    public set state(state: State) {
        this._state = state;
    }

    public constructor(game: Gameplay, socket: Socket) {
        this.game = game;
        this.socket = socket;
    }

    public send(input: string) {
        const log = $("#console");
        log.append(`<span class="user-input">&gt; ${input}</span><br />`);
        log.scrollTop(log[0].scrollHeight);
        this.socket.emit("CMD", input);
        $("#input")[0].focus();
    }

    public sendCancel() {
        const cancelChoice = this.state.choices?.find(c => c.type === "cancel");
        cancelChoice?.select();
    }
};