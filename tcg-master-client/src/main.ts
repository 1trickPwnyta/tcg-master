import $ from "jquery";
import "./global";
import "./text";
import "./commands";
import { Gameplay } from "./gameplay/Gameplay";
import { authenticate } from "./api/auth";
import { IntroApp } from "./apps/App_Intro";
import { MainMenuApp } from "./apps/App_MainMenu";

$(document).on("click", function(event) {
    Gameplay.instance?.onAnywhereClick(event);
});

if (await authenticate()) {
    MainMenuApp.open();
} else {
    IntroApp.open();
};
