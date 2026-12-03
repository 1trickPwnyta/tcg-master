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
import { PokemonCard } from "./objects/PokemonCard";
import type { IMessagePostProcessor } from "../messages/MessageProcessor";
import type { GameMessage } from "../messages/MessageQueue";
import type { GameContext } from "../GameContext";
import type { Choice } from "../Choice";

export const STAGE_SIZE = new Vector(600, 600);
export const CARD_SIZE = new Vector(72, 99);
export const ACTIVE_POSITION = new Vector(STAGE_SIZE.x / 2, STAGE_SIZE.y * 2 / 3);
export const BENCH_POSITION = new Vector(STAGE_SIZE.x / 2, STAGE_SIZE.y * 9 / 10);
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
        this.cards = [];
        
        this.renderPlayer(Perspective.Favoring, this.context.state.players.self);
        this.renderPlayer(Perspective.Opposing, this.context.state.players.opponent);

        if (this.centerCard) {
            const card = new Card(this.context, this.centerCard);
            card.position = STAGE_SIZE.half();
            card.perspective = this.isMe(this.centerCard.owner_id) ? Perspective.Favoring : Perspective.Opposing;
            card.render();
        }

        this.highlightTargets();
    }

    private renderPlayer(perspective: Perspective, player: Player) {
        if (player.active) {
            const card = new PokemonCard(this.context, player.active);
            card.position = ACTIVE_POSITION;
            card.perspective = perspective;
            card.render();
        }

        let benchPosition = BENCH_POSITION.translate(-(player.bench.length - 1) * BENCH_OFFSET / 2, 0);
        for (let i = 0; i < player.bench.length; i++) {
            const card = new PokemonCard(this.context, player.bench[i]);
            card.position = benchPosition;
            card.perspective = perspective;
            card.render();
            benchPosition = benchPosition.translate(BENCH_OFFSET, 0);
        }

        if (player.deck) {
            const deck = new StageObject(this, "facedown");
            deck.element.css({
                width: `${CARD_SIZE.x}px`,
                height: `${CARD_SIZE.y}px`,
                boxShadow: `-${player.deck / 10}px ${player.deck / 5}px 0px #373455`
            });
            deck.position = DECK_POSITION;
            deck.perspective = perspective;
            deck.render();

            const deckCount = new StageObject(this, "card-count");
            deckCount.element.text(`x${player.deck}`);
            deckCount.position = DECK_POSITION.translate(CARD_SIZE.x * 3 / 8, CARD_SIZE.y * 3 / 8);
            deckCount.perspective = perspective;
            deckCount.neverFlip = true;
            deckCount.render();
        }

        if (player.discard.length) {
            const card = new Card(this.context, player.discard[player.discard.length - 1]);
            card.element.css({
                boxShadow: `-${player.discard.length / 10}px ${player.discard.length / 5}px 0px #555228`
            });
            card.position = DISCARD_POSITION;
            card.perspective = perspective;
            card.render();

            const discardCount = new StageObject(this, "card-count");
            discardCount.element.text(`x${player.discard.length}`);
            discardCount.position = DISCARD_POSITION.translate(CARD_SIZE.x * 3 / 8, CARD_SIZE.y * 3 / 8);
            discardCount.perspective = perspective;
            discardCount.neverFlip = true;
            discardCount.render();
        }

        if (player.prizes) {
            const prizePositions = this.getPrizePositions(player.prizes);
            for (let i = 0; i < prizePositions.length; i++) {
                const prize = new StageObject(this, "facedown");
                prize.element.css({
                    width: `${CARD_SIZE.x}px`,
                    height: `${CARD_SIZE.y}px`
                });
                prize.position = PRIZE_POSITION.translate(prizePositions[i].x, prizePositions[i].y);
                prize.perspective = perspective;
                prize.render();
            }
        }

        if (Array.isArray(player.hand)) {
            const hand = (player.hand as CardState[]).filter(c => c.id !== this.centerCard?.id);
            
            for (const removed of this.hand.children().filter(function() {
                const id = $(this).prop("card_id");
                return !hand.some(c => c.id === id);
            })) {
                $(removed).remove();
            }

            const rect = this.hand[0].getBoundingClientRect();
            const cardWidth = rect.height * 0.8 / 1.375 / rect.width;
            const handSeparation = hand.length > 1 ? Math.min((96 - cardWidth * 100) / (hand.length - 1), 13) : 0;
            for (let i = 0; i < hand.length; i++) {
                const card = hand[i];

                let shell;
                const existing = this.hand.children().filter(function() {
                    return $(this).prop("card_id") === card.id;
                });
                if (existing.length) {
                    shell = existing;
                } else {
                    shell = $("<div>");
                    shell.prop("card_id", card.id);
                    shell.on("mouseover", () => this.context.game.showcase.show(card.graphicPath, true));
                    shell.on("mouseout", () => this.context.game.showcase.revert());
                    const cardButton = $("<div>", { class: "card" });
                    cardButton.css({ "background-image": `url("/card-images/${card.graphicPath}")` });
                    cardButton.on("click", () => {
                        const select = (choices: Choice[]) => {
                            const selectCardChoice = choices.find(c => c.target === card.id);
                            selectCardChoice?.select();
                        };

                        const playCardChoice = this.context.state.choices?.find(c => c.type === "play_card");
                        if (playCardChoice) {
                            playCardChoice.select();
                            this.context.game.addPromptPostProcessor({
                                onProcessed: () => {
                                    select(this.context.state.choices!);
                                    this.context.game.addErrorPostProcessor({
                                        onProcessed: () => this.context.sendCancel()
                                    });
                                }
                            });
                        } else if (this.context.state.choices) {
                            select(this.context.state.choices);
                        }
                    });
                    shell.append(cardButton);
                    shell.css({
                        left: "100%",
                        opacity: 0
                    });
                    this.hand.append(shell);
                    void shell[0].offsetHeight;
                    shell.fadeTo(200, 1);
                }
                shell.css("left", `${2 + i * handSeparation}%`);
            }
        } else {
            $("#stage .hand span").text(player.hand);
        }
    }

    private getPrizePositions(amount: number): Vector[] {
        if (amount <= 0) return [];

        const angleStep = 2 * Math.PI / amount;
        const points = [];

        for (let i = 0; i < amount; i++) {
            const angle = i * angleStep - Math.PI / 2;
            points.push(new Vector(25 * Math.cos(angle), 25 * Math.sin(angle)));
        }

        return points;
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
