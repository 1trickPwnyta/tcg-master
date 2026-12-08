import $ from "jquery";
import { App } from "./App";
import { GameplayApp } from "./App_Gameplay";
import { WaitingApp } from "./App_Waiting";
import { Storage } from "../storage";
import { forfeitGame, getCurrentGames } from "../api/games";

class App_MainMenu extends App {
    protected override get element(): JQuery<HTMLElement> {
        return $("#main-menu");
    }

    protected override async init() {
        this.loadCurrentGames();
        $("#newGameCom").on("click", () => GameplayApp.newGameCom());
        $("#newGameHuman").on("click", () => WaitingApp.waitForMatch());
    }

    private async loadCurrentGames() {
        const user = Storage.User!;
        const gamesElement = $("#current-games");
        gamesElement.html("");
        const currentGames = (await getCurrentGames()).filter(g => !g.result);

        let alt = false;
        for (const game of currentGames) {
            const opponent = game.players.find(p => p.id !== user.id);
            const row = $("<div>", { class: "row" });
            if (alt = !alt) row.addClass("alt");

            const buttons = $("<div>", { class: "flex-row" });
            const play = $("<div>", { class: "image-button play" });
            play.attr("title", "Resume");
            play.on("click", function() { GameplayApp.resumeGame(game.id); });
            buttons.append(play);
            const surrender = $("<div>", { class: "image-button surrender" });
            surrender.attr("title", "Forfeit");
            surrender.on("click", () => {
                forfeitGame(game);
                row.remove();
                if (!gamesElement.find(".row").length) {
                    $("#resume-game").css("display", "none");
                }
            });
            buttons.append(surrender);
            row.append(buttons);

            row.append($("<span>").text(`vs ${opponent?.display_name ?? "COM"}`));
            gamesElement.append(row);
        }

        if (currentGames.length) {
            $("#resume-game").css("display", "initial");
        }
    }
}

export const MainMenuApp = new App_MainMenu();
