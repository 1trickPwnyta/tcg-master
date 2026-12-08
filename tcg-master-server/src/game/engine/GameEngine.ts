import { Client_AI } from "../../ai/Client_AI.js";
import { Game as Game } from "../state/Game.js";
import { Player } from "../state/Player.js";
import { Client, ClientEvent, ClientEventType } from "../../Client.js";
import { SerializationHydrate } from "../state/serializer.js";
import { Database, SavedGame } from "../../database/Database.js";
import { MainEngine } from "./MainEngine.js";
import { Interrupt, InterruptAsync, InterruptSync } from "../state/interrupts/Interrupt.js";
import { Card } from "../state/Card.js";

export class GameEngine extends MainEngine {
    public static activeGames: GameEngine[] = [];

    private readonly database: Database;
    public readonly clients: Client[] = [];
    private options: { prizes?: number };
    public override simulation: boolean = false;

    public constructor(database: Database, game: SavedGame, client1?: Client | null, client2?: Client | null, options: { prizes: number } = { prizes: 6 }) {
        super();
        GameEngine.activeGames.push(this);

        this.database = database;
        this.options = options;

        if (client1 === undefined) {
            client1 = new Client_AI(null, "COM");
            client1.engine = this;
        }
        if (client1) {
            client1.engine = this;
            client1.player_id = client1.player_id ?? 1;
            this.clients.push(client1);
        }

        if (client2 === undefined) {
            client2 = new Client_AI(null, "COM");
            client2.engine = this;
        }
        if (client2) {
            client2.engine = this;
            client2.player_id = client2.player_id ?? 2;
            this.clients.push(client2);
        }

        if (game) {
            if (game?.state) {
                this._game = SerializationHydrate(JSON.parse(game.state), this);
            } else {
                this._game = new Game(game.id, this, { prizes: this.options.prizes ?? 6 });
                this.game.players.push(new Player(1, this, this.clients[0].user_id, this.clients[0].name));
                this.game.players.push(new Player(2, this, this.clients[1].user_id, this.clients[1].name));
            }

            if (this.clients[0]) {
                this.clients[0].player = this.game.players[0];
            }
            if (this.clients[1]) {
                this.clients[1].player = this.game.players[1];
            }
        }
    }

    public override saveGame() {
        this.database.saveGame(this.game);
    }

    public start() {
        this.game.update();
    }

    public override end(winner_id: number, ...message: any[]) {
        super.end(winner_id, ...message);
        const winner = this.game.getPlayer(winner_id);
        this.send(...message, winner, "wins!");
        this.sendEventTo(winner, {
            type: ClientEventType.Banner,
            args: { message: "You win.", permanent: true }
        });
        this.sendEventTo(winner.opponent, {
            type: ClientEventType.Banner,
            args: { message: "You lose.", permanent: true }
        });
        for (const client of this.clients) {
            client.notify_gameOver(winner);
        }
        this.database.endGame(this.game.id, Client.flatten(...message), winner.user_id ?? undefined);
    }

    private getClient(player_id: number): Client | null {
        return this.clients.find(c => c.player_id === player_id) ?? null;
    }

    public setClient(player_id: number, client: Client) {
        const current = this.getClient(player_id);
        if (current) {
            this.clients.splice(this.clients.indexOf(current), 1);
        }
        client.engine = this;
        client.player_id = player_id;
        client.player = this.game.getPlayer(player_id);
        this.clients.push(client);
    }

    public override sendInterrupt(interrupt: Interrupt) {
        if (interrupt instanceof InterruptAsync) {
            for (const sub of interrupt.interrupts) {
                this.sendInterrupt(sub);
            }
        } else if (interrupt instanceof InterruptSync) {
            const client = this.clients.find(c => c.player_id === interrupt.player);
            client?.prompt(interrupt as InterruptSync);
        }
    }

    public override send(...parts: any[]) {
        const id = this.game.recordMessage(parts);
        for (const player of this.game.players) {
            this.sendToWithId(player, id, ...parts);
        }
    }

    public override sendTo(player: Player, ...parts: any[]) {
        this.sendToWithId(player, -1, ...parts);
    }

    public override sendToWithId(player: Player, id: number, ...parts: any[]) {
        if (this.game.winner_id) return;
        const client = this.clients.find(c => c.player_id === player.id);
        client?.send(id, ...parts);
    }

    public override sendEvent(event: ClientEvent, ...message: any[]) {
        if (this.game.winner_id) return;
        if (message.length) {
            this.send(...message);
        }
        for (const player of this.game.players) {
            this.sendEventTo(player, event);
        }
    };

    public override sendEventTo(player: Player, event: ClientEvent, ...message: any[]) {
        if (this.game.winner_id) return;
        if (message.length) {
            this.sendTo(player, ...message);
        }
        const client = this.clients.find(c => c.player_id === player.id);
        client?.sendEvent(event);
    }

    public override sendSync() {
        for (const client of this.clients) {
            client.sync();
        }
    }

    public override showcase(card: Card) {
        for (const client of this.clients) {
            client.showcase(card.def);
        }
    }

    public override sendError(player: Player, message: string) {
        if (this.game.winner_id) return;
        const client = this.clients.find(c => c.player_id === player.id);
        client?.error(message);
    }

    public override sendWait(player: Player) {
        this.getClient(player.id)?.wait();
    }

    public override sendEndOfTurn() {
        for (const client of this.clients) {
            client.notify_endOfTurn();
        }
    }
};
