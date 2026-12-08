import $ from "jquery";

export class UI {
    public static setWaitMessage(message: string) {
        $("#wait-message").text(message);
    }

    public nextLine() {
        const log = $("#console");
        log.append("<br />");
        log.scrollTop(log[0].scrollHeight);
    }
};
