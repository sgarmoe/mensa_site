import { pool } from "../config/neonClient.js";

export async function writeSeasonDataToNeon(seasonRows, databaseRosterIdBySleeperId) {
    if (!Array.isArray(seasonRows)) {
        throw new TypeError("Season data must be an array");
    }

    if (!(databaseRosterIdBySleeperId instanceof Map)) {
        throw new TypeError("A Map from Sleeper roster IDs to database roster IDs is required");
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        for (const row of seasonRows) {
            const databaseRosterId = databaseRosterIdBySleeperId.get(row.roster_id);
            if (databaseRosterId == null) {
                throw new Error(`No database roster ID found for Sleeper roster ${row.roster_id}`);
            }

            const values = [
                databaseRosterId,
                row.season,
                row.regular_pf,
                row.regular_pa,
                row.regular_win_pct,
                row.playoff_pf,
                row.playoff_pa,
                row.playoff_win_pct
            ];

            if (values.slice(0, 2).some((value) => !Number.isInteger(value)) ||
                values.slice(2).some((value) => !Number.isFinite(value))) {
                throw new TypeError(`Invalid season data for roster ${row.roster_id}`);
            }

            await client.query(
                `INSERT INTO public.season_data
                    (roster_id, year, "Reg_PF", "Reg_PA", "Reg_W%", "Ply_PF", "Ply_PA", "Ply_W%")
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                values
            );
        }

        await client.query("COMMIT");
        return { inserted: seasonRows.length };
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}
