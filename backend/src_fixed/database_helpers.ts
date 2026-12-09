import { config, day_row, db_tables, character_row, character_db_row } from "./bindings";
async function check_table_DB_exists(db: D1Database, 
table_name: string): Promise<boolean>{
    const check = await db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
                    .bind(table_name).first();
    return check !== null;
}

function table_not_in_game_data(table_name: string){
    throw Error(`game_data doesn't have table ${table_name}`);
}

export async function get_columns_of_table_DB(db: D1Database, 
table_name: string): Promise<string[]> {
    if(!(await check_table_DB_exists(db, table_name))){
        table_not_in_game_data(table_name);
    }
    const columns = await db.prepare(`PRAGMA table_info("${table_name}")`)
                            .all<{name: string}>();
    return columns.results.map(r => r.name);
}

export async function get_character_names(game_data: D1Database): Promise<string[]>{
    if(!(await check_table_DB_exists(game_data, db_tables.character_stats))){
        table_not_in_game_data(db_tables.character_stats);
    }
    const rows = await game_data.prepare(
                        `SELECT Character from ${db_tables.character_stats}`)
                        .all<Pick<character_row, "Character">>();
    return rows.results.map(r => r.Character); 
}

export async function reset_day_data(game_data: D1Database, current_time: Date): Promise<void>{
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
    await game_data.prepare("DELETE FROM day_data").run();
    const command = `
    INSERT INTO ${db_tables.day_data} VALUES ("date", "character", "correct_guesses")
    (?, ?, ?)`;

    const next_answer = await get_random_character(); 
    await game_data.prepare(command).bind(convert_to_date(), next_answer, 0).run();
}

export async function get_db_date(game_data: D1Database): Promise<Date>{
    if(!(await check_table_DB_exists(game_data, db_tables.day_data))){
        table_not_in_game_data(db_tables.day_data);
    }
    const db_date = await game_data.prepare(
        `SELECT date FROM ${db_tables.day_data}`).first<Pick<day_row, "date">>();
    if(db_date === null) throw Error(`date of database is null`);

    const [day, month, year] = db_date.date.split("-").map(Number);
    return new Date(year, month - 1, day);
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
        "First Arc": config.arcs.findLastIndex(
                    arc => arc.start <= first_app)
    }
}




