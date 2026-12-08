import $ from "jquery";
import { getCurrentGames } from "./api/games";
import { Storage } from "./storage";

export class UI {
    private static currentApp: JQuery<HTMLElement>;

    public static switchToApp(app: JQuery<HTMLElement>, callback?: () => void) {
        if (UI.currentApp) {
            UI.currentApp.fadeOut(500);
        }
        UI.currentApp = app;
        app.css({ display: "inherit", opacity: 0 });
        app.fadeTo(500, 1, callback);
    }

    public static async switchToMainMenu() {
        UI.switchToApp($("#main-menu"));
        const user = Storage.User!;
        const element = $("#current-games");
        const currentGames = await getCurrentGames();
        let alt = false;
        for (const game of currentGames) {
            const opponent = game.players.find(p => p.id !== user.id);
            const row = $("<div>").text(`vs ${opponent?.display_name ?? "COM"}`);
            if (alt = !alt) row.addClass("alt");
            row.on("click", function() {
                resumeGame(game.id);
            });
            element.append(row);
        }
        if (currentGames.length) {
            $("#resume-game").css("visibility", "visible");
        }
    }

    public static setWaitMessage(message: string) {
        $("#wait-message").text(message);
    }

    public static detokenize(tokens: { name: string, type?: string }[]): string {
        return tokens.map(t => {
            if (t.type) {
                return `<span class="token_${t.type}">${t.name}</span>`;
            } else {
                return t.name;
            }
        }).join(" ").replaceAll(/\s([\.!\?,;:'])/g, "$1");
    }

    public nextLine() {
        const log = $("#console");
        log.append("<br />");
        log.scrollTop(log[0].scrollHeight);
    }
};
