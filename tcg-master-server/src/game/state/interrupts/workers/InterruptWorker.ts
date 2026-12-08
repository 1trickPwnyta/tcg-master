import { MainEngine } from "../../../engine/MainEngine.js";

export abstract class InterruptWorker {
    public abstract execute(context: InterruptContext, ...args: (number | string | null)[]): boolean;
};

export type InterruptContext = {
    engine: MainEngine;
    compoundArgs?: any;
};
