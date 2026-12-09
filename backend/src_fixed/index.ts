import { Hono } from 'hono'
import * as db_operation from './database_helpers';
import { config, db_tables } from "./bindings";
const app = new Hono<{Bindings: Env}>()

// Applying CORS
app.use('*', async (context, next) => {
    const origin = context.req.header('Origin')
    const allowedOrigins = [
        'https://medalistdle.netlify.app',
        'http://127.0.0.1:5500',
        'http://localhost:5500'
    ]

    if (origin && allowedOrigins.includes(origin)) {
        context.header('Access-Control-Allow-Origin', origin)
    }

    context.header('Access-Control-Allow-Credentials', 'true')
    context.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
    context.header('Access-Control-Allow-Headers', 'Content-Type,Authorization')

    if (context.req.method === 'OPTIONS') {
        return context.body(null, 204)
    }
    await next()
})

// testing interface, do whatever you want here.
app.get("/test", async (c) => {
    const character_list = await db_operation.get_character_names(c.env.GAME_DATA_DB);
    const jobs = ["A", "B", "C"];

    const results = await Promise.all(
        jobs.map(async (job, index) => {
        console.log(`Started ${job}`);

        await new Promise((resolve) =>
            setTimeout(resolve, (3 - index) * 1000)
        );

        console.log(`Finished ${job}`);
        return `${job} complete`;
        })
    );

    return c.json(results);
});



//gets called whenever an user loads the website.
app.get("/start", async(c) => {
    function get_current_date(): Date{
        const current_time = new Date();
        current_time.setUTCHours(current_time.getUTCHours() + config.timezone_buffer);
        return current_time;
    }
    const current_time = get_current_date();
    const db_date = await db_operation.get_db_date(c.env.GAME_DATA_DB);
    db_date.setDate(db_date.getDate() + 1);
    if(current_time.getTime() > db_date.getTime()){
        await db_operation.reset_day_data(c.env.GAME_DATA_DB, current_time);
    }
    const next_day_time = new Date(current_time.getUTCFullYear(),
    current_time.getUTCMonth(), current_time.getUTCDate() + 1);
    console.log(next_day_time.toDateString(), current_time.toDateString());
    const ms_until_next_day = next_day_time.getTime() - current_time.getTime();
    return c.json({
        columns: (await db_operation.get_columns_of_table_DB(c.env.GAME_DATA_DB, 
                                                             db_tables.character_stats)),
        characters_name: (await db_operation.get_character_names(c.env.GAME_DATA_DB)),
        ms_until_next_day
    });
});
export default app
