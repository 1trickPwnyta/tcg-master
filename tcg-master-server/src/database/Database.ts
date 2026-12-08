import { Game } from "../game/state/Game.js";

export type User = {
    id: number;
    display_name: string;
    games: number[];
};

export type SecretUser = User & {
    token: string;
};

export type SavedGame = {
    id: number;
    players: User[];
    state: string;
    winner?: number;
    result?: string;
};

export abstract class Database {
    public abstract authenticate(username: string): SecretUser | null;

    public abstract authenticateToken(token: string): User | null;

    public abstract getUser(id: number): User | null;

    public abstract getGame(id: number): SavedGame | null;

    public abstract newGame(player1: User | null, player2: User | null, rules?: { prizes: number }): SavedGame;

    public abstract saveGame(game: Game): void;

    public abstract endGame(game_id: number, result: string, winning_user_id?: number): void;
}