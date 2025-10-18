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
const difficultyModal = document.getElementById('difficulty-modal');
const difficultyBtns = document.querySelectorAll('.difficulty-btn');
const welcomeEl = document.getElementById('welcome');
const waterDropsContainer = document.getElementById('water-drops');
const muteToggleBtn = document.getElementById('mute-toggle');
const volumeSlider = document.getElementById('volume-slider');
const volumeValue = document.getElementById('volume-value');

// Difficulty settings
const difficultySettings = {
	easy: {
		startingBudget: 300,
		maxDays: 10,
		healthDrain: 5, // Health lost per day
		droughtChance: 0.15, // 15% chance
		donationChance: 0.15, // 15% chance
		name: 'Easy'
	},
	normal: {
		startingBudget: 200,
		maxDays: 15,
		healthDrain: 7,
		droughtChance: 0.30, // 30% chance
		donationChance: 0.25, // 25% chance
		name: 'Normal'
	},
	hard: {
		startingBudget: 100,
		maxDays: 20,
		healthDrain: 10,
		droughtChance: 0.40, // 40% chance
		donationChance: 0.30, // 30% chance
		name: 'Hard'
	}
};

// Game state variables
let budget = 100;
let health = 100;
let population = 50;
let day = 1;
let gameActive = true;
let healthInterval = null;
let currentDifficulty = null; // Stores the current difficulty settings
let waterDropInterval = null; // Interval for spawning water drops

// Milestone tracking
let dropsClicked = 0;
let wellsBuilt = 0;
let filtersInstalled = 0;

// Milestone thresholds and messages
const milestones = [5, 10, 15, 20];
const milestoneMessages = {
	drops: [
		"💧 5 water drops collected! You're helping the cause!",
		"💧 10 water drops collected! Every drop counts!",
		"💧 15 water drops collected! You're making waves!",
		"💧 20 water drops collected! Water champion!"
	],
	wells: [
		"🏗️ 5 wells built! Communities are thriving!",
		"🏗️ 10 wells built! Clean water is spreading!",
		"🏗️ 15 wells built! You're a well-building master!",
		"🏗️ 20 wells built! Incredible impact!"
	],
	filters: [
		"🌊 5 filters installed! Cleaner water for all!",
		"🌊 10 filters installed! Purifying the future!",
		"🌊 15 filters installed! Filter fanatic!",
		"🌊 20 filters installed! Ultimate water protector!"
	]
};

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
	
	// Update day counter display with max days
	if (currentDifficulty) {
		const maxDaysDisplay = document.querySelector('#stats div:nth-child(4)');
		maxDaysDisplay.innerHTML = `Day: <span id="day">${day}</span> / ${currentDifficulty.maxDays}`;
	}
}

// Show feedback message
function showFeedback(msg) {
	feedbackEl.textContent = msg;
}

// Check and display milestone messages
function checkMilestone(type, count) {
	// Check if this count is a milestone
	const milestoneIndex = milestones.indexOf(count);
	if (milestoneIndex !== -1) {
		// Get the appropriate message array
		let messages;
		if (type === 'drops') {
			messages = milestoneMessages.drops;
		} else if (type === 'wells') {
			messages = milestoneMessages.wells;
		} else if (type === 'filters') {
			messages = milestoneMessages.filters;
		}
		
		// Show the milestone message
		if (messages && messages[milestoneIndex]) {
			showFeedback(messages[milestoneIndex]);
			// Play a special cheer sound for milestones
			Sound.playCheer();
		}
	}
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

// Simple Sound Manager using <audio> elements (MP3 files)
// Put your files in /audio and make sure the IDs match.
const Sound = (function() {
	const elDrop = () => document.getElementById('snd-drop');
	const elCheer = () => document.getElementById('snd-cheer');
	const elConstruct = () => document.getElementById('snd-construct');
	const elFlow = () => document.getElementById('snd-flow');
	let isUnlocked = false;
	let isMuted = false;
	let masterVolume = 0.35; // Default 35%

	// Some browsers block autoplay—ensure a user gesture happens first.
	function unlock() {
			if (isUnlocked) return;
			// Set default volumes and ask the browser to load them.
			const all = [elDrop(), elCheer(), elConstruct(), elFlow()].filter(Boolean);
			all.forEach(a => {
				a.volume = a.id === 'snd-cheer' ? masterVolume * 1.4 : masterVolume;
				a.load(); // hint to load without trying to play
			});
			isUnlocked = true;
	}

	function play(elGetter) {
			if (isMuted) return; // Don't play if muted
			const a = elGetter();
			if (!a) return;
			// Use a fresh Audio instance so overlapping sounds don't cut each other off
			const src = a.currentSrc || a.src;
			if (!src) return;
			const clip = new Audio(src);
			clip.volume = a.volume;
			// iOS/Safari hint
			clip.playsInline = true;
			clip.play().catch(() => {});
	}

	function setVolume(volumePercent) {
		masterVolume = volumePercent / 100;
		const all = [elDrop(), elCheer(), elConstruct(), elFlow()].filter(Boolean);
		all.forEach(a => {
			a.volume = a.id === 'snd-cheer' ? masterVolume * 1.4 : masterVolume;
		});
	}

	function toggleMute() {
		isMuted = !isMuted;
		return isMuted;
	}

	function getMuted() {
		return isMuted;
	}

	return {
		unlock,
		playDrop: () => play(elDrop),
		playCheer: () => play(elCheer),
		playConstruct: () => play(elConstruct),
		playFlow: () => play(elFlow),
		setVolume,
		toggleMute,
		getMuted
	};
})();

// Create a falling water drop
function createWaterDrop() {
	// Don't create drops if game is not active
	if (!gameActive) return;
	
	// Create the water drop element
	const drop = document.createElement('div');
	drop.className = 'water-drop';
	
	// Random horizontal position
	const leftPosition = Math.random() * 95; // 0-95% to keep drops on screen
	drop.style.left = `${leftPosition}vw`;
	drop.style.top = '-30px'; // Start above the screen
	
	// Random fall duration (3-6 seconds)
	const duration = Math.random() * 3 + 3;
	drop.style.animationDuration = `${duration}s`;
	
	// Add click event listener
	drop.addEventListener('click', function() {
		// Unlock audio on first interaction
		Sound.unlock();
		// Give budget boost
		const boost = Math.floor(Math.random() * 6) + 5; // $5-10
		budget += boost;
		updateStats();
		
		// Increment drops clicked counter
		dropsClicked += 1;
		
		// Show feedback
		showFeedback(`You collected a water drop! +$${boost}`);
		// Play drop sound
		Sound.playDrop();
		
		// Check for milestone
		checkMilestone('drops', dropsClicked);
		
		// Create splash effect
		const splash = document.createElement('div');
		splash.className = 'splash';
		splash.style.left = drop.style.left;
		splash.style.top = drop.offsetTop + 'px';
		waterDropsContainer.appendChild(splash);
		
		// Remove splash after animation
		setTimeout(() => {
			splash.remove();
		}, 600);
		
		// Remove the drop
		drop.remove();
	});
	
	// Add drop to container
	waterDropsContainer.appendChild(drop);
	
	// Remove drop after it falls off screen
	setTimeout(() => {
		if (drop.parentElement) {
			drop.remove();
		}
	}, duration * 1000);
}

// Start spawning water drops
function startWaterDrops() {
	if (waterDropInterval) clearInterval(waterDropInterval);
	
	// Spawn a water drop every 2-4 seconds
	waterDropInterval = setInterval(function() {
		if (gameActive) {
			createWaterDrop();
		}
	}, Math.random() * 2000 + 2000);
}

// Stop spawning water drops
function stopWaterDrops() {
	if (waterDropInterval) {
		clearInterval(waterDropInterval);
		waterDropInterval = null;
	}
	// Clear all existing drops
	waterDropsContainer.innerHTML = '';
}

// Handle Build Well button
buildWellBtn.addEventListener('click', function() {
	if (!gameActive) return;
	// Unlock audio on first interaction
	Sound.unlock();
	if (budget >= 30) {
		budget -= 30;
		health += 20;
		population += 10;
		if (health > 100) health = 100;
		
		// Increment wells built counter
		wellsBuilt += 1;
		
		showFeedback('You built a well! Health and population increased.');
		// Play construction sound
		Sound.playConstruct();
		updateStats();
		
		// Check for milestone
		checkMilestone('wells', wellsBuilt);
	} else {
		showFeedback('Not enough budget to build a well.');
	}
});

// Handle Install Filter button
installFilterBtn.addEventListener('click', function() {
	if (!gameActive) return;
	// Unlock audio on first interaction
	Sound.unlock();
	if (budget >= 20) {
		budget -= 20;
		health += 10;
		population += 5;
		if (health > 100) health = 100;
		
		// Increment filters installed counter
		filtersInstalled += 1;
		
		showFeedback('You installed a filter! Health and population increased.');
		// Play flowing water sound
		Sound.playFlow();
		updateStats();
		
		// Check for milestone
		checkMilestone('filters', filtersInstalled);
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

		// Drought event: use difficulty-based chance
		let droughtHappened = false;
		if (Math.random() < currentDifficulty.droughtChance) {
			health -= 15; // Drought subtracts extra health
			droughtHappened = true;
		}

		// Regular health drop based on difficulty
		health -= currentDifficulty.healthDrain;
		if (health < 0) health = 0;

		// Donation event: use difficulty-based chance
		let donationHappened = false;
		let donationAmount = 0;
		if (Math.random() < currentDifficulty.donationChance) {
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

		// Check win/lose conditions with difficulty-based max days
		if (day > currentDifficulty.maxDays) {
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
	// Celebrate with a cheer sound
	Sound.unlock();
	Sound.playCheer();
	clearInterval(healthInterval);
	stopWaterDrops();
}

// Lose condition
function loseGame() {
	gameActive = false;
	showFeedback('Oh no! The community health reached zero. Try again!');
	clearInterval(healthInterval);
	stopWaterDrops();
}

// Reset game
resetBtn.addEventListener('click', function() {
	// Show difficulty modal again
	difficultyModal.classList.remove('hidden');
	// Ensure audio context is available for the next round
	Sound.unlock();
	gameActive = false;
	clearInterval(healthInterval);
	stopWaterDrops();
	confettiEl.innerHTML = '';
	
	// Reset milestone counters
	dropsClicked = 0;
	wellsBuilt = 0;
	filtersInstalled = 0;
});

// Handle difficulty selection
difficultyBtns.forEach(btn => {
	btn.addEventListener('click', function() {
		const difficulty = this.getAttribute('data-difficulty');
		currentDifficulty = difficultySettings[difficulty];
		
		// Initialize game with selected difficulty
		budget = currentDifficulty.startingBudget;
		health = 100;
		population = 50;
		day = 1;
		gameActive = true;
		
		// Update welcome message with difficulty info
		welcomeEl.textContent = `${currentDifficulty.name} Mode: Help your community thrive! Survive ${currentDifficulty.maxDays} days to win!`;
		
		// Hide modal and start game
		difficultyModal.classList.add('hidden');
		showFeedback('Game started! Make your first decision.');
		updateStats();
			// Unlock audio on start (user just clicked a button)
			Sound.unlock();
		startHealthInterval();
		startWaterDrops(); // Start spawning water drops
	});
});

	// Extra safety: unlock audio on the very first click anywhere
	document.addEventListener('click', function once() {
		Sound.unlock();
		document.removeEventListener('click', once);
	});

// Mute toggle button
muteToggleBtn.addEventListener('click', function() {
	const muted = Sound.toggleMute();
	if (muted) {
		muteToggleBtn.textContent = '🔇';
		muteToggleBtn.classList.add('muted');
	} else {
		muteToggleBtn.textContent = '🔊';
		muteToggleBtn.classList.remove('muted');
	}
});

// Volume slider
volumeSlider.addEventListener('input', function() {
	const volume = this.value;
	volumeValue.textContent = volume + '%';
	Sound.setVolume(volume);
});

// Initialize game
function initGame() {
	// Show difficulty modal at start
	difficultyModal.classList.remove('hidden');
}

// Start the game when page loads
window.onload = initGame;
