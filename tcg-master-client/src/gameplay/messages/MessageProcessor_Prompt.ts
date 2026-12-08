import $ from "jquery";
import { Choice } from "../Choice";
import { UI } from "../../ui";
import { Vector } from "../stage/math";
import { FloatMenu, FloatMenuOption } from "../stage/menus/FloatMenu";
import { STAGE_SIZE } from "../stage/Stage";
import { MessageProcessor } from "./MessageProcessor";
import type { GameMessage } from "./MessageQueue";
import { detokenize } from "../../text";

export class MessageProcessor_Prompt extends MessageProcessor {
    public _processMessage(message: GameMessage, callback: () => void) {
        const prompt = message.payload as { text: any[], choices: any[] };
        const text = detokenize(prompt.text);
        
        this.context.stage.context.state.choices = prompt.choices.map(c => new Choice(this.context.stage.context, c));
        
        $("#prompt").html(text);
        $("#choices").html(this.context.stage.context.state.choices.map(c => `[${c.option}] ` + detokenize(c.parts)).join("<br />"));
        const log = $("#console");
        log.scrollTop(log[0].scrollHeight);

        $("#instruction").html(`<span>${text}</span>`);

        const nonTargetChoices = this.context.stage.context.state.choices.filter(c =>
            c.type !== "cancel" && (typeof c.target !== "number" || (!this.context.stage.getCard(c.target) && !this.context.stage.hand.children().filter(function() {
                return $(this).prop("card_id") === c.target;
        }).length)));

        if (nonTargetChoices.length) {
            const buttonChoices = nonTargetChoices.filter(c => c.mode === "button");
            for (const choice of buttonChoices) {
                const button = this.makeButton(choice.label ?? detokenize(choice.parts), () => choice.select());
                $("#instruction").append(button);
            }

            const menuChoices = nonTargetChoices.filter(c => c.mode === "menu");
            if (menuChoices.length) {
                const choose = $("<button>").text("Choose...");
                const openMenu = () => {
                    choose.attr("disabled", "true");
                    const menu = new FloatMenu(this.context.stage.context, nonTargetChoices.map(c => FloatMenuOption.fromHtml(detokenize(c.parts), () => {
                        c.select();
                    })));
                    let x = choose[0].getBoundingClientRect().right;
                    const rect = this.context.stage.element[0].getBoundingClientRect();
                    x = Math.min(rect.right, x);
                    x = Math.max(rect.left, x);
                    x = (x - rect.left) / rect.width * STAGE_SIZE.x;
                    menu.open(new Vector(x, STAGE_SIZE.y));
                    menu.onClose(() => {
                        choose.removeAttr("disabled");
                    });
                };
                choose.on("click", openMenu);
                $("#instruction").append(choose);
                setTimeout(openMenu, 1); // Wait to ensure the button has been placed and we can calculate the position
            }
        }

        const cancelChoice = this.context.stage.context.state.choices.find(c => c.type === "cancel");
        if (cancelChoice) {
            const cancel = this.makeButton("Cancel", () => {
                this.context.stage.context.sendCancel();
            });
            $("#instruction").append(cancel);
        }

        callback();
    }

    private makeButton(text: string, click: () => void): JQuery<HTMLElement> {
        const button = $("<button>").text(text);
        const This = this;
        button.on("click", function() {
            This.context.stage.getFloatMenu()?.close(false);
            click();
        });
        return button;
    }
};
