/* 
# Learnings from this project
1. textarea.value -> gives the content typed in the text area
2. textarea.value.length -> gives the length of the the content typed
3. div.textcontent -> gives the text written in the div
4. Date.now() -> gives the current time
5. input -> used as addEventListener("input", function/variable/action/event). This even fires after the value of the input element has changed.
    eg: textarea.addEventListener("input", function() {
        console.log("Current text", textarea.value);
    })
        -> Use case
         - When you want to react to text actually changing in the input box.
         - For example, updating a character counter, checking if the user typed the correct word, or showing live search result.

6. keydown -> used as addEventListener("keydown", function/variable/action/event). This event fires the moment a key is pressed down on the keyboard - before the character appears on the screen.
    eg: textarea.addEventListener("keydown", function(event) {
        console.log("Key Pressed: ", event.key);
    })
        -> Use case
         - When you want to detect which key is pressed.
         - For example, if you want to do something when the presses "Enter" or "Tab".

7. Logic to find the wpm
    -> First we get the currentTime as currentTime.Data.now()
        *How currentTime is different from startTime
            - startTime is set only once, the moment you start typing. So startTime is the timestamp(in milliseconds) when the first keystroke was entered.
            - currentTime is taken fresh every time wpm() runs (which happens whenever updateDisplay() is called - so basically after every input).
    -> Calculate timeElapsed in minutes as timeElapsed = ((currentTime - startTime)/1000)/60
    -> Select the <textarea> using querySelector to get the length of words typed in it.
    -> Calculate wpm as let wpm = ((textarea.value.length)/5)/timeElapsed
    -> Finally, return wpm as Math.round(wpm) because Math.round() returns the nearest integer.

8. Logic to find the accuracy
    -> If user hasn't typed anything return 100
    -> Then we run the loop over all the characters the user typed in a particular iteration. In the loop, we check, if the text typed by the user is same as the target text at that index[i]. We check it as userInput[i]=== targetText[i]. If yes, we increment the value of correctChar.
    -> Then we calculate accuracy using the formula;
        accuracy = (correctChar / userInput.length) * 100
        and then we return the value of accuracy we obtained.

9. textarea.focus() -> Used to set focus on an HTML element(in this case <textarea>), so that the user can start typing immediately without clicking on it.

10. Logic of updateDisplay() function
    -> This function work is to manage the contents that user will see on the screen
    -> It changes the color of the text based on if its right or wrong.
        - First we run the loop on all the text content in the div.
            - In this loop we check 3 things
                1. if(i < userInput.length) 
                    - The user has already typed the character. So we compare it with targetText[i] to see if it's correct or wrong.
                2. else if(i === currentIndex)
                    - This is the next character the user has to type. So we highlight it with blue.
                3. else
                    - These are future characters not typed yet.
    -> Display the wpm
    -> Display the accuracy
    -> Display the results after typing the whole text.
        - We use setTimeout here, because when showResults.classList.remove("hide") is executed, the browser needs time to actually render the results panel and make the "Next" button visible/interactive.

*/

// Global variables
let targetText = "";
let keydownListener = null;
let inputListener = null;
let startTime = null;
let isTypingStarted = false;


async function getRandomQuote() {
    try {
        const response = await fetch('https://api.api-ninjas.com/v1/quotes', {
            headers: {
                'X-Api-Key': 'PjPULrXo2tY91rcE9N1iBw==m85jBMhK3mik57UB'
            }
        });
        const data = await response.json();
        return data[0].quote;
    } catch (error) {
        console.error("Error Fetching Quote", error);
        return "Failed to load quote. Try again later.";
    }
}

async function loadQuote() {
    const typingPara = document.querySelector("p");
    const textarea = document.querySelector("textarea");

    // Remove existing event listeners if they exist
    if (keydownListener) {
        document.removeEventListener("keydown", keydownListener);
    }
    if (inputListener) {
        textarea.removeEventListener("input", inputListener);
    }

    const quoteText = await getRandomQuote();
    typingPara.textContent = quoteText;

    // Reset global variables
    targetText = quoteText;
    textarea.value = ""; // Clear textarea

    startTime = null;
    isTypingStarted = false;

    // MAIN FIX: Use input event instead of keydown for accurate syncing
    inputListener = function () {
        // Start timer on first input (if not already started)
        if (!isTypingStarted && textarea.value.length > 0) {
            startTime = Date.now();
            isTypingStarted = true;
        }

        if (textarea.value.length === 0 && isTypingStarted) {
            startTime = null;
            isTypingStarted = false;
        }
        updateDisplay();
    };

    // Add input event listener to textarea
    textarea.addEventListener("input", inputListener);

    // Optional: Keep keydown for special key handling (like preventing certain keys)
    keydownListener = function (event) {
        let key = event.key;

        // Handle special keys if needed
        if (key.length !== 1 && key !== "Backspace") {
            return;
        }

        // Let the input event handle the actual logic
        // This keydown is just for logging or special handling
        console.log("Key pressed:", key);
    };

    document.addEventListener("keydown", keydownListener);

    // Initialize display
    updateDisplay();
}

function wpm() {
    // If typing hasn't started, return 0;
    if (!startTime || !isTypingStarted) {
        return 0;
    }

    let currentTime = Date.now();
    let timeElapsed = currentTime - startTime;
    let timeElapsedSec = timeElapsed / 1000;
    let timeElapsedMin = timeElapsedSec / 60;

    const textarea = document.querySelector("textarea");
    let characterTyped = textarea.value.length;
    let words = characterTyped / 5;
    let wpm = words / timeElapsedMin;
    return Math.round(wpm);
}

function accuracy() {
    const textarea = document.querySelector("textarea");
    const userInput = textarea.value;

    if (userInput.length === 0) {
        return 100;
    }

    let correctChar = 0;
    for (let i = 0; i < userInput.length; i++) {
        if (i < targetText.length && userInput[i] === targetText[i]) {
            correctChar++;
        }
    }

    let accuracy = (correctChar / userInput.length) * 100;
    return Math.round(accuracy);
}

function setupButton() {
    const nextButton = document.querySelector(".next");
    if (nextButton) {
        nextButton.addEventListener('click', function () {
            console.log("Next button clicked");
            loadQuote();
        });
    }

    const restartButton = document.querySelector(".restart");
    if (restartButton) {
        restartButton.addEventListener('click', function () {
            const textarea = document.querySelector("textarea");
            textarea.value = "";  // Clearing the textarea

            startTime = null;
            isTypingStarted = false;
            updateDisplay();  // Update display to show clean state

            textarea.focus();  // Focus back to textarea for immediate typing
        });
    }
}

function updateStats() {
    let wordsPerMinute = document.querySelector("#wpm2");
    let currentWPM = wpm();
    wordsPerMinute.innerText = `${currentWPM}WPM`;

    let showAccuracy = document.querySelector("#accuracy2");
    let currentAccuracy = accuracy();
    showAccuracy.innerText = `${currentAccuracy}%`;

    let complement = document.querySelector("#complement");
    if (currentWPM >= 70 ) {
        complement.innerText = "🔥 Excellent! You're a typing master!";
    }
    else if(currentWPM >= 50) {
        complement.innerText = "👍 Great job! Above average typing speed!";
    }
    else {
        complement.innerText = "👌 Good work! Keep practicing to improve!";
    }

}

function updateDisplay() {
    const colorText = document.querySelector('p');
    const textarea = document.querySelector("textarea");
    const userInput = textarea.value;
    const currentIndex = userInput.length;
    textarea.focus();

    const showResults = document.querySelector(".results");
    showResults.classList.add("hide");

    let html = '';

    // Compare character by character
    for (let i = 0; i < targetText.length; i++) {
        if (i < userInput.length) {
            // Character has been typed - check if it matches target
            if (userInput[i] === targetText[i]) {
                // Correct character - green
                html += `<span style="color: green;">${targetText[i]}</span>`;
            } else {
                // Wrong character - red with background
                html += `<span style="color: red; background-color: rgba(255, 0, 0, 0.3);">${targetText[i]}</span>`;
            }
        } else if (i === currentIndex) {
            // Current character to type - highlight with cursor
            html += `<span style="background-color: rgba(0, 0, 255, 0.2);">${targetText[i]}</span>`;
        } else {
            // Characters not yet typed - normal
            html += targetText[i];
        }
    }

    colorText.innerHTML = html;

    let currentWPM = wpm();
    let currentWPMDisplay = document.querySelector(".statValue");
    currentWPMDisplay.innerHTML = `<span>${currentWPM}</span> <div>WPM</div>`;
    console.log("WPM: ", currentWPM);

    let currentAccuracy = accuracy();
    let currentAccuracyDisplay = document.querySelector(".accuracyValue");
    currentAccuracyDisplay.innerHTML = `<span>${currentAccuracy} %</span> <div>Accuracy</div>`;
    console.log("Accuracy: ", currentAccuracy + "%");
    console.log(targetText.length);

    if(userInput.length === targetText.length && userInput === targetText) {
        console.log("YOU TYPED THE WHOLE TEXT PERFECTLY");
        showResults.classList.remove("hide");
        updateStats();
        
        setTimeout(() => {
            let focusOnBtn = document.querySelector(".next");
            focusOnBtn.focus();
            console.log("Focus set on Next button");
        }, 100);
    } else if (userInput.length === targetText.length) {
        console.log("You typed the whole text (But with some erros");
        showResults.classList.remove("hide");
        updateStats();

        setTimeout(() => {
            let focusOnBtn = document.querySelector(".next");
            focusOnBtn.focus();
            console.log("Focus set on Next button");
        }, 100);
    }

}


// Initialize when DOM is loaded  // This helps to execute the js only after the full loading of html.
document.addEventListener('DOMContentLoaded', function () {
    console.log("DOM loaded, initializing...");
    loadQuote();
    setupButton();
    
});
