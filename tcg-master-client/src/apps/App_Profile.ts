import $ from "jquery";
import { App } from "./App";
import { getProfile } from "../api/users";

class App_Profile extends App {
    protected get element(): JQuery<HTMLElement> {
        return $("#profile");
    }

    public showProfile(id: number) {
        this.open(async () => {
            const user = await getProfile(id);
            if (user) {
                this.element.text(JSON.stringify(user));
            }
        });
    }
}

export const ProfileApp = new App_Profile();
