from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
from pydantic import BaseModel
import pandas as pd
import random
from datetime import datetime, timezone, timedelta
from decimal import Decimal
import sqlite3

app = FastAPI()
day_data_path = "./day_data.db"
character_db_path = "./character_stats.db"

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://192.168.1.13:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

answer_idx = 0

def _read_first_table_from_db(db_path, fill_empty_str=True):
    """
    Return (df, table_name) reading the first table found in the sqlite db.
    If fill_empty_str is True, NaNs are replaced with empty strings to mimic
    read_csv(..., keep_default_na=False).
    """
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;")
    tables = [r[0] for r in cur.fetchall()]
    if not tables:
        conn.close()
        # return empty DataFrame and None table name, caller should handle
        return pd.DataFrame(), None
    table = tables[0]
    df = pd.read_sql_query(f'SELECT * FROM "{table}"', conn)
    conn.close()
    if fill_empty_str:
        df = df.fillna('')
    return df, table

# Load character DB from sqlite (replaces pd.read_csv for character_stats.csv)
character_db, _ = _read_first_table_from_db(character_db_path, fill_empty_str=True)
character_db.rename(columns={"Age relative to Inori":"Age"}, inplace=True)
inori_age = 13
compare_columns = {
    "Highest known jump",
    "Highest known score",
    "First appearance",
    "Birthday",
    "Highest known jump combo",
    "Age"
}
def change_age(x):
    try:
        return int(x) + inori_age
    except (ValueError, TypeError):
        return x
character_db["Age"] = character_db["Age"].apply(change_age)
character_db_lower = character_db.map(lambda s: s.lower() if isinstance(s, str) else s)

@app.get("/start")
def start_session(request: Request):
    global answer_idx
    vietnam_tz = timezone(timedelta(hours=7))

    # Read day_data from sqlite (replaces pd.read_csv for day_data.csv)
    conn = sqlite3.connect(day_data_path)
    cur = conn.cursor()
    cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;")
    tables = [r[0] for r in cur.fetchall()]
    if not tables:
        conn.close()
        print("DB has no tables.")
        return
    day_table = tables[0]
    df = pd.read_sql_query(f'SELECT * FROM "{day_table}"', conn)
    conn.close()

    if df.empty:
        print("CSV is empty.")
        return
    first_time = pd.to_datetime(df.loc[0, 'time'], format='%d-%m-%Y %H:%M:%S')
    first_time = first_time.tz_localize(vietnam_tz)
    now_vietnam = datetime.now(vietnam_tz)
    answer_idx = df.loc[0,'data']
    if first_time.date() != now_vietnam.date():
        answer_idx = random.randint(0,len(character_db)-1)
        df.loc[0, 'data'] = answer_idx
        df.loc[0, 'time'] = now_vietnam.strftime('%d-%m-%Y %H:%M:%S')

        # write back to sqlite (replaces df.to_csv)
        conn = sqlite3.connect(day_data_path)
        df.to_sql(day_table, conn, if_exists='replace', index=False)
        conn.close()

    return {
        "columns": character_db.columns.tolist(),
        "characters_name": character_db["Character"].tolist()
    }

@app.get("/correct")
def correct_guess(request: Request):
    vietnam_tz = timezone(timedelta(hours=7))

    # Read day_data from sqlite
    conn = sqlite3.connect(day_data_path)
    cur = conn.cursor()
    cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;")
    tables = [r[0] for r in cur.fetchall()]
    if not tables:
        conn.close()
        print("DB has no tables.")
        return
    day_table = tables[0]
    df = pd.read_sql_query(f'SELECT * FROM "{day_table}"', conn)
    conn.close()

    if df.empty:
        print("CSV is empty.")
        return
    first_time = pd.to_datetime(df.loc[1, 'time'], format='%d-%m-%Y %H:%M:%S')
    first_time = first_time.tz_localize(vietnam_tz)
    now_vietnam = datetime.now(vietnam_tz)
    guess_count = df.loc[1,'data']
    if first_time.date() != now_vietnam.date():
        guess_count = 0
    guess_count += 1
    df.loc[1, 'data'] = guess_count
    df.loc[1, 'time'] = now_vietnam.strftime('%d-%m-%Y %H:%M:%S')

    # write back to sqlite
    conn = sqlite3.connect(day_data_path)
    df.to_sql(day_table, conn, if_exists='replace', index=False)
    conn.close()

    return {
        "guess_count": int(guess_count)
    }

class GuessRequest(BaseModel):
    guess: str

def map_value(col, value):
    if value == "none":
        return Decimal(0)
    if col == "Highest known jump":
        jump_list = [
            "single toe loop",
            "single salchow",
            "single loop",
            "single flip",
            "single lutz",
            "single axel",
            "double toe loop",
            "double salchow",
            "double loop",
            "double flip",
            "double lutz",
            "double axel",
            "triple toe loop",
            "triple salchow",
            "triple loop",
            "triple flip",
            "triple lutz",
            "triple axel",
            "quadruple toe loop",
            "quadruple salchow",
            "quadruple loop",
            "quadruple flip",
            "quadruple lutz",
            "quadruple axel"
        ]
        try:
            idx = jump_list.index(value)
            return Decimal(idx)
        except ValueError:
            print(f"Unknown value {value}")
    elif col == "Highest known score":
        return Decimal(value)
    elif col == "First appearance":
        i = len(value)
        while i > 0 and value[i - 1].isdigit():
            i -= 1
        if i == len(value):
            print("No integer value in appearance")
        suffix = value[i:]
        return Decimal(suffix)
    elif col == "Birthday":
        day, month = map(int, value.split("/"))
        encoded = Decimal(month) + (Decimal(day) / Decimal(100))
        return encoded
    elif col == "Highest known jump combo":
        jump_list = {
            "eu": 0.5,
            "1t": 0.4,
            "1s": 0.4,
            "1lo": 0.5,
            "1f": 0.5,
            "1lz": 0.6,
            "1a": 1.1,
            "2t": 1.3,
            "2s": 1.3,
            "2lo": 1.7,
            "2f": 1.8,
            "2lz": 2.1,
            "2a": 3.3,
            "3t": 4.2,
            "3s": 4.3,
            "3lo": 4.9,
            "3f": 5.5,
            "3lz": 5.9,
            "3a": 8.0,
            "4t": 9.5,
            "4s": 9.7,
            "4lo": 10.5,
            "4f": 11.0,
            "4lz": 11.5,
            "4a": 12.5
        }
        parts = value.split('+')
        total = Decimal("0")
        for part in parts:
            part = part.strip()
            if part in jump_list:
                total += Decimal(jump_list[part])
            else:
                raise KeyError(f"Unknown part: {part}")
        return total
    elif col == "Age":
        return Decimal(value)

@app.post("/guess")
async def check_guess(data: GuessRequest):
    guess = data.guess.strip()
    if not guess.replace(" ", "").isalpha():
        return {"result": "invalid"}
    guess = guess.lower()
    characters_lower = character_db_lower["Character"]
    if guess in characters_lower.values:
        matched_row = character_db.loc[characters_lower == guess].iloc[0]
        row_dict = {col: str(matched_row[col]) for col in character_db.columns}
        answer_row = character_db_lower.iloc[answer_idx]
        guess_row = character_db_lower.loc[characters_lower == guess].iloc[0]
        comparison = (answer_row == guess_row).replace({True: "true", False: "false"}).tolist()
        for col in character_db_lower.columns:
            if col in compare_columns:
                answer_value = answer_row[col]
                guess_value = guess_row[col]
                answer_score = map_value(col, str(answer_value))
                guess_score = map_value(col, str(guess_value))
                col_idx = character_db_lower.columns.get_loc(col)
                if answer_score < guess_score:
                    comparison[col_idx] = "lower"
                elif answer_score > guess_score:
                    comparison[col_idx] = "higher"
                else:
                    comparison[col_idx] = "true"
        return {
            "result": "valid",
            "character_data": row_dict,
            "guess_comparison": comparison
        }
    else:
        return {"result": "invalid"}
