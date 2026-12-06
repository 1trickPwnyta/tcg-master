import { Choice } from "../Choice.js";
import { InterruptSync } from "../Interrupt.js";
import { InterruptResolution } from "../InterruptResolution.js";
import { ResolvesInterrupt } from "../InterruptResolver.js";
import { MenuOption } from "../MenuOption.js";
import { InterruptContext, InterruptWorker } from "./InterruptWorker.js";

@ResolvesInterrupt(InterruptResolution.Retreat)
export class InterruptWorker_Retreat extends InterruptWorker {
    public override execute(context: InterruptContext, target_id: number | MenuOption.Retreat, replacement_id: number, ...energy_id: number[]): boolean {
        const player = context.engine.game.activePlayer;
        if (context.engine.simulation && context.engine.game.turn!.retreats >= 2) {
            context.engine.sendError(player, "You can't retreat more than twice per turn in a simulation.");
            return false;
        }

        if (!player.bench.count) {
            context.engine.sendError(player, "There are no Pokémon on your bench to switch with.");
            return false;
        }

        const card = player.activePokemon!;
        const cantRetreatReason = card.cantRetreatReason();
        if (cantRetreatReason) {
            context.engine.sendError(player, `${card.name} can't retreat due to ${cantRetreatReason}.`);
            return false;
        }
        const energy = card.attachments.energyCards;
        const paid = [];
        let amount = 0;
        while (energy.length && amount < card.def.retreat) {
            const next = energy.pop()!;
            amount += next.amount;
            paid.push(next.card.id);
        }
        if (amount < card.def.retreat) {
            context.engine.sendError(player, `${card.name} doesn't have enough energy to retreat.`);
            return false;
        } else if (target_id !== MenuOption.Retreat) {
            if (context.engine.search.getCard(target_id)!.location != card.attachments) {
                replacement_id = target_id;
            } else {
                energy_id.push(target_id);
            }

            const energyCards = energy_id.map(e => card.attachments.energyCards.find(c => c.card.id === e));
            const total = energyCards.reduce((total, current) => total + (current?.amount ?? 0), 0);

            if (total < card.def.retreat) {
                context.engine.interrupts.interrupt(new InterruptSync(player)
                    .withPrompt("Choose an energy card to discard from", card, ".")
                    .withChoices(card.attachments.energyCards.filter(c => !energyCards.some(e => e?.card == c.card)).map(c => new Choice(c.card)))
                    .withResolution(InterruptResolution.Retreat)
                    .withArgs(replacement_id, ...energy_id));
                return true;
            }

            for (const energyCard of energyCards) {
                energyCard?.card.discard();
            }

            let failToStatus = false;
            for (const status of card.modifiers) {
                if (!status.modifier.try_retreat({
                    engine: context.engine,
                    owner: player,
                    card: card
                })) {
                    failToStatus = true;
                    break;
                }
            }

            if (!failToStatus) {
                const replacement = context.engine.search.getCard(replacement_id)!;
                player.bench.add(player.activePokemon!);
                player.active.add(replacement);
                context.engine.send(player, "'s", card, "retreated to the bench.");
                context.engine.send(player, "sent out", player.activePokemon, "!");
                context.engine.game.turn!.retreats++;
            }

            return true;
        } else {
            context.engine.interrupts.interrupt(new InterruptSync(player)
                .withPrompt("Which Pokémon on your bench will replace", card, "?")
                .withChoices(player.bench.cards.map(c => new Choice(c)))
                .withResolution(InterruptResolution.Retreat));
            return true;
        }
    }
};
