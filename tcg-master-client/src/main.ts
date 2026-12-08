import $ from "jquery";
import "./global";
import "./text";
import "./commands";
import { UI } from "./ui";
import { Gameplay } from "./gameplay/Gameplay";
import { authenticate } from "./auth";

$(document).on("click", function(event) {
    Gameplay.instance?.onAnywhereClick(event);
});

if (await authenticate()) {
    UI.switchToApp($("#main-menu"));
} else {
    $("#hi").fadeTo(500, 1);
    UI.switchToApp($("#intro"), () => {
        setTimeout(() => {
            $("#name-dialog").fadeTo(500, 1, function() { $("#name-input")[0].focus(); });
        }, 1000);
    });
};
