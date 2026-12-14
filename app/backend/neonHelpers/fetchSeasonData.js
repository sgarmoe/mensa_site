import { calculateAllTimeStatistics } from "../helpers/processAllTimeData.js";
import { processMatchupDataForNeon } from "./fetchRegMatchupData.js";
import { processPlayoffBracketForNeon } from "./fetchPlayoffMatchData.js";
import { Result } from "postcss";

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
    //ues map: uses roster ID as the key, and data as the values stored 
    //in reference with that key 

    //determine how to push all data to the map and process for W%

    //assign all roster IDs to map as new keys
    //sort by roster ID to put all in numerical order
    //iterate over map according to each roster ID
    //calculate wins, losses, total games, W%, PF, PA
    //push all to final map and return 

    const finalRegSznData = new Map();
    console.log("entered processRegSznData");


    for (const [rosterId, games] of gamesMap) {
        console.log(rosterId, games[0]);
        // for (const game of games) {
        //     console.log(rosterId, game);
        // }
    }

    for (const [rosterId, games] of gamesMap ) {
        if (rosterId == null) {
            break;
        }
        finalRegSznData.push({
            pf, 
            pa, 
            result
        });
    }

    //for loop to process each roster according to ID,
    //resulting in PF, PA, and % for full szn 


}

function processPlayoffData(playoffGameMap) {
    
} 