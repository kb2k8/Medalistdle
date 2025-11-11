import os
import re
import pandas as pd

def process_df(df: pd.DataFrame) -> pd.DataFrame:
    """
    Apply your transformation to the DataFrame and return the modified DataFrame.
    Replace this stub with your actual logic.
    """
    # Prepare a list to store the new column values
    first_arc_values = []
    # Loop over each row
    for index, row in df.iterrows():
        text = row['First Appearance']
        
        # Check if it matches "Score x"
        match = re.match(r'Score (\d+)', text)
        if match:
            x = int(match.group(1))  # extract the number
        else:
            x = 0  # assign 0 if it doesn't match
        
        # Now you can handle your string creation logic
        new_value = "None"  # here you can customize how the string is made
        if 1<=x and x<=6:
            new_value="Preliminary Arc"
        elif 7<=x and x<=10:
            new_value="West Japan Arc"
        elif 11<=x and x<=15:
            new_value="Lux Training Camp Arc"
        elif 16<=x and x<=22:
            new_value="Chubu Block Arc"
        elif 23<=x and x<=28:
            new_value="All-Japans Training Arc"
        elif 29<=x and x<=36:
            new_value="Novice All-Japans Arc"
        elif 37<=x and x<=41:
            new_value="JGP Training Camp Arc"
        elif 42<=x and x<=44:
            new_value="JGP Thailand Arc"
        elif 45<=x and x<=47:
            new_value="Club Transfer Arc"
        elif 48<=x and x<=53:
            new_value="Junior All-Japans Arc"
        elif 54<=x:
            new_value="JGP Final Arc"
        # Append the new value to the list
        first_arc_values.append(new_value)

    # Assign the new column to the dataframe
    df['First Arc'] = first_arc_values
    return df

def main(folder_path: str):
    # Regex to capture the number part from filenames like "character_stats_123.csv"
    pattern = re.compile(r'^character_stats_(\d+)\.csv$', re.IGNORECASE)
    min_num = 1
    max_num = 100
    for fname in os.listdir(folder_path):
        match = pattern.match(fname)
        if not match:
            continue  # filename doesn’t match pattern
        
        num = int(match.group(1))
        if num < min_num or num > max_num:
            # skip files with number below threshold
            continue
        
        full_path = os.path.join(folder_path, fname)
        print(f"Processing file: {full_path} (num = {num})")

        # Load into DataFrame
        try:
            df = pd.read_csv(full_path,keep_default_na=False)
        except Exception as e:
            print(f"  ERROR reading {fname}: {e}")
            continue
        # Process
        df2 = process_df(df)

        # Optionally, you could overwrite the original, or write to new file
        output_path = os.path.join(folder_path, f"{fname}")
        try:
            df2.to_csv(output_path, index=False)
            print(f"  Saved processed file to {output_path}")
        except Exception as e:
            print(f"  ERROR writing {output_path}: {e}")

if __name__ == "__main__":
    # Customize these as needed:
    FOLDER = "C:/Users/Khoa/OneDrive/Documents/Medalistdle/database_backup"
    main(FOLDER)
    # df = pd.read_csv("character_stats_fb.csv",keep_default_na=False)
    # df = process_df(df)
    # df.to_csv("character_stats_fb.csv",index=False)
