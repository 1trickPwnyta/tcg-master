import express, { Express } from "express";
import { Database, User } from "./database/Database.js";
import { GameEngine } from "./game/engine/GameEngine.js";

function authenticate(database: Database, req: any, res: any, onSuccess: (user: User) => void) {
    const token = req.headers.authorization ?? req.body.token;
    const user = token ? database.authenticateToken(token) : database.authenticate(req.body.username);
    if (user) {
        onSuccess(user);
    } else {
        res.status(401).send();
    }
}

export class ApiServer {
    public static init(app: Express, database: Database) {
        app.use(express.json());

        app.post("/authenticate", (req, res) => {
            authenticate(database, req, res, user => res.json(user));
        });

        app.get("/users/:id", (req, res) => {
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                res.status(404).send();
                return;
            }

            const user = database.getUser(id);
            if (!user) {
                res.status(404).send();
                return;
            }

            res.json(user);
        });

        app.get("/games", (req, res) => {
            authenticate(database, req, res, user => {
                res.json(user.games.map(g => {
                    const game = database.getGame(g);
                    if (game) {
                        return {
                            ...game,
                            players: game.players.map(p => ({
                                id: p.id,
                                display_name: p.display_name
                            }))
                        };
                    }
                }).filter(g => g));
            });
        });

        app.post("/games/:id/forfeit", (req, res) => {
            authenticate(database, req, res, user => {
                const id = Number(req.params.id);
                if (!Number.isInteger(id)) {
                    res.status(404).send();
                    return;
                }

                const game = database.getGame(id);
                if (!game) {
                    res.status(404).send();
                    return;
                }

                const player = game.players.find(p => p.id === user.id);
                if (!player) {
                    res.status(401).send();
                    return;
                }

                const active = GameEngine.activeGames.find(g => g.game.id === game.id);
                if (active) {
                    const gamePlayer = active.game.players.find(p => p.user_id === player.id)!;
                    active.end(gamePlayer.opponent.id, gamePlayer, "forfeited the game.");
                } else {
                    const opponent = game.players.find(p => p.id !== user.id)!;
                    database.endGame(game.id, `${player.display_name} forfeited the game.`, opponent?.id);
                }

                res.status(200).send();
            });
        });
    }
};
