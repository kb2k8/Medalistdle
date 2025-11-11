import pandas as pd
import sqlite3
import os

# Read your CSV, keeping None as None (not NaN)
df = pd.read_csv("character_stats.csv", keep_default_na=False, na_values=[""])

# Replace empty strings with None explicitly (so SQLite stores them as NULL)
df = df.where(df.notna(), None)

# Connect to SQLite database (creates it if it doesn’t exist)
conn = sqlite3.connect("character_stats.db")

# Write the CSV data into a specific table
df.to_sql("character_stats", conn, if_exists="replace", index=False)

# Verify the contents
print("✅ Data loaded successfully! Here are the first few rows:")

# Read back a few rows from the database to confirm
preview_df = pd.read_sql("SELECT * FROM character_stats LIMIT 100;", conn)
print(preview_df)

# Print where the database file is stored
db_path = os.path.abspath("character_stats.db")
print(f"\n📂 Database stored at: {db_path}")

# Close the connection
conn.close()
