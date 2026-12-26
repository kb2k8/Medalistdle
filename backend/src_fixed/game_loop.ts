import { Hono } from 'hono'
import * as db_operation from './database_helpers';
import { db_tables, character_row, day_row, config } from "./bindings";
const game = new Hono<{Bindings: Env}>()
// testing interface, do whatever you want here.
game.get("/test", async(c) => {
    const ans = await db_operation.get_table_db_property(c.env.GAME_DATA_DB, "day_data", "date");
    return c.json({ans});
});
//gets called whenever an user loads the website.
game.get("/start", async(c) => {
    try{
        const ms_until_next_day = await db_operation.reset_day_data(c.env.GAME_DATA_DB);
        const char_names = await db_operation.get_character_names(c.env.GAME_DATA_DB);
        const tmp = await db_operation.get_character_row(c.env.GAME_DATA_DB, char_names[0]);
        return c.json({
            columns: Object.keys(tmp),
            characters_name: char_names,
            ms_until_next_day
        });
    }
    catch(e){
        console.error(e)
        if(e instanceof Error){
            return c.json({ result: "invalid", error: e.message })
        } 
        return c.json({result: "invalid", error: "unknown"});
    }
});

game.post("/guess", async(c) => {
    type comparison = "true" | "false" | "unknown" | "higher" | "lower";
    type jumps = character_row["Highest Known Jump"]; type bday = character_row["Birthday"];
    function is_lower_pair(a: [number, number], b: [number, number]): boolean{
        return a[0] != b[0] ? a[0] < b[0] : a[1] < b[1];
    }

    //assumes inequality
    function compare_jumps(guess: jumps, ans: jumps): comparison{
        if(!guess || !ans) return "unknown";
        function decode(val: NonNullable<jumps>): [number, number]{
            const val_arr = val.split(" ");
            return [config.rotations.indexOf(val_arr[0] as any),
                    config.jump_types.indexOf(val_arr[1] as any)];
        }
        return is_lower_pair(decode(guess), decode(ans)) ? "higher" : "lower";
    }

    function compare_bday(guess: bday, ans: bday): comparison{
        if(!guess || !ans) return "unknown";
        function decode(val: NonNullable<bday>): [number, number]{
            const val_arr = val.split("/");
            return [Number(val_arr[1]), Number(val_arr[0])];
        }
        return is_lower_pair(decode(guess), decode(ans)) ? "higher" : "lower";
    }
    try{
        const body: {guess: string} = await c.req.json();
        const guess = body.guess;
        if(!guess.replace(/\s/g,'').match(/^[A-Za-z]+$/)) {
            return c.json({ result: 'invalid' })
        }
        const tmp = await db_operation.get_table_db_property<day_row["character"]>(
                    c.env.GAME_DATA_DB, db_tables.day_data, "character");
        const answer = tmp[0];
        
        const guess_row = await db_operation.get_character_row(c.env.GAME_DATA_DB, guess);
        const answer_row = await db_operation.get_character_row(c.env.GAME_DATA_DB, answer);
        
        function compare_col(col: keyof character_row): comparison{
            if(typeof guess_row[col] === "string" && typeof answer_row[col] === "string"){
                if(guess_row[col].toLowerCase() === answer_row[col].toLowerCase()) return "true";
            }
            else if(guess_row[col] === answer_row[col]) return "true";
            if(col === "Birthday") return compare_bday(guess_row[col], answer_row[col]);
            else if(col === "Highest Known Jump") return compare_jumps(guess_row[col], answer_row[col]);
            else if(config.compare_columns.includes(col)){
                if(guess_row[col] === null || answer_row[col] === null) return "unknown";
                return guess_row[col] < answer_row[col] ? "higher" : "lower";
            }
            return "false";
        }
        
        let result: comparison[] = [];
        for(const col of Object.keys(guess_row)){
            const res = compare_col(col as any);
            result.push(res);
        }
        const null_to_None_guess = Object.fromEntries(Object.entries(guess_row).map(
            ([key, value]) => [key, value === null ? "None" : value]
        ));  
        const {"First Arc": first_arc, ...rest} = null_to_None_guess;
        return c.json({
            result: 'valid',
            character_data: {...rest, "First Arc": config.arcs[first_arc].name},
            guess_comparison: result
        });
    }
    catch(e){
        console.error(e)
        if(e instanceof Error){
            return c.json({ result: "invalid", error: e.message })
        } 
        return c.json({result: "invalid", error: "unknown"});
    }
});

game.get("/correct", async(c) => {
    try{
        const guess_count = await db_operation.get_table_db_property<day_row["correct_guesses"]>(
            c.env.GAME_DATA_DB, db_tables.day_data, "correct_guesses");
        //get_db_date returns Date object, not string array.
        const date = await db_operation.get_table_db_property<day_row["date"]
        >(c.env.GAME_DATA_DB, db_tables.day_data, "date");
        await db_operation.add_count(c.env.GAME_DATA_DB);
        return c.json({
            guess_count: guess_count[0] + 1,
            guess_date: date[0]
        });
    }
    catch(e){
        console.error(e)
        if(e instanceof Error){
            return c.json({ result: "invalid", error: e.message })
        } 
        return c.json({result: "invalid", error: "unknown"});
    }
});
export default game;