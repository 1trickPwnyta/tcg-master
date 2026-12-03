import $ from "jquery";
import "./global";
import "./text";
import "./commands";
import { UI } from "./ui";
import { Storage } from "./storage";
import { Gameplay } from "./gameplay/Gameplay";

$(document).on("click", function(event) {
    Gameplay.instance?.onAnywhereClick(event);
});

if (Storage.User) {
    UI.switchToApp($("#main-menu"));
} else {
    $("#hi").fadeTo(500, 1);
    UI.switchToApp($("#intro"), () => {
        setTimeout(() => {
            $("#name-dialog").fadeTo(500, 1, function() { $("#name-input")[0].focus(); });
        }, 1000);
    });
};
