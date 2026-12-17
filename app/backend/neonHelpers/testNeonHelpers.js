import "../config/loadEnv.js";
import { processUserDataForNeon } from "./fetchUsersData.js";
import { processMatchupDataForNeon } from "./fetchRegMatchupData.js";
import { SEASONS } from "../config/seasons.js";
import { processPlayoffBracketForNeon } from "./fetchPlayoffMatchData.js";
import { aggregateDataForNeon } from "./fetchSeasonData.js";

const { leagueId } = SEASONS[2025];


//TODO
//use tests file to retrieve all data, validate final structure, 
//and return ready for writing


async function testNeonProcessing(year) {

    //TESTING USER PROCESSING
    // const usersById = await processUserDataForNeon(leagueId);
    // const users = Array.from(usersById.values());
    // console.log("User data for 2026", users);

    //TESTING REG MATCHUP PROCESSING
    // console.log("starting matchup raw data fetch");
    // const matchupRawData = await processMatchupDataForNeon(2026);

    // for (let i = 0; i < 25; i++) {
    //     console.log("raw matchup data: ", matchupRawData[i]);
    // }
    


    //TESTING PLAYOFF DATA PROCESSING
    // console.log("starting playoff data processing");
    // const playoffData = await processPlayoffBracketForNeon(year);
    // //only need ROWS for neon processing info
    // console.log(playoffData.rows);

    //TESTING AGGREGATE DATA STEPS
    console.log("Testing data agg and processing steps");
    const formattedSeasonData = await aggregateDataForNeon(year);
    console.log([...formattedSeasonData]);


}

const year = 2025;
testNeonProcessing(year).catch((error) => {
    console.error(`Failed to process ${year} playoff data:`, error);
    process.exitCode = 1;
});