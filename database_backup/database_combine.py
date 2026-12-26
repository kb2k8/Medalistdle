import pandas as pd

# === Step 1: Load both CSV files into DataFrames ===
# Replace these filenames with your actual CSV file paths
df1 = pd.read_csv("C:/Users/Khoa/OneDrive/Documents/Medalistdle/database_backup/character_stats_54.csv",keep_default_na=False)
df2 = pd.read_csv("C:/Users/Khoa/OneDrive/Documents/Medalistdle/database_backup/character_stats_fb.csv",keep_default_na=False)

# === Step 2: Combine them according to your rules ===
# Rule:
# - If df1 cell is not "None", take df1’s value.
# - If df1 cell is "None", take df2’s value.
# Use DataFrame.where for this logic.
combined_df = df1.where(df1 != "None", df2)

# === Step 3: Save the combined DataFrame to a new CSV file ===
combined_df.to_csv("character_stats_final.csv", index=False)

print("✅ Combined dataframe saved")
