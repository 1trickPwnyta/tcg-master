import $ from "jquery";
import { Storage } from "./storage";
import { ProfileApp } from "./apps/App_Profile";

export class Menu {
    public static show() {
        $("#menu").css("display", "initial").animate({ width: "300px" }, 200, function() {
            $("#edit-profile").text(`♟️ ${Storage.User!.display_name}`).on("click", () => ProfileApp.showProfile(Storage.User!.id));
        });
    }

    public static hide() {
        $("#menu").animate({ width: "0" }, 200).css("display", "none");
    }
};
