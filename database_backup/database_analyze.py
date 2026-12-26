import pandas as pd
import matplotlib.pyplot as plt

# === Step 1: Load the dataframe ===
df = pd.read_csv(
    "C:/Users/Duy Khoa/OneDrive/Documents/Medalistdle/backend/backup/character_stats_final.csv",
    keep_default_na=False
)

# === Step 2: Define role limits ===
num_cols = df.shape[1]
limit_skater = range(0, num_cols + 2)
limit_coach = range(0, num_cols + 2)
limit_none = range(0, num_cols + 2)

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

# === Step 4: Count non-"None" cells per row ===
def count_non_none(row):
    """Return the number of columns in a row that are not the string 'None'."""
    return (row != "None").sum()

df["non_none_count"] = df.apply(count_non_none, axis=1)

# === Step 5: Separate data by skating role ===
skaters = df[df["Current skating role"] == "Skater"]
coaches = df[df["Current skating role"] == "Coach"]
nones = df[df["Current skating role"] == "None"]

# === Step 6: Define a helper to count rows with special rule ===
def count_rows_with_limit(subset_df, limits):
    counts = []
    for l in limits:
        count = 0
        for _, row in subset_df.iterrows():
            # Always count if Character is in the always-count list
            if row["Character"] in always_count_characters:
                count += 1
            # Otherwise, count only if non-"None" columns >= limit
            elif row["non_none_count"] >= l:
                count += 1
        counts.append(count)
    return counts

# === Step 7: Compute counts for each role ===
skater_counts = count_rows_with_limit(skaters, limit_skater)
coach_counts = count_rows_with_limit(coaches, limit_coach)
none_counts = count_rows_with_limit(nones, limit_none)

# === Step 8: Plot with annotated points ===
plt.figure(figsize=(10, 6))

def plot_with_labels(x, y, label, marker):
    plt.plot(x, y, marker=marker, label=label)
    for (xi, yi) in zip(x, y):
        plt.text(xi, yi, f"({xi},{yi})", fontsize=8, ha='right', va='bottom', rotation=45)

plot_with_labels(limit_skater, skater_counts, "Skater", 'o')
plot_with_labels(limit_coach, coach_counts, "Coach", 's')
plot_with_labels(limit_none, none_counts, "None", '^')

plt.xlabel("Limit (minimum number of non-'None' columns)")
plt.ylabel("Number of rows counted")
plt.title("Row counts by skating role and column completeness")
plt.legend()
plt.grid(True, linestyle='--', alpha=0.7)
plt.tight_layout()
plt.show()

print("✅ Plot generated successfully.")
