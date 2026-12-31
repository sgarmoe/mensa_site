import { pool } from "../config/neonClient.js";
import { processUserDataForNeon } from "./fetchUsersData.js";
import { CURRENT_YEAR, SEASONS } from "../config/seasons.js";
import { CURRENT_LEAGUE_ID } from "../config/currentLeague.js";


const { leagueId } = SEASONS[CURRENT_YEAR];

//TODO
//use writeToNeon.js to create scaffold of connection and writing



//use below for past season population
//const { pastLeagueId } = SEASONS[2025];

async function writeUsersDataToNeon(leagueId) {

    const usersById = await processUserDataForNeon(leagueId);
    const users = Array.from(usersById.values());
    console.log(`User data for ${SEASONS.CURRENT_YEAR}`, users);

}
