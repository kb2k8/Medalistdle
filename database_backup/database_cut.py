import pandas as pd

# === Step 1: Load dataframe ===
df = pd.read_csv(
    "C:/Users/Duy Khoa/OneDrive/Documents/Medalistdle/backend/backup/character_stats_final.csv",
    keep_default_na=False
)

# === Step 2: Define hardcoded thresholds and always-count characters ===
limit_skater = 8
limit_coach = 6
limit_none = 4
# === Step 3: Define characters that are always counted ===
always_count_characters = [
    "Iruka Okazaki",
    "Tsukasa Akeuraji",
    "Inori Yuitsuka",
    "Hikaru Kamisaki",
    "Rioh Sonidori",
    "Jun Yodaka",
    "Suzu Kamoto",
    "Ryoka Miketa",
    "Shinichiro Sonidori",
    "Yuna Yagi",
    "Ema Yamato",
    "Rinna Sarukawa",
    "Miku Ahiru",
    "Yudai Jakuzure",
    "Seiji Gori",
    "Kakeru Uobuchi",
    "Yoh Kago",
    "Mika Yuitsuka",
    "Mamoru Sekoma",
    "Dahlia Karasuba",
    "Riley Fox",
    "Suzaku Hiyodori",
    "Manaka Roba",
    "Shoya Kijita",
    "Hitomi Takamine",
    "Mario Nachi",
    "Miihi Kurosawa",
    "Nozomi Yuitsuka",
    "Kohei Kamogawa",
    "Yuki Uyama",
    "Waka Umitsuki",
    "Kanna Kitora",
    "Miho Kanayumi",
    "Koichi Kago",
    "Kohaku Shirone",
    "Ako Koara",
    "Ritsuki Koguma",
    "Kino Takaihara",
    "Sota Inukai",
    "Main Kobuta",
    "Juna Shiratori",
    "Kiyoka Kosuzume"
]  # ← Customize this list

# === Step 3: Count non-"None" cells ===
def count_non_none(row):
    """Return the number of columns in a row that are not the string 'None'."""
    return (row != "None").sum()

df["non_none_count"] = df.apply(count_non_none, axis=1)

# === Step 4: Filtering logic ===
def should_count(row):
    """Return True if the row meets counting rules."""
    # Always count special characters
    if row["Character"] in always_count_characters:
        return True
    # Otherwise depend on Current skating role and limits
    role = row["Current skating role"]
    if role == "Skater":
        return row["non_none_count"] >= limit_skater
    elif role == "Coach":
        return row["non_none_count"] >= limit_coach
    elif role == "None":
        return row["non_none_count"] >= limit_none
    else:
        # if the role is missing or unknown, default to False
        return False

# Apply the filtering function
filtered_df = df[df.apply(should_count, axis=1)].copy()

# === Step 5: Save or inspect ===
filtered_df = filtered_df.drop(columns=["non_none_count"], errors="ignore")
filtered_df.to_csv("character_stats.csv", index=False)
print(f"✅ Filtered dataframe created with {len(filtered_df)} rows.")
