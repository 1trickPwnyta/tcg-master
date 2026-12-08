import express, { Express } from "express";
import { Database, User } from "./database/Database.js";

function authenticate(database: Database, req: any, res: any, onSuccess: (user: User) => void) {
    const token = req.headers.authentication ?? req.body.token;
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

        app.get("/games", (req, res) => {
            authenticate(database, req, res, user => {
                res.json(user.games.map(g => {
                    const game = database.getGame(g);
                    if (game) {
                        return {
                            id: game.id,
                            players: game.players.map(p => ({
                                id: p.id,
                                display_name: p.display_name
                            }))
                        };
                    }
                }).filter(g => g));
            });
        });
    }
};
