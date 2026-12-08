import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import { GameEngine } from "./game/engine/GameEngine.js";
import { Command } from "./commands/Command.js";
import { Command_check } from "./commands/Command_check.js";
import { Command_select } from "./commands/Command_select.js";
import { Client_Human } from "./Client_Human.js";
import { Command_debug } from "./commands/Command_debug.js";
import { Client } from "./Client.js";
import { Database, SavedGame } from "./database/Database.js";

export class GameServer {
    static {
        Command.default = new Command_select();
        Command.register(Command.default);
        Command.register(new Command_check());
        Command.register(new Command_debug());
    }

    public static init(server: HttpServer, cors: { origin: string, methods: string[], credentials: boolean }, database: Database) {
        const io = new Server(server, { cors: cors });
        const matchQueue: { id: number, socket: Socket}[] = [];

        io.on("connection", (socket: Socket) => {
            console.log(`Client connected: ${socket.id}`);
            socket.on("START", (args: { auth: string, opponent: "com" | "human" }) => {
                const user = database.authenticateToken(args.auth);
                if (!user) return;

                if (args.opponent === "com") {
                    GameServer.startGame(database, new Client_Human(user.id, user.display_name, socket));
                } else if (args.opponent === "human") {
                    const index = matchQueue.findIndex(m => m.id === user.id);
                    if (index >= 0) {
                        matchQueue.splice(index, 1);
                    }

                    let match, matchedUser;
                    if (matchQueue.length) {
                        match = matchQueue.splice(0, 1)[0];
                        matchedUser = database.getUser(match.id);
                    }

                    if (match && matchedUser) {
                        console.log(`Matched ${user.display_name} with ${matchedUser.display_name}. Queue: ${matchQueue.map(q => q.id).join(", ")}`);
                        match.socket.emit("MATCH");
                        socket.emit("MATCH");
                        GameServer.startGame(
                            database, 
                            new Client_Human(matchedUser.id, matchedUser.display_name, match.socket), 
                            new Client_Human(user.id, user.display_name, socket)
                        );
                    } else {
                        matchQueue.push({ id: user.id, socket: socket });
                        console.log(`Added ${user.display_name} to match queue. Queue: ${matchQueue.map(q => q.id).join(", ")}`);
                    }
                }
            });

            socket.on("RESUME", (args: { auth: string, game: number }) => {
                const user = database.authenticateToken(args.auth);
                if (!user) return;

                const game = database.getGame(args.game);
                if (!game || !game.players.some(p => p.id === user.id)) return;

                const client = new Client_Human(user.id, user.display_name, socket);
                GameServer.resumeGame(database, game, client);
            });
        });
    }

    private static startGame(database: Database, client1: Client, client2?: Client) {
        let player1;
        if (client1?.user_id) {
            player1 = database.getUser(client1.user_id);
        }
        let player2;
        if (client2?.user_id) {
            player2 = database.getUser(client2.user_id);
        }
        const game = database.newGame(player1 ?? null, player2 ?? null);
        const engine = new GameEngine(database, game, client1, client2);
        client1.start();
        client2?.start();
        setTimeout(() => {
            engine.start();
        }, 1000); // Wait a second to allow clients to join before the game begins, if they don't nbd
    }

    private static resumeGame(database: Database, game: SavedGame, client: Client_Human) {
        const player_id = game.players.findIndex(p => p.id === client.user_id) + 1;
        let engine = GameEngine.activeGames.find(g => g.game.id === game.id);
        if (engine) {
            engine.setClient(player_id, client);
            client.resume();
        } else {
            engine = new GameEngine(database, game, player_id === 1 ? client : game.players.length === 1 ? undefined : null, player_id === 2 ? client : game.players.length === 1 ? undefined : null);
            client.resume();
            setTimeout(() => {
                engine?.start();
            }, 1000); // Wait a second to allow clients to join before the game begins, if they don't nbd
        }
    }
};
