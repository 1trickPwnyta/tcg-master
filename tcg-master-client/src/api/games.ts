import config from "../../config.json" with { type: "json" };
import { Storage } from "../storage";
import type { User } from "./auth";

export type Game = {
    id: number;
    players: User[];
};

export async function getCurrentGames(): Promise<Game[]> {
    const response = await fetch(`${config.server}/games`, {
        method: "GET",
        headers: { "Authentication": Storage.User!.token! }
    });
    return await response.json();
};
