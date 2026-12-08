import $ from "jquery";
import { Gameplay } from "./gameplay/Gameplay";
import { UI } from "./ui";
import { Storage } from "./storage";
import { io } from "socket.io-client";
import config from "../config.json" with { type: "json" };
import { PvP } from "./pvp";
import { authenticate } from "./api/auth";

declare global {
    var submitName: (e: Event) => void;
    var newGameCom: () => void;
    var newGameHuman: () => void;
    var resumeGame: (id: number) => void;
    var formSubmit: (e: Event) => void;
}

globalThis.submitName = async (e: Event) => {
    e.preventDefault();
    const input = $("#name-input");
    const name = input.val() as string;
    const authenticated = await authenticate(name);
    if (authenticated) {
        $("#name-dialog").css("opacity", 0);
        $("#hi").fadeTo(500, 0);
        $("#thanks").fadeTo(500, 1, function() { setTimeout(() => UI.switchToApp($("#main-menu")), 1000) });
    } else {
        alert("Invalid name.");
    }
};

globalThis.newGameCom = () => {
    UI.switchToApp($("#gameplay"), () => {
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
};

globalThis.newGameHuman = () => {
    UI.setWaitMessage("Searching for another player...");
    UI.switchToApp($("#waiting"), () => PvP.match(socket => {
        UI.switchToApp($("#gameplay"), () => Gameplay.start(socket));
    }));
};

globalThis.resumeGame = (id: number) => {
    UI.switchToApp($("#gameplay"), () => {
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
};

globalThis.formSubmit = (e: Event) => {
    e.preventDefault();
    const form = $("#input-form");
    const input = form.find("input[type=\"text\"]").val() as string;
    form.trigger("reset");
    Gameplay.instance.getContext().send(input.trim());
};