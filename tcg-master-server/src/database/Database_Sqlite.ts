import { DatabaseSync, SQLOutputValue } from "node:sqlite";
import { Database, SavedGame, SecretUser as SensitiveUser, User } from "./Database.js";
import config from "../../config.json" with { type: "json" };
import { Game } from "../game/state/Game.js";
import { SerializationReplace } from "../game/state/serializer.js";

export class Database_Sqlite extends Database {
    private db: DatabaseSync;

    public constructor() {
        super();
        this.db = new DatabaseSync(config.database.sqlite.database_file);
        this.db.exec(`PRAGMA foreign_keys = ON`);

        this.db.exec(`
            CREATE TABLE IF NOT EXISTS user (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                display_name TEXT NOT NULL,
                token TEXT
            )
        `);

        this.db.exec(`
            CREATE TABLE IF NOT EXISTS game (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                player_1 INTEGER,
                player_2 INTEGER,
                winner INTEGER,
                result TEXT,
                state TEXT,
                FOREIGN KEY (player_1) REFERENCES user (id),
                FOREIGN KEY (player_2) REFERENCES user (id),
                FOREIGN KEY (winner) REFERENCES user (id)
            )
        `);
    }

    public override authenticate(username: string): SensitiveUser | null {
        if (username) {
            const user = this.db.prepare(`SELECT id FROM user WHERE display_name = ?`);
            const user_id = user.get(username)?.id ?? this.db.prepare(`
                INSERT INTO user (display_name)
                VALUES (?)
            `).run(username).lastInsertRowid;
            const token = crypto.randomUUID();
            this.db.prepare(`UPDATE user SET token = ? WHERE id = ?`).run(token, user_id);

            return { ...this.getUser(user_id as number), token: token } as SensitiveUser;
        } else {
            return null;
        }
    }

    public override authenticateToken(token: string): User | null {
        const user = this.db.prepare(`SELECT * FROM user WHERE token = ?`).get(token);
        if (user) {
            return this.getUser(user.id as number);
        } else {
            return null;
        }
    }

    public override getUser(id: number): User | null {
        // Do not SELECT * because the token must be kept secret!!!
        const user = this.db.prepare(`SELECT id, display_name FROM user WHERE id = ?`).get(id);
        if (user) {
            const games = this.db.prepare(`SELECT id FROM game WHERE ? IN (player_1, player_2)`).all(user.id).map(g => g.id);
            return { ...user, games: games } as User;
        } else {
            return null;
        }
    }

    public override getGame(id: number): SavedGame | null {
        const game = this.db.prepare(`SELECT * FROM game WHERE id = ?`).get(id);
        if (game) {
            const players = [];
            if (game.player_1) {
                players.push(this.getUser(game.player_1 as number));
            }
            if (game.player_2) {
                players.push(this.getUser(game.player_2 as number));
            }
            return { ...game, players: players } as SavedGame;
        } else {
            return null;
        }
    }

    public override newGame(player1: User | null, player2: User | null, rules?: { prizes: number }): SavedGame {
        const id = this.db.prepare(`
            INSERT INTO game (player_1, player_2)
            VALUES (?, ?)
        `).run(player1?.id ?? null, player2?.id ?? null).lastInsertRowid;
        return this.getGame(id as number) as SavedGame;
    }

    public override saveGame(game: Game) {
        const json = JSON.stringify(game, SerializationReplace);
        this.db.prepare(`UPDATE game SET state = ? WHERE id = ?`).run(json, game.id);
    }

    public override endGame(game_id: number, result: string, winning_user_id?: number) {
        const game = this.getGame(game_id)!;
        const winner = winning_user_id ? this.getUser(winning_user_id)! : null;
        this.db.prepare(`UPDATE game SET winner = ?, result = ?, state = NULL WHERE id = ?`).run(winner?.id ?? null, result, game.id);
    }
};
