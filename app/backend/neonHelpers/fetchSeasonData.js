import { calculateAllTimeStatistics } from "../helpers/processAllTimeData.js";
import { processMatchupDataForNeon } from "./fetchRegMatchupData.js";
import { processPlayoffBracketForNeon } from "./fetchPlayoffMatchData.js";

//goal: aggregate and process season statistics for each team 
//includes reg and playoff W%, PA, PF for each year
//want to execute weekly for ongoing seasons to keep updated data

function aggregateDataForNeon() {   //final method to call & process all data

    const gamesMap = fetchRegSznGamesMap(year);
    const playoffGamesMap = fetchPlayoffGamesMap(year);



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


function processRegDataForNeon(gamesMap) {



}

function processPlayoffDataForNeon(playoffGameMap) {
    
}