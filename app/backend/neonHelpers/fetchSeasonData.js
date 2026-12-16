import { calculateAllTimeStatistics } from "../helpers/processAllTimeData.js";
import { processMatchupDataForNeon } from "./fetchRegMatchupData.js";
import { processPlayoffBracketForNeon } from "./fetchPlayoffMatchData.js";
import { Result } from "postcss";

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
    //placeholder to put playoff processing


    //combine processed data into one for Neon writing
    //all agg data need to be pushed to a single flat object
    //will account one team for one full season 

    
    return processedRegData;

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
    //need to create Map w exact same structure as reg szn data
    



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
    
} 