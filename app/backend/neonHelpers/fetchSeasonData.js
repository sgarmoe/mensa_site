import { calculateAllTimeStatistics } from "../helpers/processAllTimeData.js";
import { processMatchupDataForNeon } from "./fetchRegMatchupData.js";
import { processPlayoffBracketForNeon } from "./fetchPlayoffMatchData.js";

//goal: aggregate and process season statistics for each team 
//includes reg and playoff W%, PA, PF for each year
//want to execute weekly for ongoing seasons to keep updated data

export async function aggregateDataForNeon(year) {   //final method to call & process all data


    //get each games map for processing
    
    const regSznGamesMap = await fetchRegSznGamesMap(year);
    const playoffGamesMap = await fetchPlayoffGamesMap(year);


    //format data to be ready for math processing
    const gamesByRosterId = formatRegData(regSznGamesMap);


    //math process each data set 
    const processedRegData = processRegSznData(gamesByRosterId);

    //combine processed data into one for Neon writing
    //all agg data need to be pushed to a single flat object
    //will account one team for one full season 

    
    return gamesByRosterId;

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
    // if (!Array.isArray(gamesMap)) {
    //     throw new TypeError("Regular-season games must be an array");
    // }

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



function processRegSznData(gamesMap) {
    //ITERATE WITH MAP APPROPRIATE SYNTAX
    //data are ready for processing as of 12/9

    //do math on formatted reg szn data
    console.log("entered processRegSznData");


    for (const [rosterId, games] of gamesMap) {
        console.log(rosterId, games[0]);
        // for (const game of games) {
        //     console.log(rosterId, game);
        // }
    }

    //for loop to process each roster according to ID,
    //resulting in PF, PA, and % for full szn 


}

function processPlayoffData(playoffGameMap) {
    
}