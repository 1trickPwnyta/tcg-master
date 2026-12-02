import $ from "jquery";
import { MessageQueue, type GameMessage, type IMessageConsumer } from "./stage/messages/MessageQueue";
import { Socket } from "socket.io-client";
import { Stage } from "./stage/Stage";
import type { State } from "./stage/state";
import { UI } from "./ui";
import { MessageProcessor, type IMessagePostProcessor } from "./stage/messages/MessageProcessor";
import { MessageProcessor_Message } from "./stage/messages/MessageProcessor_Message";
import { MessageProcessor_Event } from "./stage/messages/MessageProcessor_Event";
import { MessageProcessor_Showcase } from "./stage/messages/MessageProcessor_Showcase";
import { MessageProcessor_Prompt } from "./stage/messages/MessageProcessor_Prompt";
import { MessageProcessor_Wait } from "./stage/messages/MessageProcessor_Wait";
import { MessageProcessor_Sync } from "./stage/messages/MessageProcessor_Sync";
import { MessageProcessor_NewGame } from "./stage/messages/MessageProcessor_NewGame";
import { MessageProcessor_Error } from "./stage/messages/MessageProcessor_Error";
import { MessageProcessor_GameOver } from "./stage/messages/MessageProcessor_GameOver";

export class Choice {
    private readonly context: GameContext;
    public readonly option: string;
    public readonly target: string | number | null;
    public readonly label?: string;
    public readonly mode: "menu" | "button" | "none";
    public readonly type?: string;
    public readonly parts: any[];
    public readonly data: any;

    public constructor(context: GameContext, choice: any) {
        this.context = context;
        this.option = choice.option;
        this.target = choice.target;
        this.label = choice.label;
        this.mode = choice.mode;
        this.type = choice.type;
        this.parts = choice.parts;
        this.data = choice.data;
    }

    public select() {
        if (this.context.state.choices?.some(c => c.type === this.type && c.option === this.option)) {
            this.context.send(`select ${this.option}`);
        }
    }
};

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

export class Gameplay implements IMessageConsumer {
    private static _instance?: Gameplay;

    public static get instance(): Gameplay {
        return Gameplay._instance!;
    }

    public static start(socket: Socket) {
        Gameplay._instance = new Gameplay(socket);
        Gameplay._instance.start();
        $("#input")[0].focus();
        socket.emit("JOIN");
    }

    private readonly socket;
    private stage: Stage;
    private readonly events: MessageQueue;
    private readonly messageProcessors: Map<string, MessageProcessor>;
    private readonly ui: UI;
    private _processing: number = 0;
    private syncInterval: any;
    private dirty: boolean = false;
    private readonly promptProcessor: MessageProcessor_Prompt;
    private readonly errorProcessor: MessageProcessor_Error;

    public get busy(): boolean {
        return this._processing > 0;
    }

    private constructor(socket: Socket) {
        this.socket = socket;
        this.stage = new Stage(this.getContext());
        this.ui = new UI();

        const context = { game: this, ui: this.ui, stage: this.stage };
        this.events = new MessageQueue(this, this.socket);
        this.promptProcessor = new MessageProcessor_Prompt(context);
        this.errorProcessor = new MessageProcessor_Error(context);
        this.addPromptPostProcessor(this.stage, false);
        const waitProcessor = new MessageProcessor_Wait(context);
        waitProcessor.addPostProcessor(this.stage, false);

        this.messageProcessors = new Map<string, MessageProcessor>();
        this.messageProcessors.set("MSG", new MessageProcessor_Message(context));
        this.messageProcessors.set("INFO", this.messageProcessors.get("MSG")!);
        this.messageProcessors.set("EVENT", new MessageProcessor_Event(context));
        this.messageProcessors.set("SHOW", new MessageProcessor_Showcase(context));
        this.messageProcessors.set("VIEW", this.messageProcessors.get("SHOW")!);
        this.messageProcessors.set("ASK", this.promptProcessor);
        this.messageProcessors.set("WAIT", waitProcessor);
        this.messageProcessors.set("SYNC", new MessageProcessor_Sync(context));
        this.messageProcessors.set("ERR", this.errorProcessor);
        this.messageProcessors.set("NEW", new MessageProcessor_NewGame(context));
        this.messageProcessors.set("END", new MessageProcessor_GameOver(context));
    }

    private start() {
        this.syncInterval = setInterval(() => {
            if (this.dirty) {
                this.socket.emit("SYNC");
            }
        }, 5000);
        this.update();
    }

    private update() {
        if (this.events.any && !this.busy) {
            const next = this.events.next()!;
            this.consumeMessage(next);
        }
    }

    public getContext(): GameContext {
        const context = new GameContext(this, this.socket);
        context.stage = this.stage;
        context.state = this.stage?.context.state;
        return context;
    };

    public addPromptPostProcessor(processor: IMessagePostProcessor, ephemeral: boolean = true) {
        this.promptProcessor.addPostProcessor(processor, ephemeral);
    }

    public addErrorPostProcessor(processor: IMessagePostProcessor, ephemeral: boolean = true) {
        this.errorProcessor.addPostProcessor(processor, ephemeral);
    }

    public clearDirty() {
        this.dirty = false;
    }

    public clearSyncInterval() {
        clearInterval(this.syncInterval);
    }

    public consumeMessage(message: GameMessage) {
        this.dirty = true;

        if (this.busy && !message.urgent) {
            return;
        }

        if (message.code !== "ERR") {
            this.errorProcessor.clearPostProcessors();
        }

        const processor = this.messageProcessors.get(message.code);
        if (processor) {
            this._processing++;
            processor.processMessage(message, () => {
                this._processing--;
                this.update();
            });
        } else {
            console.error(`Unsupported message code: ${message.code}`);
        }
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
