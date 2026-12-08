import express from "express";
import { createServer } from "http";
import cors from "cors";
import "./extensions.js";
import config from "../config.json" with { type: "json" };
import { WebServer } from "./WebServer.js";
import { Database_Sqlite } from "./database/Database_Sqlite.js";

const { GameServer } = await import("./GameServer.js");
const { DefDatabase } = await import("./defs/DefDatabase.js");
await DefDatabase.init();
await import("./loader.js");

const database = new Database_Sqlite();

const corsConfig = {
    origin: config.client,
    methods: [ "GET", "POST" ],
    credentials: true
};

const app = express();
app.use(cors(corsConfig));
WebServer.init(app, database);

const server = createServer(app);
GameServer.init(server, corsConfig, database);

server.listen(3000, () => {
    console.log("Server listening on port 3000.");
});
