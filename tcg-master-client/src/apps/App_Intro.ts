import $ from "jquery";
import { App } from "./App";
import { authenticate } from "../api/auth";
import { MainMenuApp } from "./App_MainMenu";

class App_Intro extends App {
    protected override get element(): JQuery<HTMLElement> {
        return $("#intro");
    }

    protected override async init() {
        this.element.find("form").on("submit", e => {
            e.preventDefault();
            this.submitName();
        });
        $("#hi").fadeTo(500, 1);
        setTimeout(() => {
            $("#name-dialog").fadeTo(500, 1, function() { $("#name-input")[0].focus(); });
        }, 1000);
    }

    private async submitName() {
        const input = $("#name-input");
        const name = input.val() as string;
        const authenticated = await authenticate(name);
        if (authenticated) {
            $("#name-dialog").css("opacity", 0);
            $("#hi").fadeTo(500, 0);
            $("#thanks").fadeTo(500, 1, function() { setTimeout(() => MainMenuApp.open(), 1000) });
        } else {
            alert("Invalid name.");
        }
    }
}

export const IntroApp = new App_Intro();
