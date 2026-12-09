import $ from "jquery";
import "./global";
import "./text";
import "./commands";
import { Gameplay } from "./gameplay/Gameplay";
import { authenticate } from "./api/users";
import { IntroApp } from "./apps/App_Intro";
import { MainMenuApp } from "./apps/App_MainMenu";
import { Menu } from "./Menu";

$(document).on("click", function(event) {
    Gameplay.instance?.onAnywhereClick(event);
});

if (await authenticate()) {
    Menu.show();
    MainMenuApp.open();
} else {
    IntroApp.open();
};
