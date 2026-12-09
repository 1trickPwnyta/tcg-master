export abstract class App {
    private static current: App;

    protected abstract get element(): JQuery<HTMLElement>;

    public open(callback?: () => void) {
        if (App.current == this) return;
        if (App.current) {
            App.current.close();
        }
        App.current = this;
        this.init();
        this.element.css({ display: "inherit", opacity: 0 });
        this.element.fadeTo(500, 1, callback);
    }

    public close() {
        this.element.fadeOut(500);
    }

    protected async init() { }
};
