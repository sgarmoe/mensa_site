import { fetchAllMatchups } from "../lib/fetchSleeperData.js";
import { matchRosterIdsToUser } from "./matchRosterIdsToUser.js";
import { SEASONS } from "../config/seasons.js";

function getSeasonConfig(year) {
    const season = SEASONS[year];
    if (!season) throw new Error(`Season not found: ${year}`);
    return season;
}


export async function processRegSznWeeklyMatchups(year) {
    const { regularWeeks } = getSeasonConfig(year);
    const weeks = Array.from({ length: regularWeeks }, (_, i) => i + 1);
    return processWeeklyMatchupData(year, weeks);
}

export async function processPlayoffWeeklyMatchups(year) {
    const { playoffWeeks } = getSeasonConfig(year);
    return processWeeklyMatchupData(year, playoffWeeks);
}

export async function processWeeklyMatchupData(year, weeks) {
    const season = getSeasonConfig(year);
    const { leagueId, regularWeeks } = season;
    const weeksToProcess = weeks ?? Array.from({ length: regularWeeks }, (_, i) => i + 1);
    if (!Array.isArray(weeksToProcess)) {
        throw new TypeError("Weeks to process must be an array");
    }

    const teamHistory = new Map();
    const profiles = await matchRosterIdsToUser(leagueId);  

    function storeTeamResults(roster_id) {

        if (!teamHistory.has(roster_id)) {
            const profile = profiles.get(roster_id);
            teamHistory.set(roster_id, {
                roster_id,
                team_name: profile?.teamName ?? "Unknown Team",
                avatar: profile?.avatar ?? null,
                games: [],
                wins: 0,
                losses: 0,
                pf: 0,
                pa: 0
            });
        }
    }
    
    const weekResults = await Promise.all(
        weeksToProcess.map(async (week) => {
            try {
                const matchups = await fetchAllMatchups(leagueId, week);
                return { week, matchups };
            } catch (err) {
                console.warn(`No matchups available for ${year} week ${week}`);
                return { week, matchups: null };
            }
        })
    );

    for (const { week: currentWeek, matchups } of weekResults) {
        if (!Array.isArray(matchups) || matchups.length === 0) {
            continue;
        }
    
        const matchupMap = new Map();
        for (const entry of matchups) {
            const matchupId = entry.matchup_id;
            if (matchupId == null) continue;

            if (!matchupMap.has(matchupId)) {
                matchupMap.set(matchupId, []);
            }
            matchupMap.get(matchupId).push(entry);
        }

        //need to clarify below section - unsure which portions make it into final teamHistory array
        //how does teamARecord (and B) make it into history?
    for (const [matchup_id, teams] of matchupMap.entries()) {
        if (teams.length !== 2) continue; 

        const [teamA, teamB] = teams;

        const teamAName = profiles.get(teamA.roster_id)?.teamName ?? "Unknown Team";
        const teamBName = profiles.get(teamB.roster_id)?.teamName ?? "Unknown Team";

        storeTeamResults(teamA.roster_id);
        storeTeamResults(teamB.roster_id);

        const teamARecord = teamHistory.get(teamA.roster_id);
        const teamBRecord = teamHistory.get(teamB.roster_id);

        const teamAPoints = Number(teamA.points) || 0;
        const teamBPoints = Number(teamB.points) || 0;

        teamARecord.pf+= teamAPoints;
        teamARecord.pa+= teamBPoints;

        teamBRecord.pf+= teamBPoints;
        teamBRecord.pa+= teamAPoints;

        let resultA, resultB;

        if (teamAPoints > teamBPoints) {
            teamARecord.wins++;
            teamBRecord.losses++;
            resultA = 'W';
            resultB = 'L';
        } else if (teamBPoints > teamAPoints) {
            teamARecord.losses++;
            teamBRecord.wins++;
            resultA = 'L';
            resultB = 'W';
       } else {
            resultA = 'T';
            resultB = 'T';
        }
        
         teamARecord.games.push({
            year, 
            week: currentWeek, 
            matchup_id, 
            roster_id: teamA.roster_id,
            team_name: teamAName,
            opponent_roster_id: teamB.roster_id, 
            opponent_name: teamBName,
            pf: teamAPoints,
            pa: teamBPoints,
            result: resultA
        });

        teamBRecord.games.push({
            year, 
            week: currentWeek, 
            matchup_id, 
            roster_id: teamB.roster_id,
            opponent_roster_id: teamA.roster_id, 
            opponent_name: teamAName,
            pf: teamBPoints,
            pa: teamAPoints,
            result: resultB
        });
        }
    }

    if (teamHistory.size === 0) {
        return [];
    }
    return Array.from(teamHistory.values());
}