
let numbers = [];
let sorted = [];

let names = ["Bubble Sort", "Selection Sort"];
let comparisons = [0, 0];
let writes = [0, 0];
let times = [0, 0];
let progress = [0, 0];
let carProgress = [0, 0];
let finished = [false, false];

let running = false;
let speed = 200;
let startTime = 0;

let track = document.getElementById("raceTrack");
let trackLength = track.getTotalLength();


function get(id) {
    return document.getElementById(id);
}


function compareNumbers(a, b) {
    return a - b;
}


function generateTiles() {

    let size = Number(get("size").value);

    if (size < 5 || size > 20 || !Number.isInteger(size)) {
        alert("Enter a number between 5 and 20.");
        return;
    }

    numbers = [];

    for (let i = 0; i < size; i++) {
        numbers.push(Math.floor(Math.random() * 90) + 10);
    }

    sorted = numbers.slice();
    sorted.sort(compareNumbers);

    resetRace();
}


function resetRace() {

    comparisons = [0, 0];
    writes = [0, 0];
    times = [0, 0];
    progress = [0, 0];
    carProgress = [0, 0];
    finished = [false, false];

    names[0] = get("algorithm1").value;
    names[1] = get("algorithm2").value;

    get("name1").textContent = names[0];
    get("name2").textContent = names[1];

    get("winner").textContent = "Ready for Race";
    get("raceClock").textContent = "0.0s";

    get("raceStatus").textContent = "Waiting for Race";
    get("raceStatus").style.backgroundColor = "#dddddd";
    get("raceStatus").style.color = "black";

    get("team1").classList.remove("winning-team");
    get("team2").classList.remove("winning-team");

    for (let i = 1; i <= 5; i++) {
        get("light" + i).className = "light";
    }

    for (let player = 1; player <= 2; player++) {
        drawTiles(numbers, player);
        moveCar(player, 0);
        updateStats(player);
    }

    updateLeaderboard();
}


function drawTiles(array, player, first = -1, second = -1) {

    let area = get("tiles" + player);
    area.innerHTML = "";

    let correct = 0;

    for (let i = 0; i < array.length; i++) {

        let tile = document.createElement("div");

        tile.className = "tile";
        tile.textContent = array[i];

        if (player === 1) {
            tile.style.backgroundColor = "#3189ff";
            tile.style.color = "black";
        }
        else {
            tile.style.backgroundColor = "#e10600";
            tile.style.color = "white";
        }

        if (i === first || i === second) {
            tile.style.backgroundColor = "yellow";
            tile.style.color = "black";
        }

        if (array[i] === sorted[i]) {
            tile.style.backgroundColor = "green";
            tile.style.color = "white";
            correct++;
        }

        area.appendChild(tile);
    }

    let percent = Math.round(correct / array.length * 100);

    progress[player - 1] = percent;

    get("progressText" + player).textContent = percent + "%";
    get("progress" + player).style.width = percent + "%";
}


function moveCar(player, percent) {

    let distance = trackLength * percent / 100;
    let point = track.getPointAtLength(distance);

    let offset = -8;

    if (player === 2) {
        offset = 8;
    }

    get("car" + player).setAttribute(
        "transform",
        "translate(" + point.x + " " + (point.y + offset) + ")"
    );
}


function updateStats(player) {

    let index = player - 1;

    get("comparisons" + player).textContent = comparisons[index];
    get("writes" + player).textContent = writes[index];
    get("time" + player).textContent =
        (times[index] / 1000).toFixed(1) + "s";
}


function updateLeaderboard() {

    let first = 0;
    let second = 1;

    if (finished[0] && finished[1]) {

        if (times[1] < times[0]) {
            first = 1;
            second = 0;
        }
    }
    else if (finished[1]) {
        first = 1;
        second = 0;
    }
    else if (!finished[0] && progress[1] > progress[0]) {
        first = 1;
        second = 0;
    }

    get("leader1").textContent = names[first];
    get("leader2").textContent = names[second];

    get("percent1").textContent = progress[first] + "%";
    get("percent2").textContent = progress[second] + "%";

    get("leaderTime1").textContent =
        (times[first] / 1000).toFixed(1) + "s";

    get("leaderTime2").textContent =
        (times[second] / 1000).toFixed(1) + "s";

    if (first === 0) {
        get("leader1").style.color = "#1670cc";
        get("leader2").style.color = "#b51919";
    }
    else {
        get("leader1").style.color = "#b51919";
        get("leader2").style.color = "#1670cc";
    }
}


function wait(ms) {

    return new Promise(function(resolve) {
        setTimeout(resolve, ms);
    });
}


async function startingLights() {

    get("raceStatus").textContent = "Starting Race";

    for (let i = 1; i <= 5; i++) {
        get("light" + i).className = "light off";
    }

    for (let i = 1; i <= 5; i++) {
        get("light" + i).className = "light on";
        await wait(500);
    }

    await wait(500);

    for (let i = 1; i <= 5; i++) {
        get("light" + i).className = "light off";
    }

    get("raceStatus").textContent = "GREEN FLAG - Race Started";
    get("raceStatus").style.backgroundColor = "green";
    get("raceStatus").style.color = "white";
}


async function updateRace(array, player, first, second) {

    drawTiles(array, player, first, second);

    let index = player - 1;

    carProgress[index] = Math.max(
        carProgress[index], progress[index]
    );

    moveCar(player, Math.min(carProgress[index], 95));

    times[index] = Date.now() - startTime;

    updateStats(player);
    updateLeaderboard();

    await wait(speed);
}


function swap(array, i, j, player) {

    let temp = array[i];
    array[i] = array[j];
    array[j] = temp;

    writes[player - 1] += 2;
}


async function bubbleSort(array, player) {

    for (let i = 0; i < array.length - 1; i++) {

        for (let j = 0; j < array.length - i - 1; j++) {

            comparisons[player - 1]++;

            await updateRace(array, player, j, j + 1);

            if (array[j] > array[j + 1]) {

                swap(array, j, j + 1, player);

                await updateRace(array, player, j, j + 1);
            }
        }
    }
}


async function selectionSort(array, player) {

    for (let i = 0; i < array.length - 1; i++) {

        let smallest = i;

        for (let j = i + 1; j < array.length; j++) {

            comparisons[player - 1]++;

            await updateRace(array, player, smallest, j);

            if (array[j] < array[smallest]) {
                smallest = j;
            }
        }

        if (smallest !== i) {

            swap(array, i, smallest, player);

            await updateRace(array, player, i, smallest);
        }
    }
}


async function insertionSort(array, player) {

    for (let i = 1; i < array.length; i++) {

        let j = i;

        while (j > 0) {

            comparisons[player - 1]++;

            await updateRace(array, player, j - 1, j);

            if (array[j - 1] > array[j]) {

                swap(array, j - 1, j, player);

                await updateRace(array, player, j - 1, j);

                j--;
            }
            else {
                break;
            }
        }
    }
}


async function runAlgorithm(array, player) {

    let name = names[player - 1];

    if (name === "Bubble Sort") {
        await bubbleSort(array, player);
    }
    else if (name === "Selection Sort") {
        await selectionSort(array, player);
    }
    else {
        await insertionSort(array, player);
    }

    times[player - 1] = Date.now() - startTime;
    finished[player - 1] = true;

    drawTiles(array, player);
    moveCar(player, 100);

    updateStats(player);
    updateLeaderboard();
}


function disableControls(disabled) {

    get("start").disabled = disabled;
    get("generate").disabled = disabled;
    get("algorithm1").disabled = disabled;
    get("algorithm2").disabled = disabled;
    get("size").disabled = disabled;
    get("speed").disabled = disabled;
}


function updateClock() {

    let elapsed = Date.now() - startTime;

    get("raceClock").textContent =
        (elapsed / 1000).toFixed(1) + "s";

    for (let i = 0; i < 2; i++) {

        if (!finished[i]) {
            times[i] = elapsed;
        }

        updateStats(i + 1);
    }

    updateLeaderboard();
}


function showWinner() {

    get("raceStatus").textContent =
        "🏁 CHECKERED FLAG - Race Finished 🏁";

    get("raceStatus").style.backgroundColor = "#dddddd";
    get("raceStatus").style.color = "black";

    if (times[0] < times[1]) {

        get("winner").textContent = names[0] + " (Blue) Wins!";
        get("team1").classList.add("winning-team");
    }
    else if (times[1] < times[0]) {

        get("winner").textContent = names[1] + " (Red) Wins!";
        get("team2").classList.add("winning-team");
    }
    else {
        get("winner").textContent = "It's a Tie!";
    }
}


async function startRace() {

    if (running || numbers.length === 0) {
        return;
    }

    running = true;

    disableControls(true);
    resetRace();

    speed = Number(get("speed").value);

    let array1 = numbers.slice();
    let array2 = numbers.slice();

    await startingLights();

    startTime = Date.now();

    get("winner").textContent = "Race in Progress";

    let timer = setInterval(updateClock, 100);

    await Promise.all([
        runAlgorithm(array1, 1),
        runAlgorithm(array2, 2)
    ]);

    clearInterval(timer);

    get("raceClock").textContent =
        (Math.max(times[0], times[1]) / 1000).toFixed(1) + "s";

    showWinner();

    running = false;

    disableControls(false);
}


generateTiles();
