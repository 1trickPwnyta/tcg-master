import $ from "jquery";
import { App } from "./App";
import config from "../../config.json" with { type: "json" };
import { io, Socket } from "socket.io-client";
import { Gameplay } from "../gameplay/Gameplay";
import { Storage } from "../storage";

class App_Gameplay extends App {
    protected get element(): JQuery<HTMLElement> {
        return $("#gameplay");
    }

    public newGameCom() {
        this.open(() => {
            const socket = io(config.server, {
                timeout: 600000,
                reconnection: true,
                reconnectionAttempts: Infinity,
                reconnectionDelay: 1000
            });
            socket.on("START", () => Gameplay.start(socket));
            socket.emit("START", {
                auth: Storage.User!.token,
                opponent: "com"
            });
        });
    }

    public onMatched(socket: Socket) {
        this.open(() => Gameplay.start(socket));
    }

    public resumeGame(id: number) {
        this.open(() => {
            const socket = io(config.server, {
                timeout: 600000,
                reconnection: true,
                reconnectionAttempts: Infinity,
                reconnectionDelay: 1000
            });
            socket.on("RESUME", () => Gameplay.start(socket));
            socket.emit("RESUME", {
                auth: Storage.User!.token,
                game: id
            });
        });
    }
}

export const GameplayApp = new App_Gameplay();
