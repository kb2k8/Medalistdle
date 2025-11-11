import os
import re
import pandas as pd

def process_df(df: pd.DataFrame) -> pd.DataFrame:
    """
    Apply your transformation to the DataFrame and return the modified DataFrame.
    Replace this stub with your actual logic.
    """
    df.loc[df["Character"] == "Hikaru Kamisaki","Highest known jump"] = "Quadruple Salchow"
    return df

def main(folder_path: str):
    # Regex to capture the number part from filenames like "character_stats_123.csv"
    pattern = re.compile(r'^character_stats_(\d+)\.csv$', re.IGNORECASE)
    min_num = 47
    max_num = 50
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
    FOLDER = "C:/Users/Duy Khoa/OneDrive/Documents/Medalistdle/backend/backup"

    main(FOLDER)
