import { calculateAllTimeStatistics } from "../helpers/processAllTimeData.js";
import { processMatchupDataForNeon } from "./fetchRegMatchupData.js";
import { processPlayoffBracketForNeon } from "./fetchPlayoffMatchData.js";

//goal: aggregate and process season statistics for each team 
//includes reg and playoff W%, PA, PF for each year
//want to execute weekly for ongoing seasons to keep updated data

export async function aggregateDataForNeon(year) {   //final method to call & process all data

    //fetch each games map 
    const regSznGamesMap = await fetchRegSznGamesMap(year);
    const playoffBracket = await fetchPlayoffGamesMap(year);

    //format data to be ready for processing
    const gamesByRosterId = formatRegData(regSznGamesMap);
    const playoffGamesByRosterId = formatPlayoffData(playoffBracket);

    // process each data set 
    const processedRegData = processRegSznData(gamesByRosterId);
    const processedPlayoffData = processPlayoffData(playoffGamesByRosterId);
    const seasonRows = aggregateFinalData(
        year,
        gamesByRosterId,
        playoffGamesByRosterId,
        processedRegData,
        processedPlayoffData
    );

    return seasonRows;

}

async function fetchRegSznGamesMap(year) {
    if(!year) {
        throw new Error("no year detected: ", Error);
    }

    const regSznGamesMap = await processMatchupDataForNeon(year);
    return regSznGamesMap;
}

async function fetchPlayoffGamesMap(year) {
    if (!year) {
        throw new Error("no year detected: ", Error);
    }

    const playoffGameMap = await processPlayoffBracketForNeon(year);
    return playoffGameMap; 
}

function formatRegData(gamesMap) {

    const gamesByRosterId = new Map();

    for (const game of gamesMap.values()) {
        if (game?.roster_id == null) {
            throw new Error("Regular-season game is missing a roster ID");
        }

        if (!gamesByRosterId.has(game.roster_id)) {
            gamesByRosterId.set(game.roster_id, []);
        }

        gamesByRosterId.get(game.roster_id).push(game);
    }

    for (const games of gamesByRosterId.values()) {
        games.sort((first, second) => first.week - second.week);
    }
    return gamesByRosterId;
}

function formatPlayoffData(playoffBracket) {
    if (!Array.isArray(playoffBracket?.rows)) {
        throw new Error("Invalid playoff data response: expected a rows array");
    }

    const gamesByRosterId = new Map();

    const addTeamGame = (rosterId, opponentRosterId, teamName, opponentName, pf, pa, week, row) => {
        if (rosterId == null || opponentRosterId == null) {
            return;
        }

        if (!Number.isFinite(pf) || !Number.isFinite(pa)) {
            throw new Error(`Invalid playoff score for roster ${rosterId}`);
        }

        const sameRoster = (first, second) => String(first) === String(second);
        let result = "T";
        if (row.winner != null && sameRoster(row.winner, rosterId)) {
            result = "W";
        } else if (row.loser != null && sameRoster(row.loser, rosterId)) {
            result = "L";
        } else if (pf > pa) {
            result = "W";
        } else if (pf < pa) {
            result = "L";
        }

        if (!gamesByRosterId.has(rosterId)) {
            gamesByRosterId.set(rosterId, []);
        }

        gamesByRosterId.get(rosterId).push({
            season: row.year,
            week,
            bracket_type: row.bracket_type,
            round: row.round,
            matchupId: row.match_id,
            roster_id: rosterId,
            team_name: teamName,
            opponent_id: opponentRosterId,
            opponent_name: opponentName,
            pf,
            pa,
            result
        });
    };

    for (const row of playoffBracket.rows) {
        if (row.bracket_type !== "winner") {
            continue;
        }

        if (
            row.team1_roster_id == null ||
            row.team2_roster_id == null ||
            !Number.isFinite(row.team1_score) ||
            !Number.isFinite(row.team2_score)
        ) {
            continue;
        }

        const team1Week = row.source_data?.team1_game?.week ?? row.round;
        const team2Week = row.source_data?.team2_game?.week ?? row.round;

        addTeamGame(
            row.team1_roster_id,
            row.team2_roster_id,
            row.team1_name,
            row.team2_name,
            row.team1_score,
            row.team2_score,
            team1Week,
            row
        );
        addTeamGame(
            row.team2_roster_id,
            row.team1_roster_id,
            row.team2_name,
            row.team1_name,
            row.team2_score,
            row.team1_score,
            team2Week,
            row
        );
    }

    for (const games of gamesByRosterId.values()) {
        games.sort((first, second) =>
            first.round - second.round ||
            first.matchupId - second.matchupId
        );
    }

    return gamesByRosterId;
}

function processRegSznData(gamesMap) {

    const finalRegSznData = new Map();
    console.log("entered processRegSznData");

    for (const [rosterId, games] of gamesMap) {
        const totals = { games: 0, pf: 0, pa: 0, wins: 0, losses: 0, ties: 0 };

        for (const { pf, pa, result } of games) {
            totals.games++;
            totals.pf +=pf;
            totals.pa +=pa;

            if (result === "W") totals.wins++;
            else if (result === "L") totals.losses++;
            else if (result === "T") totals.ties++;
        }

        finalRegSznData.set(rosterId, totals);
    }
    return finalRegSznData;
}

function processPlayoffData(playoffGameMap) {
    const finalPlayoffData = new Map();

    for (const [rosterId, games] of playoffGameMap) {
        const totals = { games: 0, pf: 0, pa: 0, wins: 0, losses: 0, ties: 0 };

        for (const { pf, pa, result } of games) {
            totals.games++;
            totals.pf += pf;
            totals.pa += pa;

            if (result === "W") totals.wins++;
            else if (result === "L") totals.losses++;
            else if (result === "T") totals.ties++;
        }

        finalPlayoffData.set(rosterId, totals);
    }
    return finalPlayoffData;
} 

function aggregateFinalData(year, regGamesByRosterId, playoffGamesByRosterId, processedRegData, processedPlayoffData) {
    const rosterIds = new Set([
        ...processedRegData.keys(),
        ...processedPlayoffData.keys()
    ]);

    return Array.from(rosterIds)
        .sort((first, second) => Number(first) - Number(second))
        .map((rosterId) => {
            const regular = processedRegData.get(rosterId) ?? {
                games: 0,
                pf: 0,
                pa: 0,
                wins: 0,
                losses: 0,
                ties: 0
            };
            const playoff = processedPlayoffData.get(rosterId) ?? {
                games: 0,
                pf: 0,
                pa: 0,
                wins: 0,
                losses: 0,
                ties: 0
            };

            const regularGame = regGamesByRosterId.get(rosterId)?.[0];
            const playoffGame = playoffGamesByRosterId.get(rosterId)?.[0];
            const regularWinPercentage = calculateWinPercentage(regular);
            const playoffWinPercentage = calculateWinPercentage(playoff);

            return {
                season: Number(year),
                roster_id: rosterId,
                team_name: regularGame?.team_name ?? playoffGame?.team_name ?? "Unknown Team",
                regular_games: regular.games,
                regular_pf: regular.pf,
                regular_pa: regular.pa,
                regular_wins: regular.wins,
                regular_losses: regular.losses,
                regular_ties: regular.ties,
                regular_win_pct: regularWinPercentage,
                playoff_games: playoff.games,
                playoff_pf: playoff.pf,
                playoff_pa: playoff.pa,
                playoff_wins: playoff.wins,
                playoff_losses: playoff.losses,
                playoff_ties: playoff.ties,
                playoff_win_pct: playoffWinPercentage
            };
        });
}

function calculateWinPercentage(totals) {
    if (totals.games === 0) {
        return 0;
    }

    const winPercentage = (totals.wins + (totals.ties * 0.5)) / totals.games;
    return Number(winPercentage.toFixed(4));
}