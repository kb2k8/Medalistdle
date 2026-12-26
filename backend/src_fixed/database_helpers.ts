import { config, day_row, db_tables, character_row, character_db_row } from "./bindings";
//general table functions
async function check_table_DB_exists(db: D1Database, 
table_name: string): Promise<boolean>{
    const check = await db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
    .bind(table_name).first();
    return check !== null;
}

function table_not_in_game_data(table_name: string){
    throw Error(`game_data doesn't have table ${table_name}`);
}

export async function get_table_db_property<T>(game_data: D1Database, table_name: string, 
property: string): Promise<T[]>{
    await check_table_DB_exists(game_data, table_name);
    if(!(await check_table_DB_exists(game_data, table_name))){
        table_not_in_game_data(table_name);
    }
    const column = await game_data.prepare(
        `SELECT ${property} FROM ${db_tables.day_data}`).all<{[property]: T}>();
    if(column === null) return [];
    return column.results.map(r => r[`${property}`]);
}

//day_data table functions
export async function get_db_date(game_data: D1Database): Promise<Date>{
    const db_date = await get_table_db_property<day_row["date"]
    >(game_data, db_tables.day_data, "date");
    if(!db_date.length) throw Error(`date of database is null`);
    const [day, month, year] = db_date[0].split("-").map(Number);
    return new Date(year, month - 1, day);
}

export async function add_count(game_data: D1Database): Promise<void>{
    //get_db_date returns Date object, not string array.
    const db_date = await get_table_db_property<day_row["date"]
    >(game_data, db_tables.day_data, "date");
    const count = await get_table_db_property<day_row["correct_guesses"]
    >(game_data, db_tables.day_data, "correct_guesses");
    await game_data.prepare(`UPDATE ${db_tables.day_data} 
        SET correct_guesses = ? WHERE date = ?`).bind(count[0] + 1, db_date[0]).run();
    
}
//The times in the Dates object here have been shifted so that when some kind of time in UTC+0
//is called the result is actually UTC+config.timezone_buffer. Remember to shift accordingly
//by += config.timezone_buffer in hours) when creating a new Date.
//Similarly, when doing comparisions in UTC+config.timezeone_buffer call UTC+0 functions.
export async function reset_day_data(game_data: D1Database): Promise<number>{
    function get_current_date(): Date{
        const current_time = new Date();
        current_time.setUTCHours(current_time.getUTCHours() + config.timezone_buffer);
        return current_time;
    }

    async function transfer_day(): Promise<void>{
        async function get_random_character(): Promise<string>{
            const names = await get_character_names(game_data);
            return names[Math.floor(Math.random() * names.length)];
        }
        
        function convert_to_date(): string{
            const day = String(current_time.getUTCDate()).padStart(2, "0");
            const month = String(current_time.getUTCMonth() + 1).padStart(2, "0");
            const year = String(current_time.getUTCFullYear()).padStart(4, "0");
            return `${day}-${month}-${year}`;
        }
        
        if(!(await check_table_DB_exists(game_data, db_tables.day_data))){
            table_not_in_game_data(db_tables.day_data);
        }
        const command = `
        DELETE FROM day_data;
        INSERT INTO ${db_tables.day_data} ("date", "character", "correct_guesses")
        VALUES (?, ?, ?)`;
        
        const next_answer = await get_random_character(); 
        await game_data.prepare(command).bind(convert_to_date(), next_answer, 0).run();
    }

    const current_time = get_current_date();
    const db_date = await get_db_date(game_data);
    db_date.setDate(db_date.getDate() + 1);
    if(current_time.getTime() > db_date.getTime()) await transfer_day();

    const next_day_time = new Date(Date.UTC(
        current_time.getUTCFullYear(), current_time.getUTCMonth(), current_time.getUTCDate() + 1));
    const ms_until_next_day = next_day_time.getTime() - current_time.getTime();
    return ms_until_next_day;
}

//character_stats table functions
export async function get_character_names(game_data: D1Database): Promise<string[]>{
    if(!(await check_table_DB_exists(game_data, db_tables.character_stats))){
        table_not_in_game_data(db_tables.character_stats);
    }
    const rows = await game_data.prepare(
                        `SELECT Character from ${db_tables.character_stats}`)
                        .all<Pick<character_row, "Character">>();
    return rows.results.map(r => r.Character); 
}

export async function get_character_row(game_data: D1Database, character: string): Promise<character_row>{
    if(!(await check_table_DB_exists(game_data, db_tables.character_stats))){
        table_not_in_game_data(db_tables.character_stats);
    }
    const db_row = await game_data.prepare(`
        SELECT * FROM ${db_tables.character_stats} WHERE Character = ?`)
        .bind(character).first<character_db_row>();
    if(db_row === null) throw Error(`character ${character} not in character_stats table`);
    
    const {
        "Highest Known Jump Combo": tmp,
        "First Appearance": first_app,
        "Age Relative To Inori": age_rela,  
        ...rest
    } = db_row;

    return {
        ...rest,
        "Age": age_rela === null ? null : age_rela + config.inori_age,
        "First Arc": config.arcs.findLastIndex(arc => arc.start <= first_app)
    }
}




