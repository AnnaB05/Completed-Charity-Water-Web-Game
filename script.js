// Log a message to the console to ensure the script is linked correctly
console.log('JavaScript file is linked correctly.');
// Charity Water Simulator Game Logic

// Get DOM elements
const budgetEl = document.getElementById('budget');
const healthEl = document.getElementById('health');
const populationEl = document.getElementById('population');
const dayEl = document.getElementById('day');
const healthBar = document.getElementById('health-bar');
const feedbackEl = document.getElementById('feedback');
const buildWellBtn = document.getElementById('build-well');
const installFilterBtn = document.getElementById('install-filter');
const educateBtn = document.getElementById('educate-community');
const resetBtn = document.getElementById('reset');
const confettiEl = document.getElementById('confetti');

// Game state variables
let budget = 100;
let health = 100;
let population = 50;
let day = 1;
let gameActive = true;
let healthInterval = null;

// Facts for "Educate Community" button
const facts = [
	"Charity: water has funded over 111,000 water projects.",
	"Clean water improves health and school attendance.",
	"Every $40 can give one person clean water.",
	"Charity: water works in 29 countries.",
	"Access to clean water can transform communities."
];

// Helper function to update all stats on screen
function updateStats() {
	budgetEl.textContent = budget;
	healthEl.textContent = health;
	populationEl.textContent = population;
	dayEl.textContent = day;
	// Update health bar width and color
	healthBar.style.width = `${health}%`;
	if (health > 60) {
		healthBar.style.background = 'linear-gradient(90deg, var(--cw-blue), var(--cw-yellow))';
	} else if (health > 30) {
		healthBar.style.background = 'linear-gradient(90deg, orange, var(--cw-yellow))';
	} else {
		healthBar.style.background = 'linear-gradient(90deg, red, orange)';
	}
}

// Show feedback message
function showFeedback(msg) {
	feedbackEl.textContent = msg;
}

// Show confetti effect (simple DOM confetti)
function showConfetti() {
	confettiEl.innerHTML = '';
	for (let i = 0; i < 80; i++) {
		const conf = document.createElement('div');
		conf.style.position = 'absolute';
		conf.style.left = Math.random() * 100 + 'vw';
		conf.style.top = Math.random() * 100 + 'vh';
		conf.style.width = '10px';
		conf.style.height = '10px';
		conf.style.borderRadius = '50%';
		conf.style.background = `hsl(${Math.random()*360},90%,60%)`;
		conf.style.opacity = '0.8';
		confettiEl.appendChild(conf);
	}
	// Remove confetti after 2 seconds
	setTimeout(() => { confettiEl.innerHTML = ''; }, 2000);
}

// Handle Build Well button
buildWellBtn.addEventListener('click', function() {
	if (!gameActive) return;
	if (budget >= 30) {
		budget -= 30;
		health += 20;
		population += 10;
		if (health > 100) health = 100;
		showFeedback('You built a well! Health and population increased.');
		updateStats();
	} else {
		showFeedback('Not enough budget to build a well.');
	}
});

// Handle Install Filter button
installFilterBtn.addEventListener('click', function() {
	if (!gameActive) return;
	if (budget >= 20) {
		budget -= 20;
		health += 10;
		population += 5;
		if (health > 100) health = 100;
		showFeedback('You installed a filter! Health and population increased.');
		updateStats();
	} else {
		showFeedback('Not enough budget to install a filter.');
	}
});

// Handle Educate Community button
educateBtn.addEventListener('click', function() {
	if (!gameActive) return;
	const fact = facts[Math.floor(Math.random() * facts.length)];
	showFeedback(fact);
});

// Health falls over time (obstacle) and random events (drought, donation)
function startHealthInterval() {
	if (healthInterval) clearInterval(healthInterval);
	healthInterval = setInterval(function() {
		if (!gameActive) return;

		// Drought event: 1 in 4 chance each day
		let droughtHappened = false;
		if (Math.random() < 0.25) {
			health -= 15; // Drought subtracts extra health
			droughtHappened = true;
		}

		// Regular health drop
		health -= 7;
		if (health < 0) health = 0;

		// Donation event: 1 in 5 chance each day
		let donationHappened = false;
		let donationAmount = 0;
		if (Math.random() < 0.2) {
			donationAmount = Math.floor(Math.random() * (60 - 15 + 1)) + 15;
			budget += donationAmount;
			donationHappened = true;
		}

		updateStats();

		// Next day
		day += 1;

		// Show feedback for events
		if (droughtHappened && donationHappened) {
			showFeedback(`A drought hit! Health dropped extra. You also received a donation of $${donationAmount}!`);
		} else if (droughtHappened) {
			showFeedback('A drought hit! Health dropped extra.');
		} else if (donationHappened) {
			showFeedback(`You have received a donation from the community! (+$${donationAmount})`);
		}

		if (day > 10) {
			winGame();
		} else if (health <= 0) {
			loseGame();
		}
	}, 2000); // Every 2 seconds is a "day"
}

// Win condition
function winGame() {
	gameActive = false;
	showFeedback('Congratulations! You helped your community survive!');
	showConfetti();
	clearInterval(healthInterval);
}

// Lose condition
function loseGame() {
	gameActive = false;
	showFeedback('Oh no! The community health reached zero. Try again!');
	clearInterval(healthInterval);
}

// Reset game
resetBtn.addEventListener('click', function() {
	budget = 100;
	health = 100;
	population = 50;
	day = 1;
	gameActive = true;
	showFeedback('Game reset! Make your first decision.');
	updateStats();
	startHealthInterval();
	confettiEl.innerHTML = '';
});

// Initialize game
function initGame() {
	updateStats();
	showFeedback('Make your first decision!');
	startHealthInterval();
}

// Start the game when page loads
window.onload = initGame;
