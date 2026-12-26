export const config = {
    inori_age: 13,
    compare_columns: [
        "Highest Known Jump", "Highest Known Score", "First Arc", "Birthday", "Age"
    ] as string[],
    timezone_buffer: 8, //UTC+8
    arcs: [
        {start: 1, name: "Preliminary"},
        {start: 7, name: "West Japan"},
        {start: 11, name: "Lux Training Camp"},
        {start: 16, name: "Chubu Block"},
        {start: 23, name: "All-Japans Training"},
        {start: 29, name: "Novice All-Japans"},
        {start: 37, name: "JGP Training Camp"},
        {start: 42, name: "JGP Thailand"},
        {start: 45, name: "Club Transfer"},
        {start: 48, name: "Junior All-Japans"},
        {start: 54, name: "JGP Final"}
    ],
    jump_types: [
        "Toe Loop", "Salchow", "Loop", "Flip", "Lutz", "Axel"
    ],
    rotations: [
        "Single", "Double", "Triple", "Quadruple"
    ]
} as const;
rotations: [
    "Single", "Double", "Triple", "Quadruple"
]
export const db_tables = {
    character_stats: "character_stats",
    day_data: "day_data"
} as const;

export interface day_row{
    date: string,
    character: string,
    correct_guesses: number
}
export interface character_db_row{
    Character: string,
    Gender: string,
    "Current Skating Role": "Coach" | "Skater" | null,
    "Current Club": string | null,
    "Highest Known Jump": `${typeof config.rotations[number]} ${typeof config.jump_types[number]}` | null,
    "Highest Known Score": number | null,
    "Highest Known Jump Combo": string | null,
    Birthday: `${number}/${number}` | null,
    "Age Relative To Inori": number | null,
    "First Appearance": number
}

export interface character_row extends Omit<character_db_row,
    "Highest Known Jump Combo" | "Age Relative To Inori" | "First Appearance"
>{
    "Age": number | null, 
    "First Arc": number
};