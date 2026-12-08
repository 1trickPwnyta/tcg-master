import $ from "jquery";
import { App } from "./App";
import { UI } from "../ui";
import { PvP } from "../pvp";
import { GameplayApp } from "./App_Gameplay";

class App_Waiting extends App {
    protected get element(): JQuery<HTMLElement> {
        return $("#waiting");
    }

    public waitForMatch() {
        UI.setWaitMessage("Searching for another player...");
        this.open(() => PvP.match(socket => GameplayApp.onMatched(socket)));
    }
}

export const WaitingApp = new App_Waiting();
