import $ from "jquery";

export class UI {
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
