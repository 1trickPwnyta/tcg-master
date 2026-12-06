import $ from "jquery";
import { StageObject } from "../stage/objects/StageObject";
import { ACTIVE_POSITION, BENCH_POSITION, CARD_SIZE, DECK_POSITION, DISCARD_POSITION, HAND_POSITION, Perspective, PRIZE_POSITION, STAGE_SIZE } from "../stage/Stage";
import type { CardState, PokemonCardState } from "../state";
import { EventHandler } from "./EventHandler";
import { Vector } from "../stage/math";
import type { PokemonCard } from "../stage/objects/PokemonCard";
import { Card } from "../stage/objects/Card";

export type Location = "active" | "bench" | "discard" | "deck" | "prizes" | "hand" | number | undefined;

export class EventHandler_CardMove extends EventHandler {
    public override onEvent(args: { owner: number, mover: CardState, from: Location, to: Location, evolving?: number }, callback: () => void) {
        const cardFromHand = this.context.stage.hand.children().filter(function() {
            return $(this).prop("card_id") === args.mover.id;
        });
        
        let targetPosition: Vector | undefined;
        let attachedToCard: PokemonCard | undefined;
        if (typeof args.to === "number") {
            attachedToCard = this.context.stage.getCard(args.to) as PokemonCard | undefined;
            targetPosition = attachedToCard?.position;
        } else if (args.evolving) {
            const target = this.context.stage.getCard(args.evolving) as PokemonCard | undefined;
            targetPosition = target?.position;
        } else {
            switch (args.to) {
                case "active": targetPosition = ACTIVE_POSITION; break;
                case "bench": targetPosition = BENCH_POSITION; break;
                case "hand": targetPosition = HAND_POSITION; break;
                case "discard": targetPosition = DISCARD_POSITION; break;
                case "deck": targetPosition = DECK_POSITION; break;
                case "prizes": targetPosition = PRIZE_POSITION; break;
                default: console.error(`No handler for target location ${args.to}.`); break;
            }
        }

        let sourcePosition: Vector | undefined;
        let attachedFromCard: PokemonCard | undefined;
        if (typeof args.from === "number") {
            attachedFromCard = this.context.stage.getCard(args.from) as PokemonCard | undefined;
            sourcePosition = attachedFromCard?.position;
        } else if (this.context.stage.centerCard?.id === args.mover.id) {
            sourcePosition = STAGE_SIZE.half();
        } else {
            switch (args.from) {
                case "active": sourcePosition = ACTIVE_POSITION; break;
                case "bench": sourcePosition = BENCH_POSITION; break;
                case "hand":
                    if (this.context.stage.isMe(args.owner) && cardFromHand.length) {
                        const rect = cardFromHand.parent()[0].getBoundingClientRect();
                        sourcePosition = new Vector(parseInt(cardFromHand.css("left")) / rect.width * STAGE_SIZE.x, HAND_POSITION.y);
                    } else {
                        sourcePosition = HAND_POSITION;
                    }
                    break;
                case "deck": sourcePosition = DECK_POSITION; break;
                case "discard": sourcePosition = DISCARD_POSITION; break;
                case "prizes": sourcePosition = PRIZE_POSITION; break;
                default: console.error(`No handler for source location ${args.from}.`); break;
            }
        }
        
        if (targetPosition && sourcePosition) {
            if (!this.context.stage.isMe(args.owner)) {
                targetPosition = targetPosition.invert();
            }

            let card = this.context.stage.getCard(args.mover.id) as StageObject;
            if (!card) {
                if (typeof args.to === "number" || args.evolving || args.to === "discard" || args.to === "active" || args.to === "bench") {
                    card = new Card(this.context, args.mover);
                    card.position = sourcePosition;
                    if (!this.context.stage.isMe(args.owner)) {
                        card.perspective = Perspective.Opposing;
                    }
                    card.render();
                } else if (!this.context.game.queue.hasEvent("card_move") && this.context.stage.isMe(args.owner) && args.to === "hand" && (args.from === "deck" || args.from === "prizes")) {
                    card = new StageObject(this.context.stage, "facedown");
                    card.element.addClass("card-draw");
                    card.element.addClass("card-draw-down");
                    card.element.css({
                        width: `${CARD_SIZE.x}px`,
                        height: `${CARD_SIZE.y}px`
                    });
                    let faceup = false;
                    card.element.on("animationend", function() {
                        if (!faceup) {
                            card.element.removeClass("card-draw-down");
                            card.element.addClass("card-draw-up");
                            card.element.css("background-image", `url("/card-images/${args.mover.graphicPath}")`);
                            faceup = true;
                        }
                    });
                    card.position = sourcePosition;
                    card.render();
                    card.element.animate({
                        left: `${STAGE_SIZE.x / 2}px`,
                        top: `${STAGE_SIZE.y * 2 / 3}px`
                    }, 200).delay(600);
                } else {
                    card = new StageObject(this.context.stage, "facedown");
                    card.element.css({
                        width: `${CARD_SIZE.x}px`,
                        height: `${CARD_SIZE.y}px`
                    });
                    card.position = sourcePosition;
                    if (!this.context.stage.isMe(args.owner)) {
                        card.perspective = Perspective.Opposing;
                    }
                    card.render();
                }
            }

            const stage = this.context.stage;
            if (attachedFromCard) {
                stage.element.append(card.element);
                card.position = attachedFromCard.position;
                card.perspective = attachedFromCard.perspective;
                card.render();
            }

            card.persistent = true;

            const player = stage.getPlayer(args.owner);
            if (player) {
                if (attachedFromCard) {
                    attachedFromCard.state.attachments.cards.splice(attachedFromCard.state.attachments.cards.findIndex((c: CardState) => c.id === args.mover.id), 1);
                } else if (args.from === "active") {
                    player.active = undefined;
                } else if (args.from === "bench") {
                    player.bench.splice(player.bench.findIndex((c: CardState) => c.id === args.mover.id), 1);
                } else if (args.from === "discard") {
                    player.discard.pop();
                } else if (args.from === "hand") {
                    if (Array.isArray(player.hand)) {
                        player.hand.splice(player.hand.findIndex((c: CardState) => c.id === args.mover.id), 1);
                        if (cardFromHand.length) {
                            cardFromHand.remove();
                        }
                    } else {
                        stage.decrementHand();
                    }
                } else if (args.from === "prizes") {
                    player.prizes--;
                } else if (args.from === "deck") {
                    player.deck--;
                }

                if (this.context.stage.centerCard?.id === args.mover.id) {
                    this.context.stage.centerCard = null;
                }

                stage.render();
            }

            card.element.css("z-index", 100000);
            card.element.animate({
                left: `${targetPosition.x}px`,
                top: `${targetPosition.y}px`
            }, 200, function() {
                card.remove();
                
                if (player) {
                    if (attachedToCard) {
                        attachedToCard.state.attachments.cards.push(args.mover);
                    } else if (args.to === "active") {
                        player.active = args.mover as PokemonCardState;
                    } else if (args.to === "bench") {
                        player.bench.push(args.mover as PokemonCardState);
                    } else if (args.to === "discard") {
                        player.discard.push(args.mover);
                    } else if (args.to === "hand") {
                        if (Array.isArray(player.hand)) {
                            player.hand.push(args.mover);
                        } else {
                            stage.incrementHand();
                        }
                    } else if (args.to === "prizes") {
                        player.prizes++;
                    } else if (args.to === "deck") {
                        player.deck++;
                    }
                }

                if (stage.centerCard?.id === args.mover.id) {
                    stage.centerCard = null;
                }

                stage.render();
                callback();
            });
        } else {
            console.error(`Target or source position not found for mover ${args.mover.name}.`);
            callback();
        }
    }
};
