import $ from "jquery";
import { EventQueue, type GameEvent, type IEventConsumer } from "./events";
import { io, Socket } from "socket.io-client";
import { UI } from "./ui";
import { PvP } from "./pvp";
import config from "../config.json" with { type: "json" };
import { Storage } from "./storage";
import { Stage, STAGE_SIZE, type StageEvent } from "./stage/stage";
import type { State } from "./stage/state";
import { FloatMenu, FloatMenuOption } from "./stage/menus/FloatMenu";
import { Vector } from "./stage/math";

export type Choice = {
    option: string;
    target: string | number | null;
    type?: string;
    parts: any[];
    data: any;
};

export interface IPromptListener {
    onPrompt(choices: Choice[]): void;
    once: boolean;
};

export interface IErrorListener {
    onError(error: string): void;
    once: boolean;
}

export class Gameplay implements IEventConsumer {
    private static _instance?: Gameplay;

    public static get instance(): Gameplay {
        return Gameplay._instance!;
    }

    public static startVsCom() {
        UI.switchToApp($("#gameplay"), () => {
            const socket = io(config.server, {
                timeout: 600000,
                reconnection: true,
                reconnectionAttempts: Infinity,
                reconnectionDelay: 1000
            });
            socket.on("START", () => Gameplay.start(socket));
            socket.emit("START", {
                name: Storage.User!.name,
                opponent: "com"
            });
        });
    }

    public static startVsHuman() {
        UI.setWaitMessage("Searching for another player...");
        UI.switchToApp($("#waiting"), () => PvP.match(socket => {
            UI.switchToApp($("#gameplay"), () => Gameplay.start(socket));
        }));
    }

    public static start(socket: Socket) {
        Gameplay._instance = new Gameplay(socket);
        Gameplay._instance.start();
        $("#input")[0].focus();
        socket.emit("JOIN");
    }

    private readonly socket;
    private readonly events: EventQueue;
    private _busy: boolean = false;
    private lastLogEntry: number = -1;
    private syncInterval: any;
    private stage: Stage;
    private dirty: boolean = false;
    private _choices: Choice[] | null = null;
    private promptListeners: IPromptListener[] = [];
    private errorListeners: IErrorListener[] = [];

    public get busy(): boolean {
        return this._busy;
    }

    public get choices(): Choice[] | null {
        if (this._choices) return [ ...this._choices ];
        else return null;
    }

    private constructor(socket: Socket) {
        this.socket = socket;
        this.stage = new Stage();
        this.addPromptListener(this.stage);
        this.events = new EventQueue(this, this.socket);
    }

    public addPromptListener(listener: IPromptListener) {
        this.promptListeners.push(listener);
    }

    public addErrorListener(listener: IErrorListener) {
        this.errorListeners.push(listener);
    }

    private start() {
        this.syncInterval = setInterval(() => {
            if (this.dirty) {
                this.socket.emit("SYNC");
            }
        }, 5000);
        this.update();
    }

    public send(input: string) {
        const log = $("#console");
        log.append(`<span class="user-input">&gt; ${input}</span><br />`);
        log.scrollTop(log[0].scrollHeight);
        this.socket.emit("CMD", input);
        $("#input")[0].focus();
    }

    public sendCancel() {
        const cancelChoice = this.choices?.find(c => c.type === "cancel");
        if (cancelChoice) {
            this.send(`select ${cancelChoice.option}`);
        }
    }

    public consumeEvent(event: GameEvent) {
        this.dirty = true;

        if (this.busy && !event.urgent) {
            return false;
        }

        switch (event.code) {
            case "MSG":
                if (event.payload.tokens.length) {
                    this._busy = true;
                    this.processMessage(event.payload);
                } else {
                    this.nextLine();
                }
                break;
            case "EVENT":
                this._busy = true;
                this.processEvent(JSON.parse(event.payload) as StageEvent);
                break;
            case "INFO":this.processInfo(event.payload); break;
            case "LOG": this.processMessage(event.payload); break;
            case "SHOW": this.showcase(event.payload as string); break;
            case "VIEW": this.showcase(event.payload as string); break;
            case "ASK": this.processPrompt(event.payload); break;
            case "WAIT": this.wait(); break;
            case "SYNC": this.sync(JSON.parse(event.payload) as State); break;
            case "ERR": this.processError(event.payload); break;
            case "NEW": this.newGame(); break;
            case "END": this.gameOver(); break;
            default:
                console.error(`Unsupported event code: ${event.code}`);
                break;
        }

        if (!this._busy) {
            this.update();
        }
    }

    private update() {
        this._busy = false;
        const next = this.events.next();
        if (next) {
            this.consumeEvent(next);
        }
    }

    private sync(state: State) {
        this.stage.update(state);
        this.dirty = false;
    }

    private detokenize(tokens: { name: string, type?: string }[]): string {
        return tokens.map(t => {
            if (t.type) {
                return `<span class="token_${t.type}">${t.name}</span>`;
            } else {
                return t.name;
            }
        }).join(" ").replaceAll(/\s([\.!\?,;:'])/g, "$1");
    }

    private nextLine() {
        const log = $("#console");
        log.append("<br />");
        log.scrollTop(log[0].scrollHeight);
    }

    private processEvent(event: StageEvent) {
        this.stage.handleEvent(event, () => this.update());
    }

    private processMessage(entry: { id: number, tokens: { name: string, type?: string }[] }) {
        if (entry.id < 0 || this.lastLogEntry < entry.id) {
            const log = $("#console");
            log.append(this.detokenize(entry.tokens));
            this.nextLine();
            if (entry.id >= 0) {
                this.lastLogEntry = entry.id;
            }
        }
        this.update();
    }

    private processInfo(tokens: { name: string, type?: string }[]) {
        const log = $("#console");
        log.append(this.detokenize(tokens));
        this.nextLine();
    }

    private processError(tokens: { name: string, type?: string }[]) {
        this.processInfo(tokens);
        for (const listener of this.errorListeners) {
            listener.onError(tokens.map(t => t.name).join(" "));
        }
        this.errorListeners = this.errorListeners.filter(l => !l.once);
    }

    private processPrompt(prompt: { text: any[], choices: Choice[] }) {
        this._choices = prompt.choices;
        const text = this.detokenize(prompt.text);
        $("#prompt").html(text);

        $("#instruction").html(`<span>${text}</span>`);
        const nonTargetChoices = prompt.choices.filter(c => c.type !== "cancel" && (typeof c.target !== "number" || (!this.stage.getCard(c.target) && !this.stage.hand.children().filter(function() {
            return $(this).prop("card_id") === c.target;
        }).length)));
        if (nonTargetChoices.length) {
            const choose = $("<button>");
            choose.text("Choose...");
            const openMenu = () => {
                const menu = new FloatMenu(this.stage, nonTargetChoices.map(c => FloatMenuOption.fromText(this.detokenize(c.parts), () => {
                    this.send(`select ${c.option}`);
                })), false);
                let x = choose[0].getBoundingClientRect().right;
                const rect = this.stage.element[0].getBoundingClientRect();
                x = Math.min(rect.right, x);
                x = Math.max(rect.left, x);
                x = (x - rect.left) / rect.width * STAGE_SIZE.x;
                menu.open(new Vector(x, STAGE_SIZE.y));
            };
            choose.on("click", openMenu);
            $("#instruction").append(choose);
            setTimeout(openMenu, 1); // Wait to ensure the button has been placed and we can calculate the position
        }
        const cancelChoice = prompt.choices.find(c => c.type === "cancel");
        if (cancelChoice) {
            const cancel = $("<button>");
            cancel.text("Cancel");
            cancel.on("click", () => {
                this.sendCancel();
            });
            $("#instruction").append(cancel);
        }

        $("#choices").html(prompt.choices.map(c => `[${c.option}] ` + this.detokenize(c.parts)).join("<br />"));
        for (const listener of this.promptListeners) {
            listener.onPrompt(this._choices);
        }
        this.promptListeners = this.promptListeners.filter(l => !l.once);
    }

    private wait() {
        this._choices = null;
        $("#prompt").text("Please stand by...");
        $("#instruction").text("Please stand by...");
        $("#choices").html("");
    }

    private newGame() {
        $("#console").empty();
        $("#prompt").text("Setting up...");
        $("#choices").html("");
        $("#showcase").html("");
    }

    private gameOver() {
        clearInterval(this.syncInterval);
        $("#prompt").text("Game over!");
        $("#choices").html("");
    }

    public showcase(path: string) {
        const showcase = $("#showcase");
        const currentImage = showcase.find("div");
        if (currentImage.length) {
            currentImage.fadeOut(200, function() { $(this).remove(); });
        }
        const image = $("<div>");
        image.css("background-image", `url("/card-images/${path}")`);
        image.css("display", "none");
        showcase.append(image);
        image.fadeIn(200);
    }

    public onAnywhereClick(event: JQuery.ClickEvent) {
        this.stage.onAnywhereClick(event);
    }
};
