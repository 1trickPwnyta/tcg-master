import $ from "jquery";
import { App } from "./App";
import { Storage } from "../storage";
import { getCurrentGames } from "../api/games";
import { GameplayApp } from "./App_Gameplay";
import { WaitingApp } from "./App_Waiting";

class App_MainMenu extends App {
    protected override get element(): JQuery<HTMLElement> {
        return $("#main-menu");
    }

    protected override async init() {
        const user = Storage.User!;
        const gamesElement = $("#current-games");
        gamesElement.html("");
        const currentGames = await getCurrentGames();
        let alt = false;
        for (const game of currentGames) {
            const opponent = game.players.find(p => p.id !== user.id);
            const row = $("<div>").text(`vs ${opponent?.display_name ?? "COM"}`);
            if (alt = !alt) row.addClass("alt");
            row.on("click", function() { GameplayApp.resumeGame(game.id); });
            gamesElement.append(row);
        }
        if (currentGames.length) {
            $("#resume-game").css("visibility", "visible");
        }

        $("#newGameCom").on("click", () => GameplayApp.newGameCom());
        $("#newGameHuman").on("click", () => WaitingApp.waitForMatch());
    }
}

export const MainMenuApp = new App_MainMenu();
