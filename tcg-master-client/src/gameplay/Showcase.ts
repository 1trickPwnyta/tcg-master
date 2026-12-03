import $ from "jquery";

export class Showcase {
    private path?: string;
    private override?: string;
    private displayed?: string;

    private get required(): string | undefined {
        return this.override ?? this.path;
    }

    private get element(): JQuery<HTMLElement> {
        return $("#showcase");
    }

    private get image(): JQuery<HTMLElement> {
        return this.element.find("div");
    }

    public show(path: string, override: boolean = false) {
        if (override) {
            this.override = path;
        } else {
            this.path = path;
        }
        this.update();
    }

    public revert() {
        this.override = undefined;
        this.update();
    }

    private update() {
        if (this.displayed !== this.required) {
            if (this.image?.length) {
                this.image.fadeOut(200, function() { $(this).remove(); });
            }
            if (this.required) {
                const image = $("<div>");
                image.css("background-image", `url("/card-images/${this.required}")`);
                image.css("display", "none");
                this.element.append(image);
                image.fadeIn(200);
            }
            this.displayed = this.required;
        }
    }
};
