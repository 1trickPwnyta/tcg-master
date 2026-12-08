import express, { Express } from "express";
import { Database } from "./database/Database.js";

export class WebServer {
    public static init(app: Express, database: Database) {
        app.use(express.json());

        app.post("/authenticate", (req, res) => {
            const user = req.body.token ? database.authenticateToken(req.body.token) : database.authenticate(req.body.username);
            if (user) {
                res.json(user);
            } else {
                res.status(401).send();
            }
        });
    }
};
