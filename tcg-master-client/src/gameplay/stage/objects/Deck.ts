import { StageObject } from "./StageObject";
import { CARD_SIZE, DECK_POSITION, type Stage } from "../Stage";

export class Deck extends StageObject {
    public count: number;
    public readonly player: number;
    private deckCount: StageObject;

    public constructor(stage: Stage, player: number, count: number) {
        super(stage, "facedown");
        this.player = player;
        this.count = count;
        this.position = DECK_POSITION;
        this.element.css({
            width: `${CARD_SIZE.x}px`,
            height: `${CARD_SIZE.y}px`
        });
        this.deckCount = new StageObject(this.stage, "card-count");
        this.stage.addDeck(this);
    }

    public override render() {
        super.render();
        this.element.css({
            boxShadow: `-${this.count / 10}px ${this.count / 5}px 0px #373455`
        });
        this.deckCount.element.text(`x${this.count}`);
        this.deckCount.position = DECK_POSITION.translate(CARD_SIZE.x * 3 / 8, CARD_SIZE.y * 3 / 8);
        this.deckCount.perspective = this.perspective;
        this.deckCount.neverFlip = true;
        this.deckCount.render();
    }

    public override remove() {
        super.remove();
        this.deckCount.remove();
        this.stage.removeDeck(this);
    }

    public shuffle(callback: () => void) {
        this.element.css("display", "none");
        this.deckCount.element.css("display", "none");

        if (this.count) {
            const size = Math.min(this.count, 16);
            for (let i = 0; i < size; i++) {
                const card = new StageObject(this.stage, "facedown");
                card.position = this.position;
                card.perspective = this.perspective;
                card.persistent = true;
                card.element.css({
                    width: `${CARD_SIZE.x}px`,
                    height: `${CARD_SIZE.y}px`
                })
                card.render();
                const position = this.actualPosition;
                const angle = i / size * 360 * Math.PI / 180;
                card.element.delay(i * 20).animate({
                    left: `${position.x + Math.sin(angle) * 50}px`,
                    top: `${position.y + Math.cos(angle) * 50}px`
                }, 100, function() {
                    card.element.css("z-index", 101).animate({
                        left: `${position.x}px`,
                        top: `${position.y}px`
                    }, 100, function() {
                        card.remove();
                        if (i === size - 1) {
                            callback();
                        }
                    });
                });
            }
        } else {
            callback();
        }
    }
};