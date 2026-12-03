import $ from "jquery";
import type { Choice } from "../../Choice";
import type { GameContext } from "../../GameContext";
import type { CardState } from "../../state";

export class Renderer_Hand {
    public static render(context: GameContext, handCards: CardState[] | number) {
        if (Array.isArray(handCards)) {
            const hand = (handCards as CardState[]).filter(c => c.id !== context.stage.centerCard?.id);
            
            for (const removed of context.stage.hand.children().filter(function() {
                const id = $(this).prop("card_id");
                return !hand.some(c => c.id === id);
            })) {
                $(removed).remove();
            }

            const rect = context.stage.hand[0].getBoundingClientRect();
            const cardWidth = rect.height * 0.8 / 1.375 / rect.width;
            const handSeparation = hand.length > 1 ? Math.min((96 - cardWidth * 100) / (hand.length - 1), 13) : 0;
            for (let i = 0; i < hand.length; i++) {
                const card = hand[i];

                let shell;
                const existing = context.stage.hand.children().filter(function() {
                    return $(this).prop("card_id") === card.id;
                });
                if (existing.length) {
                    shell = existing;
                } else {
                    shell = $("<div>");
                    shell.prop("card_id", card.id);
                    shell.on("mouseover", () => context.game.showcase.show(card.graphicPath, true));
                    shell.on("mouseout", () => context.game.showcase.revert());
                    const cardButton = $("<div>", { class: "card" });
                    cardButton.css({ "background-image": `url("/card-images/${card.graphicPath}")` });
                    cardButton.on("click", () => {
                        const select = (choices: Choice[]) => {
                            const selectCardChoice = choices.find(c => c.target === card.id);
                            selectCardChoice?.select();
                        };

                        const playCardChoice = context.state.choices?.find(c => c.type === "play_card");
                        if (playCardChoice) {
                            playCardChoice.select();
                            context.game.addPromptPostProcessor({
                                onProcessed: () => {
                                    select(context.state.choices!);
                                    context.game.addErrorPostProcessor({
                                        onProcessed: () => context.sendCancel()
                                    });
                                }
                            });
                        } else if (context.state.choices) {
                            select(context.state.choices);
                        }
                    });
                    shell.append(cardButton);
                    shell.css({
                        left: "100%",
                        opacity: 0
                    });
                    context.stage.hand.append(shell);
                    void shell[0].offsetHeight;
                    shell.fadeTo(200, 1);
                }
                shell.css("left", `${2 + i * handSeparation}%`);
            }
        } else {
            $("#stage .hand span").text(handCards);
        }
    }
};
