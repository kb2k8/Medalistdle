const backendUrl = "https://medalist-backend.lephamduykhoa.workers.dev";
// const backendUrl = "http://127.0.0.1:8787";
let characters_name;
let characters_name_lower;
let guess_candidates;
let candidate_index = -1;
let has_guessed = false;
let guess_count = 0;
// Sleep function
let db_loaded = false;
let in_focus = false;
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
function update_candidates(guess) {
    if(has_guessed === true || db_loaded === false){
        return;
    }
    guess_candidates = characters_name.filter((_, i) =>
        characters_name_lower[i].includes(guess)
    );
    const candidate_menu = document.querySelector("#guess-candidate-container");
    candidate_menu.innerHTML = "";
    candidate_index = -1;
    if (guess === ""){
        return;
    }
    if(guess_candidates.length === 0) {
        const p = document.createElement("p");
        p.textContent = "No character found";
        p.style.fontSize = "1.5rem";
        candidate_menu.appendChild(p);
    }
    for (const candidate of guess_candidates) {
        const candidate_img = candidate.replaceAll(" ","_");
        const button = document.createElement("button");
        const img = document.createElement("img");
        img.src = `/static/images/${candidate_img}.webp`;
        img.className = "character-image";
        img.style.width = "4rem";
        button.appendChild(img);
        const span = document.createElement("span");
        span.textContent = candidate;
        button.appendChild(span);
        button.type = "button";
        button.className = "other-candidate";
        candidate_menu.appendChild(button);
    }
}
document.querySelector("#guess-input").addEventListener("input", function() {
    in_focus = true;
    update_candidates(this.value.toLowerCase());
});
document.querySelector("#guess-input").addEventListener("blur", function() {
    in_focus = false;
    document.querySelector("#guess-candidate-container").innerHTML = "";
    candidate_index = -1;
});
document.querySelector("#guess-input").addEventListener("focus", function() {
    in_focus = true;
    update_candidates(this.value.toLowerCase());
});
document.querySelector("#guess-input").addEventListener("keydown", function(event) {
    if (db_loaded === false || guess_candidates.length === 0 || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) {
        return;
    }
    event.preventDefault();
    const candidate_menu = document.querySelector("#guess-candidate-container");
    if (candidate_index !== -1) {
        candidate_menu.children[candidate_index].className = "other-candidate";
    }
    if(event.key === "ArrowUp") {
        if (candidate_index === -1) {
            candidate_index = guess_candidates.length - 1;
        }
        else {
            candidate_index = (candidate_index - 1 + guess_candidates.length) % guess_candidates.length;
        }
    }
    else if(event.key === "ArrowDown") {
        if(candidate_index === -1) {
            candidate_index = 0;
        }
        else{
            candidate_index = (candidate_index + 1) % guess_candidates.length;
        }
    }
    candidate_menu.children[candidate_index].className = "current-candidate";
});
const updateAlignment = () => {
    const outer = document.querySelector("#guess-output-container");
    const content = document.querySelector("#guess-columns");
    if (content.scrollWidth > outer.clientWidth) {
        outer.style.alignItems = "flex-start";
    } 
    else {
        outer.style.alignItems = "center";
    }
};
const MIN_FONT_SIZE_PX = 1;
const REDUCTION_STEP_PX = 1;
function isOverflowing(el) {
    return el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
}
document.addEventListener("DOMContentLoaded", async function() {
    let response;
    try {
        response = await fetch(`${backendUrl}/start`,{
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });
        response = await response.json();
    } catch (error) {
        console.error("Error loading the data:", error);
        return;
    }
    characters_name = response.characters_name;
    characters_name_lower = characters_name.map(s => s.toLowerCase());
    let container = document.createElement("div");
    container.style.display = "grid";
    container.style.gridTemplateRows = "1fr";
    container.style.gridAutoFlow = "column"; 
    container.style.gap = "0.5rem";
    container.style.alignItems = "stretch";
    container.style.justifyItems = "center";
    container.id = "guess-columns";
    response.columns.unshift("Image");
    for (const value of response.columns) {
        const p = document.createElement("p");
        p.className = "guess-box";
        p.textContent = value;
        p.style.backgroundColor = "rgb(187,247,238)";
        p.style.border = "4px solid rgb(87,163,201)";
        container.appendChild(p);
    }
    const box = document.querySelector("#guess-output-container");
    box.innerHTML = "";
    box.appendChild(container);
    Array.from(container.querySelectorAll("p")).forEach(p => {
        let style = window.getComputedStyle(p);
        let fontSizePx = parseFloat(style.fontSize);
        while (fontSizePx > MIN_FONT_SIZE_PX && isOverflowing(p)) {
            fontSizePx -= REDUCTION_STEP_PX;
            p.style.fontSize = `${fontSizePx}px`
        }
    });
    const ro = new ResizeObserver(updateAlignment);
    ro.observe(document.querySelector("#guess-columns"));
    window.addEventListener('resize', updateAlignment);
    updateAlignment();
    db_loaded = true;
    if(in_focus === true){
        update_candidates(document.querySelector("#guess-input").value.toLowerCase());
    }
});
function toOrdinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
async function correct_guess(guess, guess_img) {
    has_guessed = true;
    let win_container = document.querySelector("#win-template").content.cloneNode(true);
    let response;
    try {
        response = await fetch(`${backendUrl}/correct`,{
            method: "GET"
        });
        response = await response.json();
    } catch (error) {
        console.error("Error loading the data:", error);
        return;
    }
    win_container.querySelector("#win-image").src=`/static/images/${guess_img}.webp`;
    win_container.querySelector("#win-name").textContent = guess;
    win_container.querySelector("#win-order").textContent = toOrdinal(response.guess_count);
    win_container.querySelector("#win-count").textContent = `${guess_count}`;
    const target=document.querySelector("#guess-output-container");
    target.parentNode.insertBefore(win_container,target.nextSibling);
    let newElement = document.querySelector("#guess-input-container");
    newElement.remove();
    win_container = document.querySelector(".win-box");
    setTimeout(() => {
    win_container.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
    }, 1000);
}
async function process_guess(guess) {
    if(has_guessed === true){
        return;
    }
    document.querySelector("#guess-input").value = "";
    update_candidates("");
    let response;
    try {
        response = await fetch(`${backendUrl}/guess`,{
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ guess })
        });
        response = await response.json();
    } catch (error) {
        console.error("Error processing the guess:", error);
        return;
    }
    guess_count++;
    const remove_index = characters_name_lower.indexOf(guess.toLowerCase());
    if (remove_index !== -1) {
        characters_name_lower.splice(remove_index, 1);
        characters_name.splice(remove_index,1);
    }

    container = document.createElement("div");
    container.style.display = "grid";
    container.style.gridTemplateRows = "1fr";
    container.style.gridAutoFlow = "column"; 
    container.style.gap = "0.5rem";
    guess_img = guess.replaceAll(" ","_")
    const img = document.createElement("img");
    img.src = `/static/images/${guess_img}.webp`;
    img.className = "character-image";
    img.style.border = "4px solid rgb(87,163,201)";
    img.style.borderRadius = "6px";
    img.style.boxSizing = "border-box";
    const temp = document.querySelector(".guess-box");
    img.style.width = `${temp.offsetWidth}px`;
    container.appendChild(img);
    let index = 0;
    for (const [key, value] of Object.entries(response.character_data)) {
        const p = document.createElement("p");
        p.textContent = value;
        p.className = "guess-box";
        p.style.height = "4rem";
        if (response.guess_comparison[index] === "true") {
            p.style.backgroundColor="#3da75e";
            p.style.border = "4px solid #24d475";
        }
        else{
            p.style.backgroundColor="#d53633";
            p.style.border = "4px solid #ff3737";
            if(response.guess_comparison[index] === "lower"){
                p.textContent += " ⬇️";
            }
            else if(response.guess_comparison[index] === "higher"){
                p.textContent += " ⬆️";
            }
        }
        container.appendChild(p);
        index++;
    }
    const parent = document.querySelector("#guess-output-container");
    const secondChild = parent.children[1];
    if (secondChild) {
        parent.insertBefore(container, secondChild);
    } 
    else {
        parent.appendChild(container);
    }
    Array.from(container.querySelectorAll("p")).forEach(p => {
        let style = window.getComputedStyle(p);
        let fontSizePx = parseFloat(style.fontSize);
        while (fontSizePx > MIN_FONT_SIZE_PX && isOverflowing(p)) {
            fontSizePx -= REDUCTION_STEP_PX;
            p.style.fontSize = `${fontSizePx}px`
        }
    });
    if (response.guess_comparison.every(value => value === "true")) {
        await correct_guess(guess, guess_img);
    }
}
document.querySelector("#guess-candidate-container").addEventListener("mousedown", function(event) {
    event.preventDefault();
});
document.querySelector("#guess-candidate-container").addEventListener("click", async function (event) {
    const button = event.target.closest("button");
    if (!button || !this.contains(button)) return;
    await process_guess(button.textContent);
});
document.querySelector(".submit-button").addEventListener("mousedown", function(event) {
    event.preventDefault();
});
document.querySelector("#guess").addEventListener("submit", async function(event) {
    event.preventDefault();
    if (db_loaded === false || guess_candidates.length === 0) {
        return;
    }
    if (candidate_index === -1) {
        candidate_index = 0;
    }
    await process_guess(guess_candidates[candidate_index]);
});
function updateDisplay() {
    const el = document.querySelector("#guess-candidate-container");
    const attach = document.querySelector("#guess");
    if(el.innerHTML === ""){
        el.style.backgroundColor = "transparent";
        el.style.border = "0";
        attach.style.borderRadius = "6px";
    }
    else{
        el.style.backgroundColor = "rgb(87,163,201)";
        el.style.borderRadius = "0 0 6px 6px";
        el.style.borderBottom = "4px solid rgb(87,163,201)";
        el.style.borderLeft = "4px solid rgb(87,163,201)";
        el.style.borderRight = "4px solid rgb(87,163,201)";
        attach.style.borderRadius = "6px 6px 0 0";
    }
}
const observer = new MutationObserver(updateDisplay);
observer.observe(document.querySelector("#guess-candidate-container"), { childList: true, subtree: true, characterData: true });
function getVietnamNow() {
  const now = new Date();

  // Vietnam is always UTC+7 (in minutes)
  const VIETNAM_OFFSET_MINUTES = 7 * 60;

  // local timezone offset in minutes (note: getTimezoneOffset() is negative for UTC+)
  const localOffsetMinutes = now.getTimezoneOffset(); // e.g. in Vietnam -> -420

  // difference between Vietnam and local (minutes)
  const diffMinutes = VIETNAM_OFFSET_MINUTES + localOffsetMinutes;
  const diffMs = diffMinutes * 60 * 1000;

  // "Vietnam time now" according to the system clock
  return new Date(now.getTime() + diffMs);
}

function scheduleMidnightRefreshVietnam() {
  const vietnamNow = getVietnamNow();

  // Next midnight in Vietnam local date
  const nextMidnightVietnam = new Date(
    vietnamNow.getFullYear(),
    vietnamNow.getMonth(),
    vietnamNow.getDate() + 1,
    0, 0, 0, 0
  );

  // milliseconds until midnight (Vietnam time)
  const msUntilMidnight = nextMidnightVietnam.getTime() - vietnamNow.getTime();

  console.log('vietnamNow ms:', vietnamNow.getTime());
  console.log(`Will refresh in ${(msUntilMidnight / 1000 / 60).toFixed(2)} minutes`);

  setTimeout(() => {
    console.log("🎯 Midnight in Vietnam! Refreshing page...");
    location.reload();
  }, msUntilMidnight + 1000); // +1s buffer
}

scheduleMidnightRefreshVietnam();




