import pandas as pd

# === Step 1: Load dataframe ===
df = pd.read_csv(
    "C:/Users/Khoa/OneDrive/Documents/Medalistdle/database_backup/character_stats_final.csv",
    keep_default_na=False
)

# === Step 2: Define hardcoded thresholds and always-count characters ===
limit_skater = 9
limit_coach = 7
limit_none = 5

always_count_characters = [
    "Iruka Okazaki", "Tsukasa Akeuraji", "Inori Yuitsuka", "Hikaru Kamisaki",
    "Rioh Sonidori", "Jun Yodaka", "Suzu Kamoto", "Ryoka Miketa",
    "Shinichiro Sonidori", "Yuna Yagi", "Ema Yamato", "Rinna Sarukawa",
    "Miku Ahiru", "Yudai Jakuzure", "Seiji Gori", "Kakeru Uobuchi",
    "Yoh Kago", "Mika Yuitsuka", "Mamoru Sekoma", "Dahlia Karasuba",
    "Riley Fox", "Suzaku Hiyodori", "Manaka Roba", "Shoya Kijita",
    "Hitomi Takamine", "Mario Nachi", "Miihi Kurosawa", "Nozomi Yuitsuka",
    "Kohei Kamogawa", "Yuki Uyama", "Waka Umitsuki", "Kanna Kitora",
    "Miho Kanayumi", "Koichi Kago", "Kohaku Shirone", "Ako Koara",
    "Ritsuki Koguma", "Kino Takaihara", "Sota Inukai", "Main Kobuta",
    "Juna Shiratori", "Kiyoka Kosuzume"
]

# === Step 3: Count non-"None" cells ===
def count_non_none(row):
    return (row != "None").sum()

df["non_none_count"] = df.apply(count_non_none, axis=1)

# === Step 4: Filtering logic (now used only for ordering, not dropping) ===
def should_count(row):
    if row["Character"] in always_count_characters:
        return True
    role = row["Current Skating Role"]
    if role == "Skater":
        return row["non_none_count"] >= limit_skater
    elif role == "Coach":
        return row["non_none_count"] >= limit_coach
    elif role == "None":
        return row["non_none_count"] >= limit_none
    return False

# Create a Boolean column instead of filtering rows out
df["should_count"] = df.apply(should_count, axis=1)

# === Step 5: Reorder so should_count=True rows come first ===
df = df.sort_values(by="should_count", ascending=False).reset_index(drop=True)

# Remove helper columns if desired
df = df.drop(columns=["non_none_count","should_count"])

# Save
df.to_csv("character_stats.csv", index=False)
print(f"✅ Reordered dataframe created with {len(df)} rows (no rows dropped).")
