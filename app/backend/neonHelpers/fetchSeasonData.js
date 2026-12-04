import { calculateAllTimeStatistics } from "../helpers/processAllTimeData.js";
import { processMatchupDataForNeon } from "./fetchRegMatchupData.js";
import { processPlayoffBracketForNeon } from "./fetchPlayoffMatchData.js";

//goal: aggregate and process season statistics for each team 
//includes reg and playoff W%, PA, PF for each year
//want to execute weekly for ongoing seasons to keep updated data

export async function aggregateDataForNeon(year) {   //final method to call & process all data

    const gamesMap = await fetchRegSznGamesMap(year);
    const playoffGamesMap = await fetchPlayoffGamesMap(year);

    const gamesByRosterId = formatRegData(gamesMap);


    //all agg data need to be pushed to a single flat object
    //will account one team for one full season 

    
    return gamesByRosterId;

}




async function fetchRegSznGamesMap(year) {
    if(!year) {
        throw new Error("no year detected: ", Error);
    }

    const gamesMap = await processMatchupDataForNeon(year);
    return gamesMap;
}

async function fetchPlayoffGamesMap(year) {
    if (!year) {
        throw new Error("no year detected: ", Error);
    }

    const playoffGameMap = await processPlayoffBracketForNeon(year);
    return playoffGameMap; 
}


function formatRegData(gamesMap) {
    // if (!Array.isArray(gamesMap)) {
    //     throw new TypeError("Regular-season games must be an array");
    // }

    const gamesByRosterId = new Map();

    for (const game of gamesMap) {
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

function processRegSznData(gamesMap) {
    //do math on formatted reg szn data
    console.log(gamesMap[1]);


}

function processPlayoffDataForNeon(playoffGameMap) {
    
}