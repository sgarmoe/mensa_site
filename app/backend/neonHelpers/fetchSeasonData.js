import { calculateAllTimeStatistics } from "../helpers/processAllTimeData.js";

//goal: aggregate and process season statistics for each team 
//includes reg and playoff W%, PA, PF for each year
//want to execute weekly for ongoing seasons to keep updated data

//should be able to use the reg and playoff specific calls to 
//processWeeklyMatchupData to return the distinct data that can 
//be separately put into neon and also aggregated

//TODO
//analyze current data processing fns to find best way of 
//getting aggregated and non agg data to HERE to be processed
//for neon writing

