import { ReactNode } from "react";
const propertiesInfo = [
    {
        name: "Character",
        description: `The character's name.
Possible values: Inori Yuitsuka, Hikaru Kamisaki, ...`,
    },
    {
        name: "Gender",
        description: `The character's gender.
Possible values: Male, Female.`,
    },
    {
        name: "Current Skating Role",
        description: `The character's current skating role.
If the character is not currently a skater nor a coach, it will display None.
Possible values: Skater, Coach.`,
    },
    {
        name: "Current Club",
        description: `The character's current club.
If the character is currently not in a club or their current club is unknown, it will display None.
Possible values: Lux Higashiyama FSC, Starfox FSC, ...`,
    },
    {
        name: "Highest Known Jump",
        description: `The character's highest-scoring jump ever landed in base value.
Combination jumps are not counted for this property.
As long as the character has landed a named jump before, it will be counted.
If the character hasn't performed a named jump, it will display None.
Possible values: Quadruple Salchow, Quadruple Lutz, ...`,
    },
    {
        name: "Highest Known Jump Combo",
        description: `The character's highest-scoring combination jump ever landed in base value.
As long as the character has landed a named combination jump before, it will be counted.
If the character hasn't performed a named combination jump, it will display None.
Possible values: 4S+2T, 4T+3T+2T, ...`,
    },
    {
        name: "Highest Known Score",
        description: `The character's highest score in a figure skating performance.
If the character doesn't have a known score, it will display None.
Combined scores (Short Program + Free Skate) are not counted for this property.
Possible values: 109.88, 156.54, ...`,
    },
    {
        name: "Birthday",
        description: `The character's birthday.
If a character doesn't have a known birthday, it will display None.
The birthday will be displayed in Day/Month format.
Possible values: 16/4, 31/1, ...`,
    },
    {
        name: "Age",
        description: `The character's current (approximate) age.
Note that the ages displayed are not fully accurate and could be a little off.
If a character's age isn't known, it will display None.
Possible values: 11, 26, ...`,
    },
    {
        name: "First Appearance",
        description: `The character's first appearance in Scores.
For the sake of clarity, only appearances in Scores will be counted for this property (Short Programs, Volume Extras, ... are not counted).
Possible values: Score 1, Score 2, ...`,
    },
    {
        name: "First Arc",
        description: `The character's first appearance in Arcs.
    For the sake of clarity, only appearances in Scores will be counted for this property (Short Programs, Volume Extras, ... are not counted).
    Below is the list of Medalist Arcs:

    + Scores 1-6: Preliminary Arc
    + Scores 7-10: West Japan Arc
    + Scores 11-15: Lux Training Camp Arc
    + Scores 16-22: Chubu Block Arc
    + Scores 23-28: All-Japans Training Arc
    + Scores 29-36: Novice All-Japans Arc
    + Scores 37-41: JGP Training Camp Arc
    + Scores 42-44: JGP Thailand Arc
    + Scores 45-47: Club Transfer Arc
    + Scores 48-53: Junior All-Japans Arc
    + Scores 54+: JGP Final Arc

    Note that the Arcs are not official and are entirely based on my personal opinion.`,
    },
] as const;
const headersInfo = [
    {
        name: "General information",
        content: (
            <p>
                Find a hidden character from a manga named "Medalist" through
                guesses! <br />
                The character will change every 24 hours. In particular, it will
                change every midnight according to Vietnam time (UTC+7). <br />
                All information in the website except for birthdays and ages are
                only taken from Scores 1-54 and Volumes 1-12 of the manga
                "Medalist". <br />
                For birthdays and ages, the Medalist Official Fanbook is also
                used as a source of info.
            </p>
        ),
    },
    {
        name: "Making a guess",
        content: (
            <p>
                In order to make a guess, simply type in the name of a character
                and their properties will be revealed. <br />
                For each property, the tiles will display information to show
                how close your guess was to the hidden character. <br />
                If the color of a tile is
                <span className="text-color--correct">Green</span>, the property
                matches that of the hidden character. <br />
                If the color of a tile is
                <span className="text-color--incorrect">Red</span>, the property
                doesn't match that of the hidden character. <br />
                For certain properties, icons ⬇️⬆️❌ will also appear to help
                indicate more information.
                <br />
                + Arrows ⬇️⬆️ are used to indicate whether the property is above
                or below that of the hidden character.
                <br />+ Icon ❌ is used to indicate that either the hidden
                character or the guessed character will display None in the
                property.
            </p>
        ),
    },
    {
        name: "Properties",
        content: (
            <>
                <p>Below are the details of each property:</p>
                {propertiesInfo.map(({ name, description }): ReactNode => {
                    return (
                        <>
                            <h4 className="info-card__property">{name}</h4>
                            <p>{description}</p>
                        </>
                    );
                })}
            </>
        ),
    },
] as const;
export default function HowToPlay() {
    return (
        <section className="info-card" aria-labelledby="info-title">
            <header className="info-card__title">
                <h2 id="info-title">How to play</h2>
            </header>
            <div className="info-card__content">
                {headersInfo.map(({ name, content }): ReactNode => {
                    return (
                        <>
                            <h3 className="info-card__heading">{name}</h3>
                            {content}
                        </>
                    );
                })}
            </div>
        </section>
    );
}
