import $ from "jquery";
import { Gameplay } from "./gameplay/Gameplay";

declare global {
    var formSubmit: (e: Event) => void;
}

globalThis.formSubmit = (e: Event) => {
    e.preventDefault();
    const form = $("#input-form");
    const input = form.find("input[type=\"text\"]").val() as string;
    form.trigger("reset");
    Gameplay.instance.getContext().send(input.trim());
};