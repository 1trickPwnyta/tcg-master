import $ from "jquery";
import { Vector } from "./math";
import type { CardState, Player } from "../state";
import { EventHandler } from "../events/EventHandler";
import { EventHandler_CardMove } from "../events/EventHandler_CardMove";
import { EventHandler_Damage } from "../events/EventHandler_Damage";
import { EventHandler_Attack } from "../events/EventHandler_Attack";
import { EventHandler_CoinFlip } from "../events/EventHandler_CoinFlip";
import { EventHandler_Banner } from "../events/EventHandler_Banner";
import { StageObject } from "./objects/StageObject";
import { EventHandler_Trainer } from "../events/EventHandler_Trainer";
import type { FloatMenu } from "./menus/FloatMenu";
import { Card } from "./objects/Card";
import type { IMessagePostProcessor } from "../messages/MessageProcessor";
import type { GameMessage } from "../messages/MessageQueue";
import type { GameContext } from "../GameContext";
import { Renderer_Player } from "./renderers/Renderer_Player";
import { EventHandler_Orientation } from "../events/EventHandler_Orientation";
import { EventHandler_Status } from "../events/EventHandler_Status";
import type { Deck } from "./objects/Deck";
import { EventHandler_Shuffle } from "../events/EventHandler_Shuffle";

export const STAGE_SIZE = new Vector(900, 710);
export const CARD_SIZE = new Vector(96, 132);
export const CARD_OFFSET = CARD_SIZE.y * 0.15;
export const ACTIVE_POSITION = new Vector(STAGE_SIZE.x / 2, STAGE_SIZE.y * 2 / 3);
export const BENCH_POSITION = new Vector(STAGE_SIZE.x / 2, STAGE_SIZE.y * 22 / 25);
export const BENCH_OFFSET = STAGE_SIZE.x / 7;
export const DECK_POSITION = new Vector(STAGE_SIZE.x * 31 / 40, STAGE_SIZE.y * 7 / 11);
export const DISCARD_POSITION = new Vector(STAGE_SIZE.x * 11 / 12, STAGE_SIZE.y * 31 / 44);
export const PRIZE_POSITION = new Vector(STAGE_SIZE.x / 6, STAGE_SIZE.y * 15 / 22);
export const HAND_POSITION = new Vector(STAGE_SIZE.x + CARD_SIZE.x / 2, STAGE_SIZE.y + CARD_SIZE.y / 2);

export enum Perspective {
    Favoring,
    Opposing
};

export type StageEvent = { type: string, args: any };

export class Stage implements IMessagePostProcessor {
    private handlers: Map<string, EventHandler>;
    public readonly context: GameContext;
    private readonly objects: StageObject[] = [];
    private cards: Card[] = [];
    private readonly decks: Map<number, Deck> = new Map<number, Deck>();
    public freeze: boolean = false;
    public readonly once: boolean = false;
    public centerCard: CardState | null = null;
    private floatMenu: FloatMenu | null = null;

    public get element(): JQuery<HTMLElement> {
        return $("#stage");
    }

    public get hand(): JQuery<HTMLElement> {
        return $("#hand");
    }

    public constructor(context: GameContext) {
        this.context = context;
        this.context.stage = this;
        this.handlers = new Map<string, EventHandler>();
        this.handlers.set("banner", new EventHandler_Banner(this.context));
        this.handlers.set("card_move", new EventHandler_CardMove(this.context));
        this.handlers.set("attack", new EventHandler_Attack(this.context));
        this.handlers.set("damage", new EventHandler_Damage(this.context));
        this.handlers.set("coin", new EventHandler_CoinFlip(this.context));
        this.handlers.set("trainer", new EventHandler_Trainer(this.context));
        this.handlers.set("orientation", new EventHandler_Orientation(this.context));
        this.handlers.set("status", new EventHandler_Status(this.context));
        this.handlers.set("shuffle", new EventHandler_Shuffle(this.context));
    }

    public onProcessed(_: GameMessage) {
        this.highlightTargets();
    }

    private highlightTargets() {
        for (const card of this.hand.children()) {
            $(card).find("*").removeClass("selectable");
        }
        for (const card of this.cards) {
            card.element.removeClass("selectable");
        }

        if (this.context.state.choices) {
            const targets = this.context.state.choices.map(c => c.target);

            const playCardChoice = this.context.state.choices.find(c => c.type === "play_card");
            for (const card of this.hand.children()) {
                if (playCardChoice || targets.includes($(card).prop("card_id"))) {
                    $(card).find("*").addClass("selectable");
                }
            }

            for (const card of this.cards) {
                if (targets.includes(card.id)) {
                    card.element.addClass("selectable");
                }
            }
            if (playCardChoice) {
                if (this.context.state.players.self.active) {
                    const active = this.getCard(this.context.state.players.self.active.id)!;
                    active.element.addClass("selectable");
                }
                for (const benched of this.context.state.players.self.bench) {
                    const card = this.getCard(benched.id)!;
                    card.element.addClass("selectable");
                }
            }
        }
    }

    public registerFloatMenu(menu: FloatMenu) {
        if (this.floatMenu) {
            this.floatMenu.close(false);
        }
        this.floatMenu = menu;
    }

    public unregisterFloatMenu(menu: FloatMenu) {
        if (this.floatMenu == menu) {
            this.floatMenu = null;
        }
    }

    public getFloatMenu(): FloatMenu | null {
        return this.floatMenu;
    }

    public isMe(id: number): boolean {
        return id === this.context.state.players.self.id;
    }

    public getPlayer(id: number): Player | null {
        if (id === this.context.state.players.self.id) {
            return this.context.state.players.self;
        } else if (id === this.context.state.players.opponent.id) {
            return this.context.state.players.opponent;
        }

        return null;
    }

    public addObject(object: StageObject) {
        this.objects.push(object);
    }

    public removeObject(object: StageObject) {
        this.objects.splice(this.objects.indexOf(object), 1);
    }

    public getCard(id: number): Card | undefined {
        return this.cards.find(c => c.id === id);
    }

    public addCard(card: Card) {
        this.cards.push(card);
    }

    public removeCard(card: Card) {
        this.cards.splice(this.cards.findIndex(c => c.id === card.id), 1);
    }

    public getDeck(id: number): Deck | undefined {
        return this.decks.get(id);
    }

    public addDeck(deck: Deck) {
        this.decks.set(deck.player, deck);
    }

    public removeDeck(deck: Deck) {
        this.decks.delete(deck.player);
    }

    public incrementHand() {
        const hand = ++(this.context.state.players.opponent.hand as number);
        $("#stage .hand span").text(hand);
    }

    public decrementHand() {
        const hand = --(this.context.state.players.opponent.hand as number);
        $("#stage .hand span").text(hand);
    }

    public handleEvent(event: StageEvent, callback: () => void) {
        const handler = this.handlers.get(event.type);
        if (handler) {
            handler.onEvent(event.args, callback);
        } else {
            console.error(`Attempted to process unknown event type: ${event.type}`);
        }
    }

    public render() {
        if (this.freeze) return;

        for (const object of this.objects.filter(o => !o.persistent)) {
            object.remove();
        }
        
        Renderer_Player.render(this.context, this.context.state.players.self, Perspective.Favoring);
        Renderer_Player.render(this.context, this.context.state.players.opponent, Perspective.Opposing);
        
        this.highlightTargets();
    }

    public onAnywhereClick(event: JQuery.ClickEvent) {
        if (this.floatMenu) {
            const rect = this.floatMenu.element[0].getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
                this.floatMenu.onClickOutside();
            }
        }
    }
};
