const quantityInput = document.getElementById('quantity');
const sipAmountInput = document.getElementById('waterAmount');
const progressBar = document.getElementById('progressBar');
const timerDisplay = document.querySelector('.timer-display');
const timerValue = document.querySelector('.timer-value');
const timerLabel = document.querySelector('.timer-container');
const statsTitles = document.querySelectorAll('.stats-title');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const resetBtn = document.getElementById('resetBtn');
const decrementBtn = document.getElementById('decrementBtn');
const incrementBtn = document.getElementById('incrementBtn');
const alarmModal = document.getElementById('alarmModal');
const alarmOkBtn = document.getElementById('alarmOkBtn');
const signOutBtn = document.getElementById('signOutBtn');
const currentUserDisplay = document.getElementById('currentUserDisplay');

let timerId = null;
let sipIntervalSeconds = 0;
let remainingSeconds = 0;
let userRemainderSeconds = null; // stores user-set remainder between sips
let totalSips = 0;
let sipsDone = 0;

function formatTime(seconds) {
    const hours = String(Math.floor(seconds / 3600)).padStart(2, '0');
    const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    return `${hours}:${minutes}:${secs}`;
}

function getGoalSettings() {
    const goalLiters = parseFloat(quantityInput.value) || 0;
    const sipMl = parseInt(sipAmountInput.value, 10) || 250;
    const goalMl = Math.max(0, Math.round(goalLiters * 1000));
    const sips = sipMl > 0 ? Math.max(1, Math.ceil(goalMl / sipMl)) : 1;
    return { goalMl, sipMl, sips };
}

function calculateInterval() {
    const { sips } = getGoalSettings();
    const secondsPerDay = 24 * 60 * 60;
    return Math.max(60, Math.round(secondsPerDay / sips));
}

function updateStats() {
    if (statsTitles.length >= 3) {
        statsTitles[0].textContent = Math.max(0, totalSips - sipsDone);
        statsTitles[1].textContent = totalSips;
        statsTitles[2].textContent = sipsDone;
    }
}

function updateProgress() {
    const progress = totalSips > 0 ? Math.min(100, Math.round((sipsDone / totalSips) * 100)) : 0;
    if (progressBar) {
        progressBar.style.width = `${progress}%`;
    }
}

function updateTimerDisplay() {
    if (timerValue) timerValue.textContent = formatTime(remainingSeconds);
    if (timerLabel) timerLabel.textContent = timerId ? 'Next reminder in' : 'Ready to start';
}

function getInitialRemainingSeconds() {
    return Math.min(sipIntervalSeconds, 3600);
}

function refreshGoal() {
    const { sips } = getGoalSettings();
    totalSips = sips;
    sipIntervalSeconds = calculateInterval();
    // Only initialize remainingSeconds when timer is not running and it hasn't been set yet.
    if (!timerId && remainingSeconds === 0) {
        remainingSeconds = userRemainderSeconds ?? getInitialRemainingSeconds();
    }
    updateStats();
    updateProgress();
    updateTimerDisplay();
}

function completeSip() {
    // Stop the running timer and present an alarm modal.
    stopTimer();
    showAlarm('Time to take a sip!');
}

// Use provided audio file in the project's audio folder.
const alarmAudio = new Audio('audio/iphone-alarm_9dtZztv9.mp3');
alarmAudio.loop = true;
alarmAudio.volume = 0.6;

function startAlarmTone() {
    // Attempt to play the audio; handle browsers that block autoplay.
    const playPromise = alarmAudio.play();
    if (playPromise && typeof playPromise.then === 'function') {
        playPromise.catch((err) => {
            // If playback is blocked, log and leave the modal visible so user can click OK.
            console.warn('Alarm playback blocked by browser:', err);
        });
    }
}

function stopAlarmTone() {
    try {
        alarmAudio.pause();
        alarmAudio.currentTime = 0;
    } catch (e) {
        console.warn('Stopping alarm failed', e);
    }
}

function showAlarm(message) {
    if (alarmModal) {
        const msg = alarmModal.querySelector('.alarm-message');
        if (msg) msg.textContent = message || 'Alarm';
        alarmModal.setAttribute('aria-hidden', 'false');
    }
    // resume audio context on user gesture if needed
    startAlarmTone();
}

function hideAlarm() {
    if (alarmModal) alarmModal.setAttribute('aria-hidden', 'true');
    stopAlarmTone();
}

function tick() {
    if (remainingSeconds <= 0) {
        completeSip();
        return;
    }
    remainingSeconds -= 1;
    updateTimerDisplay();
}

function startTimer() {
    if (timerId) return;
    if (totalSips <= 0) {
        refreshGoal();
    }
    if (sipsDone >= totalSips) {
        sipsDone = 0;
    }
    if (timerLabel) timerLabel.textContent = 'Next reminder in';
    if (remainingSeconds <= 0) {
        // Prefer the user-set remainder if present, otherwise fall back to the computed sip interval
        remainingSeconds = userRemainderSeconds ?? sipIntervalSeconds;
    }
    updateTimerDisplay();
    timerId = setInterval(tick, 1000);
    if (startBtn) startBtn.disabled = true;
    if (stopBtn) stopBtn.disabled = false;
    if (resetBtn) resetBtn.disabled = false;
}

function stopTimer() {
    if (!timerId) return;
    clearInterval(timerId);
    timerId = null;
    if (timerLabel) timerLabel.textContent = 'Paused';
    if (startBtn) startBtn.disabled = false;
    if (stopBtn) stopBtn.disabled = true;
}

function resetTimer() {
    stopTimer();
    sipsDone = 0;
    sipIntervalSeconds = calculateInterval();
    userRemainderSeconds = null;
    remainingSeconds = getInitialRemainingSeconds();
    updateStats();
    updateProgress();
    updateTimerDisplay();
}

function adjustRemainingTime(minutes) {
    if (totalSips <= 0) {
        refreshGoal();
    }
    remainingSeconds = Math.max(0, remainingSeconds + minutes * 60);
    // record this as the user's configured remainder so it persists between sips
    userRemainderSeconds = remainingSeconds;
    updateTimerDisplay();
}

function onInputChange() {
    refreshGoal();
}

function initTimer() {
    if (!quantityInput || !sipAmountInput) return;
    // Require a logged-in user; otherwise redirect to sign-in
    if (!localStorage.getItem('currentUser')) {
        window.location.href = 'form.html';
        return;
    }
    // show current user name
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser && currentUserDisplay) currentUserDisplay.textContent = `Signed in as ${currentUser}`;
    if (signOutBtn) signOutBtn.addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'form.html';
    });

    quantityInput.addEventListener('change', onInputChange);
    sipAmountInput.addEventListener('change', onInputChange);

    if (decrementBtn) decrementBtn.addEventListener('click', () => adjustRemainingTime(-15));
    if (incrementBtn) incrementBtn.addEventListener('click', () => adjustRemainingTime(15));
    if (alarmOkBtn) alarmOkBtn.addEventListener('click', () => {
        // user acknowledged the alarm: count sip, update, and either finish or restart
        hideAlarm();
        sipsDone = Math.min(totalSips, sipsDone + 1);
        updateStats();
        updateProgress();

        if (sipsDone >= totalSips) {
            // goal complete: reset any user-set remainder and show initial state
            userRemainderSeconds = null;
            remainingSeconds = getInitialRemainingSeconds();
            if (timerLabel) timerLabel.textContent = 'Daily goal reached!';
            updateTimerDisplay();
            return;
        }

        // restore user's configured remainder (if set) otherwise use computed interval
        remainingSeconds = userRemainderSeconds ?? sipIntervalSeconds;
        updateTimerDisplay();
        startTimer();
    });
    if (startBtn) startBtn.addEventListener('click', startTimer);
    if (stopBtn) stopBtn.addEventListener('click', stopTimer);
    if (resetBtn) resetBtn.addEventListener('click', resetTimer);

    if (stopBtn) stopBtn.disabled = true;
    if (resetBtn) resetBtn.disabled = false;
    refreshGoal();
}

window.addEventListener('DOMContentLoaded', initTimer);
