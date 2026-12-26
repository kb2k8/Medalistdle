import type { ReactNode, ReactElement } from "react";
import HowToPlay from "./components/HowToPlay";
function WinBox() {
    return (
        <article className="win-card">
            <h2 className="win-card__title">You Win!</h2>
            <div className="win-card__character">
                <img
                    src="/images/Inori_Yuitsuka.webp"
                    className="character-image win-card__image"
                    id="win-image"
                    alt=""
                />
                <p>
                    You guessed <br />
                    <span id="win-name" className="text-emphasis">
                        Inori Yuitsuka
                    </span>
                </p>
            </div>
            <p id="guess-date" className="text-emphasis">
                Medalistdle 16/11/2025:
            </p>
            <p>
                You are the{" "}
                <span id="win-order" className="text-emphasis">
                    1st
                </span>{" "}
                to have found today's character.
            </p>
            <p>
                Number of guesses:
                <span id="win-count" className="text-emphasis">
                    1
                </span>
            </p>
            <p id="guess-summary">
                Summary of your guesses:
                <br />
                🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩
                <br />
            </p>
            <p id="guess-characters">
                Characters you guessed (from last to first):
                <br />
                <span className="text-emphasis">Inori Yuitsuka</span>
                <br />
            </p>
        </article>
    );
}
export default function App() {
    return (
        <main className="page-shell">
            <section className="game-container" aria-labelledby="state-text">
                <header className="game-status">
                    <h1 id="state-text" className="game-status__title">
                        Guess Today's Medalist Character!
                    </h1>
                    <p id="side-note" className="game-status__note">
                        Notes:
                        <br />
                        -Resources may take a few seconds to load, I apologize
                        for the inconvenience.
                        <br />
                        -This game is fanmade and is not related to any official
                        Medalist organization.
                    </p>
                </header>
                <section
                    id="guess-input-container"
                    className="guess-panel"
                    aria-label="Make a character guess"
                >
                    <form id="guess" className="guess-form">
                        <label className="sr-only" htmlFor="guess-input">
                            Character name
                        </label>
                        <input
                            id="guess-input"
                            className="guess-form__input"
                            name="guess-input"
                            pattern="[A-Za-z ]+"
                            title="English letters only"
                            placeholder="Enter character name (English letters only)"
                            autoComplete="off"
                            required={true}
                        />
                        <button
                            type="submit"
                            className="button button--submit"
                            aria-label="Submit guess"
                        >
                            <img
                                src="/images/send-icon.png"
                                className="button__icon"
                                alt=""
                            />
                        </button>
                    </form>
                </section>
                <div
                    id="guess-candidate-container"
                    className="candidate-list"
                    role="listbox"
                    aria-label="Character suggestions"
                />
            </section>
            <section
                id="guess-output-container"
                className="guess-results"
                aria-live="polite"
                aria-label="Guess results"
            >
                <p className="loading-card">Loading...</p>
            </section>
            <WinBox />
            <HowToPlay />
        </main>
    );
}
