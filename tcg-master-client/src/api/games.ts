import config from "../../config.json" with { type: "json" };
import { Storage } from "../storage";
import type { User } from "./users";

export type Game = {
    id: number;
    players: User[];
    winner: number;
    result: string;
};

export async function getCurrentGames(): Promise<Game[]> {
    const response = await fetch(`${config.server}/games`, {
        method: "GET",
        headers: { "Authorization": Storage.User!.token! }
    });
    return await response.json();
};

export async function forfeitGame(game: Game) {
    await fetch(`${config.server}/games/${game.id}/forfeit`, {
        method: "POST",
        headers: { "Authorization": Storage.User!.token!, "Content-Type": "application/json" }
    });
};
