/** English texts. The source of truth: every other language has exactly these keys. */
const en = {
	app: {
		name: 'Vibe Puzzles',
		close: 'Close',
		language: 'Language'
	},
	/** Questions in the app's own dialog before something is lost. */
	confirm: {
		cancel: 'Cancel',
		newPuzzle: {
			title: 'Start a new puzzle?',
			text: 'Your unfinished game of this type will be lost.',
			ok: 'New puzzle'
		},
		replace: {
			title: 'Replace your unfinished game?',
			text: 'This puzzle replaces your unfinished game of the same type, which will be lost.',
			ok: 'Open anyway'
		},
		startOver: {
			title: 'Start over?',
			text: 'This clears the board and restarts the timer.',
			ok: 'Start over'
		},
		deleteCheckpoint: {
			title: 'Delete checkpoint {n}?',
			text: 'This cannot be undone.',
			ok: 'Delete'
		},
		storageFull: {
			title: 'Browser storage is full',
			text: 'Delete the unfinished games you played longest ago to make room?',
			ok: 'Delete old games'
		},
		signOut: {
			title: 'Sign out on this device?',
			text: 'Keep your sync code to sign back in.',
			ok: 'Sign out'
		},
		import: {
			title: 'Import {count} entries from this backup?',
			text: 'Merge keeps everything on this device and adds the backup: solves and streaks are added up, best times kept, and of two saved games the newer one stays. Replace writes the backup over what is here.',
			ok: 'Merge',
			replace: 'Replace',
			newPlayer: 'It also signs this device in as “{name}”.',
			otherPlayer: 'Replace also signs this device in as “{name}” in place of “{current}”.'
		}
	},
	nav: {
		games: 'Games',
		scores: 'Scores',
		player: 'Player',
		dayMode: 'Switch to day mode',
		nightMode: 'Switch to night mode',
		menu: 'Menu'
	},
	/** The site's look: the everyday one or a seasonal one. */
	look: {
		label: 'Theme',
		auto: '{look} (automatic)',
		classic: 'Classic',
		halloween: 'Halloween',
		winter: 'Winter',
		christmas: 'Christmas',
		/** Above the home page's title in the Halloween look, by day and by night. */
		tagline: 'Trick or puzzle?',
		taglineNight: 'Puzzles by moonlight',
		/** The same in the winter and the Christmas look. */
		winterTagline: 'Let it snow, let it solve',
		winterTaglineNight: 'Puzzles under the northern lights',
		christmasTagline: 'Merry puzzling!',
		christmasTaglineNight: 'Puzzles by fairy light'
	},
	home: {
		title: 'Logic puzzles, one click away',
		intro: 'Every puzzle has exactly one solution. Pick a game to start.',
		continue: 'Continue',
		continueGame: '{game} · {variant}',
		dailyOpen: 'Daily puzzle waiting',
		dailyDone: 'Daily puzzle solved',
		streak: 'Streak {count}',
		newHere: 'New here? Each tutorial takes a minute.',
		learn: 'Learn {game}',
		play: 'Play',
		/** On the card of a game with modes, one button per mode (Sudoku and Calcudoku). */
		playGame: 'Play {game}',
		/** The part of a Play button that shows and picks the puzzle type it opens. */
		playType: 'Puzzle type for {game}: {variant}',
		/** The menu of that part. */
		playTypes: '{game} puzzle types'
	},
	game: {
		menu: '{game} menu',
		/** A game that is playable but not finished yet. */
		earlyAccess: 'Early access',
		/** A puzzle type that is listed but not playable yet. */
		comingSoon: 'Soon',
		comingSoonTitle: '{variant}: coming soon',
		openMenu: 'Puzzle types and rules',
		closeMenu: 'Close menu',
		expandPanel: 'Expand panel',
		collapsePanel: 'Collapse panel',
		rules: 'Rules',
		controls: 'Controls',
		show: 'Show',
		hide: 'Hide',
		puzzleType: 'Puzzle type',
		size: 'Size',
		specials: 'Specials',
		puzzleId: 'Puzzle ID',
		openById: 'Open puzzle by ID',
		unknownId: 'No puzzle has this ID.',
		open: 'Open',
		scoresLink: 'Hall of fame & statistics',
		tutorial: 'Tutorial',
		zoom: 'Zoom',
		fit: 'Fit',
		resetZoom: 'Back to automatic size',
		settings: 'Settings',
		timer: 'Timer',
		pause: 'Pause',
		resume: 'Resume',
		undo: 'Undo',
		redo: 'Redo',
		/** Under the icons of the play bar, where only a short word fits. */
		undoShort: 'Undo',
		redoShort: 'Redo',
		trial: 'Try',
		trialTitle:
			'Try something out (T): what you set from now on shows in teal, until you keep it or go back.',
		trialKeep: 'Keep',
		trialKeepTitle: 'Keep the trial (T): its marks stay.',
		trialDrop: 'Discard',
		trialDropTitle: 'Discard the trial (Shift+T): back to where it began.',
		trialRunning: 'Trial: new marks are teal',
		hint: 'Hint',
		hintTitle: 'Hint (H): point at the next step. The puzzle then gets no best time and no rank.',
		hintMistake:
			'The highlighted marks do not match the solution. They stay highlighted until you change them.',
		/** Shown with a hint's first look: the step itself, as a second press of Hint does. */
		hintShow: 'Show the step',
		countsAsHint: 'Counts as a hint: no best time and no rank for a puzzle played with it on.',
		tools: 'Tools',
		colour: 'Colour {name}',
		touch: 'Touch input',
		touchAuto: 'Auto',
		touchDraw: 'Always draw',
		touchPan: 'Always pan',
		touchAutoText: 'Swiping scrolls the page. Rest your finger a moment, then drag to draw.',
		touchDrawText:
			'Dragging on the board always draws. Two fingers scroll the board and pinch to zoom it.',
		touchPanText: 'Dragging always scrolls and zooms the page. A tap still marks.',
		layout: 'Layout in landscape',
		layoutAuto: 'Use game default ({layout})',
		layoutStandard: 'Standard',
		layoutRight: 'Widescreen, controls on the right',
		layoutLeft: 'Widescreen, controls on the left',
		layoutAutoText:
			'Widescreen with the controls on the left on tablets, phones and smaller desktop screens, the standard layout on large desktop screens. Follows the game when this default changes.',
		layoutStandardText: 'The clock above the board, the tools and buttons below it.',
		layoutRightText:
			'The board takes the full height of the screen; everything else sits in a column on the right that folds into a narrow strip.',
		layoutLeftText:
			'The board takes the full height of the screen; everything else sits in a column on the left that folds into a narrow strip.',
		keepAwake: 'Keep the screen on',
		keepAwakeOff: 'Off',
		keepAwakeMinutes: 'For {n} minutes after the last touch',
		keepAwakeAlways: 'Always, while a puzzle is open',
		keepAwakeNote:
			'Stops the screen from dimming and locking during a game, on this device. When the time is up, the screen dims as usual. A solved puzzle, another app or a battery saver lets it go.',
		expandControls: 'Expand controls',
		collapseControls: 'Collapse controls',
		checkpoints: 'Checkpoints',
		save: 'Save',
		add: 'Add',
		loadCheckpoint: 'Load checkpoint {n} (right click deletes)',
		deleteCheckpoint: 'Delete checkpoint {n}',
		idHidden: 'shown once solved',
		idHiddenTitle: 'Ranked server puzzle',
		fromBank: 'from the puzzle collection',
		done: 'Done',
		startOver: 'Start over',
		print: 'Print…',
		howMade: 'How was this puzzle made?',
		more: 'More actions',
		share: 'Share board',
		newPuzzle: 'New puzzle',
		currentPeriod: {
			daily: "Today's puzzle",
			weekly: "This week's puzzle",
			monthly: "This month's puzzle"
		},
		newPeriod: {
			daily: 'The new daily puzzle is out. This one is from yesterday.',
			weekly: "The new week's puzzle is out. This one is from last week.",
			monthly: "The new month's puzzle is out. This one is from last month."
		},
		shareLink: 'Link to your progress:',
		screenshot: 'Screenshot (PNG)',
		closeShare: 'Close share panel',
		shareSolve: 'Share success',
		brag: 'I solved {game} {variant} (puzzle {id}) in {time}! Can you beat my time?',
		bragHint:
			'I solved {game} {variant} (puzzle {id}) in {time}, with 1 hint. Can you do it without?',
		bragHints:
			'I solved {game} {variant} (puzzle {id}) in {time}, with {count} hints. Can you do it without?',
		/** With a setting on that counts as a hint: only painting wrong digits red does. */
		bragAssist:
			'I solved {game} {variant} (puzzle {id}) in {time}, with mistakes shown in red. Can you do it without?',
		bragAssistHint:
			'I solved {game} {variant} (puzzle {id}) in {time}, with mistakes shown in red and 1 hint. Can you do it without?',
		bragAssistHints:
			'I solved {game} {variant} (puzzle {id}) in {time}, with mistakes shown in red and {count} hints. Can you do it without?',
		bragCopied: 'Copied your result and the link. Paste it anywhere to share.',
		bragManual:
			'Copying did not work here. Copy your result and the link below and paste them where you want to share them.',
		bragText: 'Your result and the link',
		copy: 'Copy',
		creating: 'Creating puzzle…',
		notCreated: 'The puzzle could not be created.',
		retry: 'Try again',
		paused: 'Paused. Click to resume',
		dismiss: 'Dismiss',
		board: 'Puzzle board'
	},
	shortcuts: {
		title: 'Keyboard shortcuts',
		open: 'Keyboard shortcuts (?)',
		general: 'Game',
		undo: 'Undo',
		redo: 'Redo',
		hint: 'Hint',
		newPuzzle: 'New puzzle',
		done: 'Check the solution',
		save: 'Save checkpoint',
		add: 'Add a checkpoint',
		trial: 'Start a trial, or keep it',
		trialDrop: 'Discard the trial',
		colourTool: 'Colour tool and back',
		space: 'Space',
		switchTools: 'Switch between {a} and {b}',
		escape: 'Close a menu or the zoom',
		help: 'This list',
		tools: 'Tools',
		colours: 'Colours',
		board: 'On the board',
		or: 'or'
	},
	/**
	 * What a screen reader says about the cell or dot under the keyboard cursor, e.g. "Row 3,
	 * column 4: empty". The games add their own words under `games.<game>.speech`.
	 */
	speech: {
		cell: 'Row {row}, column {col}',
		dot: 'Dot in row {row}, column {col}',
		empty: 'empty',
		error: 'error',
		complete: 'complete',
		lines: 'Lines: {list}',
		crosses: 'Crosses: {list}',
		upLeft: 'up left',
		up: 'up',
		upRight: 'up right',
		left: 'left',
		here: 'here',
		right: 'right',
		downLeft: 'down left',
		down: 'down',
		downRight: 'down right'
	},
	daily: {
		next: 'New daily puzzle in {time}, at {at}'
	},
	session: {
		createFailed: 'Could not create the puzzle: {error}',
		serverFailed:
			'The server could not create a puzzle, so this one is played offline and not ranked.',
		continued: 'Continued your game from another device.',
		takenBack: 'Your moves were taken back on another device.',
		otherTab: 'Continued your game from another tab.',
		notSolved: 'Not solved yet. Keep going!',
		solved: 'Solved in {time}!',
		uploadFailed: 'Solved in {time}! (Score not uploaded: {error})',
		queued: 'Solved in {time}! The time goes to the server once it can be reached.',
		wrong: 'That is not the solution yet.',
		repeat: 'Solved in {time}! (You solved this puzzle before.)',
		ranked: 'Solved in {time}! Rank {rank} of {total} on {variant}.',
		yourBest: 'Your best is {time}.',
		unrankedPersonal: 'Solved in {time}! Personal timer: not ranked.',
		unrankedLocal: 'Solved in {time}! Not ranked: only puzzles from the server are ranked.',
		unrankedHinted: 'Solved in {time}, with a hint: not ranked.',
		expired: 'Solved in {time}! Not ranked: the server no longer keeps this old puzzle.'
	},
	difficulty: {
		easy: 'Easy',
		normal: 'Normal',
		hard: 'Hard'
	},
	special: {
		daily: 'Daily',
		weekly: 'Weekly',
		monthly: 'Monthly'
	},
	/** Rule sets of a game other than its main one. */
	mode: {
		calc: 'Calcudoku'
	},
	/** Puzzle types whose opposite edges touch (Pipes): named so in place of their difficulty. */
	wrap: 'Wrap',
	/** Short names for the narrow specials row of the puzzle type picker. */
	specialShort: {
		daily: 'Daily',
		weekly: 'Weekly',
		monthly: 'Monthly'
	},
	tool: {
		rotate: 'Cycle',
		black: 'Black',
		cross: 'Cross',
		blank: 'Blank',
		color: 'Colour',
		digit: 'Digit',
		note: 'Note',
		turn: 'Turn',
		lock: 'Lock',
		bridge: 'Bridge'
	},
	swatch: ['', 'Violet', 'Red', 'Yellow', 'Green', 'Blue'],
	setting: {
		hideControls: 'Hide game controls',
		stickyToolbar: 'Keep the top bar in place while scrolling',
		autoSubmit: 'Auto submit',
		showCheckpoints: 'Show checkpoints',
		showCoordinates: 'Show board coordinates',
		hideTimer: 'Hide the timer',
		hideHint: 'Hide the hint button',
		personalTimer: 'Non-competitive (personal) timer',
		highlightErrors: 'Highlight errors',
		blueErrors: 'Use blue for errors',
		highlightLastChange: 'Highlight last change',
		solvedAnimation: 'Animate a solved puzzle',
		highlightBlock: 'Highlight current block',
		highlightGroup: 'Highlight current group of cells [Shift]',
		thickBorders: 'Thicker block borders',
		colorTetrominoes: 'Colour tetrominoes',
		autoCrossCorners: 'Auto place X on corners',
		autoCrossRegions: 'Auto place X in completed regions',
		showGrid: 'Show grid',
		continuousLine: 'Draw continuous line',
		symmetryHelper: 'Enable symmetry helper',
		blackHoles: 'Black hole in completed regions',
		autoColor: 'Auto colour completed regions',
		dimSatisfiedClues: 'Grey out numbers that have all their lines',
		markMistakes: 'Paint wrong digits red',
		autoNotes: 'Fill in notes automatically',
		autoRemoveNotes: 'Remove notes ruled out by a new digit',
		highlightLines: 'Highlight row, column and box',
		highlightSame: 'Highlight the same digit',
		showRemaining: 'Show how many of each digit are left',
		digitFirst: 'Pick the digit first, then the cells (left click: digit, right click: note)',
		showWater: 'Show the water',
		animateRotation: 'Animate turning tiles',
		markErrors: 'Show tiles that cannot keep to their notes',
		turnToMarks: 'Turn tiles only into ways that fit their notes',
		dimSatisfied: 'Grey out islands that have all their bridges',
		showGroup: 'Tint the islands joined to your last bridge',
		dimDone: 'Grey out numbers whose blocks are in place',
		autoCrossAround: 'Cross out the cells around a star',
		autoCrossFull: 'Cross out the rest of a row, column or region with all its stars'
	},
	/** What each setting does, shown below it. Games and modes can word it their own way. */
	settingHelp: {
		hideControls:
			'Hides the tool buttons for a tidier screen. The tool you used last stays active. Applies to this device only.',
		stickyToolbar:
			'The bar with the clock, zoom and settings stays at the top while you scroll, handy on big boards.',
		autoSubmit:
			'The puzzle counts as solved the moment your last mark is right. Turn it off to look over your solution and press Done yourself.',
		showCheckpoints:
			'Adds buttons below the board to save up to 10 positions and go back to any of them, e.g. before a bold guess.',
		showCoordinates:
			'Shows letters above and below the board and numbers at its sides, so you can name a cell, like C4.',
		hideTimer:
			'Play without a running clock. Your time is still measured and shown when you solve the puzzle.',
		hideHint: 'Removes the Hint button and its H key, so it does not tempt you.',
		personalTimer:
			'The clock stops while the game is in the background and gets a Pause button. Times measured this way are not ranked.',
		highlightErrors: 'Marks in red what already breaks a rule.',
		blueErrors:
			'Shows errors in blue instead of red, which is easier to see with red-green colour blindness.',
		highlightLastChange:
			'Outlines what your last move changed, so you quickly find your place again.',
		solvedAnimation: 'Plays a short celebration on the board when you solve a puzzle.',
		highlightBlock: 'Tints the region of the cell you last clicked or reached with the arrow keys.',
		highlightGroup:
			'Highlights all shaded cells connected to the one you changed last. Holding Shift shows the group under the mouse, even with this off.',
		thickBorders: 'Draws the region borders thicker, so the regions stand out more.',
		colorTetrominoes:
			'Colours every finished tetromino by its shape (L, I, T, S), so identical shapes that touch catch your eye.',
		autoCrossCorners:
			'When three cells of a 2×2 block are shaded, the fourth gets a cross by itself.',
		autoCrossRegions:
			'Once a region holds its tetromino, its other cells get crosses by themselves.',
		showGrid:
			'Draws faint dotted lines between all cells, which helps with counting and finding partner cells.',
		continuousLine:
			'Dragging draws one connected line from dot to dot, round corners too; moving back shortens it. Off: each edge you drag over is set on its own.',
		symmetryHelper:
			'Press a circle and drag onto a cell (on a touch screen, hold the circle first): the cell and its partner across the circle light up. Red means the partner would lie outside the board.',
		blackHoles:
			'A circle turns black once its region is finished, so you see at a glance what is done.',
		autoColor: 'Gives every finished region a colour of its own, different from its neighbours.',
		dimSatisfiedClues:
			'Greys out a number once it has as many lines as it shows, so the open ones stand out.',
		markMistakes:
			'Compares your digits with the solution and paints wrong ones red, even before they clash with anything.',
		autoNotes:
			'Every empty cell without notes gets the digits that its row, column and box still allow.',
		autoRemoveNotes:
			'A new digit disappears from the notes in its row, column and box. A digit that repeats there is likely a typo, so the notes stay.',
		highlightLines: 'Tints the row, column and box of the selected cell.',
		highlightSame:
			'Highlights every cell with the same digit as the selected cell, or as the digit you picked first.',
		showRemaining:
			'The number pad shows how often each digit is still missing and greys out the complete ones.',
		digitFirst:
			'Pick a digit on the pad first, then click every cell that gets it. Handy for placing one digit all over the board.',
		showWater:
			'Fills every pipe joined to the source with blue water, so you see at a glance which tiles already belong to the network.',
		animateRotation:
			'Tiles turn smoothly instead of in one jump. Quick clicks still count at once.',
		markErrors:
			'A tile turns red when no way of turning it fits the notes on its sides, such as an = on two neighbouring sides of a straight. It compares with your notes only, not with the solution.',
		turnToMarks:
			'A click turns a tile on to the next way that fits its notes and skips the others: open towards every =, closed towards every x. Tiles without notes, and tiles that no way fits, turn as usual.',
		dimSatisfied:
			'Greys out the number of an island once it has as many bridges as it shows, so the open ones stand out.',
		showGroup:
			'After each move, tints every island joined by bridges to the link you just changed, so you see at a glance which islands already hang together.',
		dimDone:
			'Greys out a number once its block is in place: closed off by crosses or the edge, counted from the end of its line. A line whose filled cells make all its blocks greys out completely.',
		autoCrossAround:
			'Puts small dots on the empty cells around each star: no star can go there. They go away with the star; your own crosses stay.',
		autoCrossFull:
			'Once a row, column or region has all its stars, its other empty cells get dots by themselves.'
	},
	source: {
		title: 'Where new puzzles come from',
		local: 'Generated on this device',
		bank: 'From the puzzle collection',
		mixed: 'Both, picked at random',
		note: 'The collection holds pre-made puzzles that are checked for a unique solution. Generating on this device works offline and never runs out.'
	},
	scores: {
		title: 'Hall of fame & statistics',
		game: 'Game',
		puzzleType: 'Puzzle type',
		yourStats: 'Your statistics',
		keptLocally: 'Kept on this device.',
		solved: 'Solved',
		streak: 'Current streak',
		bestStreak: 'Best streak',
		bestTime: 'Best time',
		average: 'Average',
		recent: 'Recent solves',
		bestTimes: 'Best times',
		currentPuzzle: '{variant}: current puzzle',
		noServer: 'Online leaderboards need the optional server, which this deployment does not run.',
		loading: 'Loading…',
		empty: 'No times yet. Be the first!',
		players: '{count} players',
		player: '1 player',
		you: 'You: rank {rank} with {time}',
		pickName: 'Pick a player name',
		toAppear: ' to appear here.'
	},
	today: {
		title: 'Today',
		intro: 'Puzzles you solved today on this device.',
		share: 'Share your day',
		shareOne: 'My puzzle day: 1 puzzle solved in {time}.',
		shareMany: 'My puzzle day: {count} puzzles solved in {time}.',
		line: '{icon} {game} {variant}: {time}',
		lineHinted: '{icon} {game} {variant}: {time} (with hints)',
		lineBest: '{icon} {game} {variant}: {count}×, best {time}',
		lineBestHinted: '{icon} {game} {variant}: {count}×, best {time} (with hints)',
		hinted: 'with hints',
		more: '… and {count} more',
		invite: 'Want to play too?',
		copied: 'Copied your day and the link. Paste it anywhere to share.',
		manualTitle: 'Share your day'
	},
	player: {
		title: 'Player',
		checking: 'Checking for the server…',
		noServer:
			'This deployment has no server, so games are saved in this browser only and there are no online leaderboards. Everything else works as usual.',
		pickName: 'Pick a name',
		pickNameText:
			'Your name appears on the leaderboards. Your games and settings sync to the server so you can continue on another device. No email or password needed.',
		name: 'Name',
		start: 'Start',
		otherDevice: 'Already playing on another device?',
		otherDeviceText: 'Enter the sync code shown on that device.',
		link: 'Link device',
		rename: 'Rename',
		syncCode: 'Sync code',
		syncCodeText:
			'Enter this code on another device to continue your games there. Keep it private: it is the key to your player.',
		show: 'Show',
		hide: 'Hide',
		signOut: 'Sign out',
		unknownCode: 'Unknown sync code'
	},
	tutorial: {
		title: '{game} tutorial',
		step: 'Step {n} of {total}',
		next: 'Next',
		back: 'Back',
		finish: 'Play a real puzzle',
		skip: 'Skip tutorial',
		yourTurn: 'Your turn',
		showMe: 'Show me',
		hint: 'Stuck? Hint points at the next step, just like in a real puzzle.',
		wellDone: 'Well done!',
		solvedAll: 'You solved your first puzzle. Ready for a real one?'
	},
	pwa: {
		install: 'Install app'
	},
	/** The connection menu in the header. */
	net: {
		menu: 'Connection',
		label: 'Connection: {status}',
		checking: 'Checking…',
		online: 'Online',
		latency: '{ms} ms',
		unreachable: 'No connection',
		offline: 'Offline mode',
		none: 'No server',
		noneText: 'This version has no server: games and times stay on this device.',
		offlineMode: 'Offline mode',
		offlineModeText: 'Sends nothing and loads pages from this device, e.g. on a train.',
		offlineModeSync: '“Sync now” still works when you tap it.',
		syncNow: 'Sync now',
		syncing: 'Syncing…',
		syncFailed: 'The server did not answer.',
		pending: '{count} changes waiting for the server',
		pendingOne: '1 change waiting for the server',
		lastSync: 'Last synced at {time}',
		lastContact: 'Last answer at {time}',
		noPlayer: 'Pick a player name to sync between devices.',
		updateCheck: 'Check for updates',
		updateCheckText: 'Looks for a new version now and then, but not in offline mode.',
		checkNow: 'Check now',
		upToDate: 'This is the newest version.',
		checkFailed: 'Could not check for a new version.',
		offlineError: 'Offline mode is on.',
		noConnection: 'no connection to the server, which ranked puzzles need when they are solved',
		offlineHint:
			'Offline mode is on. Switch it off in the connection menu at the top to use the server.',
		unreachableHint: 'The server cannot be reached right now. The app asks again by itself.'
	},
	update: {
		available: 'A new version is available.',
		reload: 'Reload',
		dismiss: 'Not now'
	},
	inside: {
		/** The Inside page in the footer. */
		link: 'Inside'
	},
	about: {
		link: 'About',
		title: 'About Vibe Puzzles',
		intro: 'Logic puzzles in the browser. Every puzzle has exactly one solution.',
		/** Followed by the contact address. */
		contact: 'Questions, ideas or a bug to report? Write to',
		/** Followed by a link to the Inside page. */
		inside: 'How are the puzzles made, and how hard are they?',
		insideLink: 'Watch it step by step',
		build: 'Build',
		version: 'Version',
		commit: 'Commit',
		built: 'Built',
		source: 'Source code',
		changes: 'Changes',
		changesNote: 'What changed in each version, newest first. The list is kept in English.',
		release: 'Version {version}, {date}',
		unreleased: 'Not in a version yet',
		earlier: 'Earlier versions',
		/** The kinds of change in CHANGELOG.md (`### Added`, …). */
		changeKind: { added: 'New', changed: 'Changed', fixed: 'Fixed', removed: 'Removed' },
		licenses: 'Licences',
		licenseText: 'Licence text of {name}',
		licensesNote: 'The app is built with these open source libraries:',
		puzzleTypes:
			'Tetroid follows the rules of LITS, Pinwheel those of Tentai Show (Galaxies), both classic puzzle types from Japan. Sudoku and its mode Calcudoku keep their usual rules.',
		privacy: 'Privacy',
		privacyLocal:
			'Your games, stats and settings are stored only in this browser (local storage). There are no cookies, no tracking and no ads.',
		privacyServer:
			'If you create a player on the server, it stores your player name, a hash of your random player code, your scores, the puzzles it issued to you and, for syncing between devices, your saves and settings. Nothing else. To stop anyone from filling it with players, it also counts the players created from one network on one day, under a hash of the IP address, and deletes that count the next day.',
		privacyHost:
			'The site is hosted on GitHub Pages; GitHub may log technical data such as your IP address when the page loads.',
		backup: 'Backup',
		backupNote:
			'Download everything this browser stores for Vibe Puzzles as a JSON file, or restore it from such a file. With your player code the file is your sign-in on the server, so keep it private; without it, you can pass it on.',
		export: 'Export backup',
		import: 'Import backup',
		schema: 'File format (JSON Schema)',
		choose: 'Choose what goes into the backup',
		contents: 'Contents',
		games: 'Games',
		part: {
			saves: 'Saved games',
			stats: 'Statistics',
			settings: 'Settings',
			player: 'Player code (your sign-in on the server)'
		},
		entries: 'The backup gets {count} entries.',
		makeLink: 'Link for another device',
		linkTitle: 'Vibe Puzzles backup link',
		linkQr: 'QR code of the backup link',
		linkScan:
			'Scan the code with the other device, or send yourself the link. Opening it there offers to import the backup.',
		linkTooLong:
			'This link is too long for a QR code ({length} characters): send it to yourself, or choose less, such as no saved games.',
		linkPlayer:
			'The link holds your player code, your sign-in on the server: send it only to yourself.',
		shareLink: 'Share link',
		copyLink: 'Copy link',
		linkCopied: 'Copied.',
		linkCopyFailed: 'Could not copy: select the link above and copy it by hand.',
		linkFailed: 'This link cannot be imported: {error}.',
		imported: 'Restored {count} entries. Reloading…',
		merged: 'Merged: {count} entries added or updated. Reloading…',
		mergedNothing: 'This device already has everything in the backup.',
		importFailed: 'This file cannot be restored: {error}.',
		importNoRoom: "There is not enough room in this browser's storage, so nothing was imported.",
		importNoStorage:
			'This browser does not let the page store anything here, so nothing was imported.'
	},
	games: {
		tetroid: {
			tagline: 'Shade one tetromino in every region.',
			rules: [
				'Shade exactly one tetromino (4 connected cells) in each region.',
				'Two identical tetrominoes may not share an edge. Rotated or mirrored ones count as identical.',
				'All shaded cells form one connected area.',
				'No 2×2 block may be fully shaded.'
			],
			notes: ['Often decisive: could everything still connect if the tetromino went here?'],
			toolHint: {
				rotate:
					'Each click on a cell steps it from empty to shaded to cross and back. Right click goes the other way.',
				black: 'Click a cell to shade it, click again to clear it. Right click sets a cross.',
				cross: 'Click a cell to mark it with a cross: it stays unshaded. Click again to remove it.',
				blank: 'Clears every cell you click or drag over.'
			},
			controlsMouse:
				'Click a cell to shade it, right click to place a cross. Drag to paint several cells. Keys 1–4 pick a tool.',
			controlsTouch:
				'Tap a cell to cycle through shaded, cross and empty. Hold a moment, then drag to paint several cells.',
			controlsKeys:
				"Arrow keys or W, A, S, D move a cursor over the cells; Space acts on the cell under it like a click. Hold {mod} and press the arrows to mark every cell on the way, or hold Shift for the right button's mark; letting go sets it. Esc hides the cursor.",
			speech: {
				place: '{place}, region {region}',
				shaded: 'shaded',
				cross: 'cross',
				shape: '{shape} tetromino'
			},
			settingHelp: {
				highlightErrors:
					'Shaded cells turn red when they break a rule: a full 2×2 block, identical tetrominoes side by side, more than four cells in a region, or a group that can no longer join the rest.'
			},
			/** What the hint button says: why tetrominoes are ruled out, then what follows. */
			hints: {
				region:
					'Look at which tetrominoes still fit in the tinted region, given its shape and your marks.',
				sameShape:
					'Rule out tetrominoes that would touch an identical one: everything left in a tinted neighbouring region has that shape.',
				square: 'Rule out tetrominoes that would complete a shaded 2×2 block.',
				neighbour:
					'Rule out tetrominoes that clash with everything left in a tinted neighbouring region: each option there would touch an identical shape or complete a 2×2 block.',
				lookAhead:
					'Rule out tetrominoes that would cut the shaded cells apart: ask whether everything could still connect if the tetromino went there.',
				assumption:
					'No simple rule helps here, so try it out: suppose the tetromino of this region lay on the tinted cells. Play it through and a rule breaks. So it lies elsewhere.',
				shade: 'Every tetromino left in this region covers the highlighted cells: shade them.',
				cross: 'No tetromino left in this region covers the highlighted cells: they stay empty.',
				stuck:
					'No rule decides a cell here. Hard puzzles need case analysis: put a tetromino in the highlighted region in your head and follow it until a rule breaks.'
			},
			tutorial: [
				{
					text: 'Each region with a thick border needs exactly one tetromino: four shaded cells joined along their sides. There are four shapes, I, L, T and S, which may be turned or mirrored. The top-left region is already done: it holds an S, and crosses mark its empty cells. Just look for now: you start shading in step 2.'
				},
				{
					text: 'The region at the top right has exactly four cells, so its tetromino fills it completely.',
					task: 'Shade all four cells of that region.',
					done: 'Done: that tetromino is an L. This works in bigger regions too: a cell that every tetromino still possible there covers is always shaded.'
				},
				{
					text: 'No 2×2 block may be fully shaded. The three marked cells each sit next to three shaded cells of a 2×2 block, so shading them would complete it.',
					task: 'Mark all three cells with a cross: pick the Cross tool (✕) and click or tap them. A cross means the cell stays empty.',
					done: 'Right: these cells stay empty, and you have ruled them out for good.'
				},
				{
					text: 'Next rule: all shaded cells together form one connected group. The top-left group has only one free neighbour left, the marked cell. All others are crossed out. But shaded cells will come at the bottom and on the right too.',
					task: 'Shade the marked cell: it is the only way for the group to reach the rest.',
					done: 'Exactly: without this cell, the top-left group would be locked in.'
				},
				{
					text: 'Only two tetrominoes still fit at the bottom: an I along the bottom row, or an L that goes up one cell on the left. Ask for each: could everything still connect? With the L, the bottom group could only get out through the cell above its right end. But the tetromino in the big region already holds the top-right cell and cannot reach that far.',
					task: 'Shade the tetromino that is left at the bottom.',
					done: 'Right: with the L, the bottom group would be cut off. That is not guessing: you test one placement and see at once that it fails. This deduction often helps when no other rule does.'
				},
				{
					text: 'The last rule: two tetrominoes of the same shape may not touch across a region border. Turned or mirrored ones count as the same shape. The tetromino on the right already touches the L above it, so it is not an L. Cells that break a rule turn red.',
					task: 'Shade the tetromino in the big region on the right.'
				}
			]
		},
		pinwheel: {
			tagline: 'Split the grid into regions that look the same upside down.',
			rules: [
				'Split the grid along its lines into regions with exactly one circle each.',
				'Each region is symmetric around its circle: turned by 180° around it, the region covers itself exactly.',
				'Lines only separate different regions, never two cells of the same one.'
			],
			notes: [],
			tool: { black: 'Line' },
			toolHint: {
				rotate:
					'Each click on an edge steps it from empty to line to cross and back. Right click goes the other way.',
				black: 'Click an edge to draw a line, click again to remove it. Right click sets a cross.',
				cross:
					'Click an edge to mark it with a cross: no line goes there. Click again to remove it.',
				blank: 'Clears every edge you click or drag over.',
				color: 'Colours a cell in the chosen colour. Click a coloured cell to clear it.'
			},
			controlsMouse:
				'Click between dots to draw a line, right click to set a cross, Shift+click to colour a cell. Right click a circle to lock a finished region.',
			controlsTouch:
				'Tap between dots to draw a line. Pick the Colour tool to colour cells. Hold a circle to lock a finished region.',
			controlsKeys:
				'Arrow keys or W, A, S, D move a cursor over the dots. Hold {mod} and press the arrows to draw lines along the way, as with the mouse; letting go sets them. Esc hides the cursor.',
			speech: {
				border: 'Border: {list}',
				circles: 'Circles: {list}',
				locked: 'locked'
			},
			settingHelp: {
				autoSubmit:
					'The puzzle counts as solved as soon as every region is right, drawn with lines or filled in with colours. Off: you press Done yourself, and only the lines count.',
				highlightErrors:
					'An area closed off without a circle turns red, and so does the circle of a closed region that is not symmetric.'
			},
			/** What the hint button says: why a circle's region is ruled out, then what follows. */
			hints: {
				look: 'Look at the tinted cells.',
				centre:
					"A circle's own cells belong to its region, and a cell whose partner across a circle would lie outside the grid cannot belong to that circle's region.",
				marks: 'Your lines keep cells in different regions, and your crosses join cells into one.',
				symmetry:
					"A cell can belong to a circle's region only if its partner across that circle can too.",
				reach:
					'A region is connected: a cell its circle cannot reach through cells that may belong to it is not part of it.',
				assumption:
					'No simple rule helps here, so try it out: suppose the two tinted cells belonged to the region of the circle halfway between them. Play it through and a rule breaks. So neither belongs to that region.',
				line: 'So the cells on either side of the highlighted edges lie in different regions: draw lines there.',
				cross:
					'So the cells on either side of the highlighted edges lie in the same region: no line goes there.',
				stuck:
					'No rule decides an edge here. Hard puzzles need case analysis: try a region for the highlighted cell in your head and follow it until a rule breaks.'
			},
			tutorial: [
				{
					text: 'Pinwheel is about splitting the board into regions. Every circle is the centre of exactly one region, and every region holds exactly one circle. Just look for now: you start drawing in step 3.'
				},
				{
					text: 'The key rule: turn a region by 180° around its circle, and it covers exactly the same cells again. So every cell of a region has a partner straight across the circle, and that partner belongs to the region too.'
				},
				{
					text: 'A circle can sit in the middle of a cell, like the one in the top-left corner. Its region is just that cell: any other cell would need a partner across the circle, and that would lie outside the board.',
					task: 'Draw lines between the dots to close off the top-left cell. The border of the board already counts as a line, so two lines are enough.',
					done: 'Done: one circle, one region.'
				},
				{
					text: 'A circle on an edge sits between two cells, and both belong to its region. The next circle in the top row cannot grow downwards: the partners of those cells would lie above the board.',
					task: 'Close off the two cells of the next circle in the top row.',
					done: 'Right. No line can run through a circle: it would cut the region in two.'
				},
				{
					text: 'A circle on a corner touches four cells, and all four belong to its region. In the top right, those four cells are already the whole region.',
					task: 'Close off the four cells around the circle in the top right.',
					done: 'Three regions done. The next one is a little trickier.'
				},
				{
					text: 'Regions do not have to be rectangles. The symmetry helper finds partners for you: press a circle and drag onto a cell (on a touch screen, hold the circle briefly, then slide). The cell and its partner light up.',
					task: 'The marked cell belongs to the circle in the middle. Find its partner with the helper, then close off the region: four cells in a zigzag.',
					done: 'Exactly: turned around its circle, the zigzag looks the same.'
				},
				{
					text: 'Four regions are left, and two of them are zigzags too. If a closed area turns red, it has no circle. If a circle turns red, its region is not symmetric yet.',
					task: 'Split the rest of the board on your own.'
				}
			]
		},
		sudoku: {
			tagline: 'Fill the grid so that no row, column or box repeats a digit.',
			rules: [
				'Fill every empty cell with a digit from 1 to 9.',
				'Each row, each column and each 3×3 box with a thick border holds every digit exactly once.'
			],
			notes: [
				'Small digits in a cell are notes: the digits you still consider possible there. They do not count for the solution.'
			],
			controlsMouse:
				'Click a cell, then type a digit or use the number pad. Shift+digit adds or removes a note, Space switches between digits and notes. Backspace or 0 erases. Arrow keys move. Prefer to pick the digit first? Turn on "Pick the digit first" in the settings.',
			controlsTouch:
				'Tap a cell, then a digit on the number pad. Pick the Note tool to add or remove small notes instead. ⌫ erases.',
			speech: {
				given: 'given',
				notes: 'notes {list}',
				cage: 'Cage {label}, {count} cells',
				cageOne: 'Cage {label}, one cell'
			},
			settingHelp: {
				hideControls:
					'Hides the Digit and Note buttons; the number pad stays. The tool you used last stays active. Applies to this device only.',
				highlightErrors:
					'A digit that appears twice in a row, column or box turns red. This does not compare with the solution; “Paint wrong digits red” does.'
			},
			/** What the hint button says. With an elimination first, then the digit it leads to. */
			hints: {
				where: {
					box: 'In the tinted box, one of the missing digits fits in only one cell. Which one, and where?',
					row: 'In the tinted row, one of the missing digits fits in only one cell. Which one, and where?',
					column:
						'In the tinted column, one of the missing digits fits in only one cell. Which one, and where?'
				},
				whereNaked:
					'The tinted row, column and box leave only one digit for the cell where they cross. Which one?',
				hidden: {
					box: 'In its box, {digit} fits only in the highlighted cell: the other free cells there see a {digit} in their row or column, or your notes rule it out.',
					row: 'In its row, {digit} fits only in the highlighted cell: the other free cells there see a {digit} in their column or box, or your notes rule it out.',
					column:
						'In its column, {digit} fits only in the highlighted cell: the other free cells there see a {digit} in their row or box, or your notes rule it out.'
				},
				naked:
					'Only {digit} fits in the highlighted cell: its row, column and box hold every other digit, or your notes rule them out.',
				lockedCandidates:
					'Note the candidates first. When a digit fits in a box only in cells of one row (or column), like the tinted ones, it leaves the rest of that row; and the other way round.',
				nakedSubset:
					'Note the candidates first. Two cells of a row, column or box with the same two candidates (or three cells with three), like the tinted ones, take those digits: they leave the other cells there.',
				hiddenSubset:
					'Note the candidates first. Two digits that fit in a row, column or box only in the same two cells (or three in three), like the tinted ones, fill those cells: their other candidates go.',
				then: {
					box: 'Then {digit} fits only in the highlighted cell of its box.',
					row: 'Then {digit} fits only in the highlighted cell of its row.',
					column: 'Then {digit} fits only in the highlighted cell of its column.'
				},
				thenNaked: 'Then only {digit} is left for the highlighted cell.',
				stuck:
					'None of the usual techniques finds a digit here. Start with the highlighted cell: it has the fewest candidates.'
			},
			modes: {
				calc: {
					setting: {
						highlightLines: 'Highlight row and column'
					},
					settingHelp: {
						highlightErrors:
							'A digit that appears twice in a row or column turns red, and so does the label of a full cage whose digits miss its result. This does not compare with the solution.',
						autoNotes:
							'Every empty cell without notes gets the digits that its row and column still allow. The cages are up to you.',
						autoRemoveNotes:
							'A new digit disappears from the notes in its row and column. A digit that repeats there, or a full cage that misses its result, is likely a typo, so the notes stay.',
						highlightLines: 'Tints the row and column of the selected cell.'
					},
					rules: [
						'Calcudoku ("Math Sudoku"): fill every cell with a digit from 1 to the grid size. Each row and each column holds every digit exactly once; there are no boxes.',
						'Each cage with a thick border shows a result, then an operation. Its digits must give that result: "12+" adds up to 12, "60×" multiplies to 60.',
						'"1−" and "5÷" cages have two cells: the larger digit minus or divided by the smaller one gives the result, e.g. 7 − 6 = 1 or 5 ÷ 1 = 5.',
						'A cage with just a number holds that digit. Digits may repeat inside a cage, but never in a row or column.'
					],
					/** Hint texts for Calcudoku; the conclusions come from `games.sudoku.hints`. */
					hints: {
						hidden: {
							row: 'In its row, {digit} fits only in the highlighted cell: the other free cells there see a {digit} in their column, or your notes rule it out.',
							column:
								'In its column, {digit} fits only in the highlighted cell: the other free cells there see a {digit} in their row, or your notes rule it out.'
						},
						whereNaked:
							'The tinted row and column leave only one digit for the cell where they cross. Which one?',
						naked:
							'Only {digit} fits in the highlighted cell: its row and column hold every other digit, or your notes rule them out.',
						cage: "Work out which digits can give each tinted cage's result with its operation; digits in one row or column must differ.",
						cageGiven: 'A cage with just a number, like the tinted "{cage}", holds that digit.',
						cageOne:
							'Work out which digits the tinted cage "{cage}" can hold: they must give its result with its operation, and differ within a row or column.',
						nakedPair:
							'Note the candidates first. Two cells of a row or column with the same two candidates, like the tinted ones, take those digits: they leave the other cells there.'
					},
					tutorial: [
						{
							text: 'Calcudoku is a Sudoku without boxes: each row and each column holds the digits 1 to 4 exactly once. Instead of given digits, the grid has cages, groups of cells with a thick border. Just look for now: you start filling in step 3.'
						},
						{
							text: 'The label in a cage\'s corner is a result and an operation. The digits in the cage must give that result: "7+" means they add up to 7, "18×" (marked) that they multiply to 18. In a "3−" or "2÷" cage, the larger of its two digits minus or divided by the smaller one gives the result.'
						},
						{
							text: 'A cage with one cell and just a number holds that digit. That is your free start.',
							task: 'Enter the digit of the cell at the top right: select the cell, then tap the digit on the number pad or type it.',
							done: 'Done: one cell, one digit.'
						},
						{
							text: 'The "3−" cage below it needs two digits that differ by 3. From 1 to 4, only 4 and 1 do. Which goes where? The right column already has its 4.',
							task: 'Fill in the "3−" cage.',
							done: 'Right: the 1 goes on the right, because that column already has a 4.'
						},
						{
							text: 'The "7+" cage on the left of the third row needs 3 and 4, but nothing tells you the order yet. That is what notes are for: small digits that keep both options open.',
							task: 'Pick the Note tool (✎) and note 3 and 4 in both cells of the "7+" cage.',
							done: 'Good: the order will come out later.'
						},
						{
							text: 'Digits may repeat inside a cage, as long as they sit in different rows and columns: "18×" is 2 × 3 × 3. Repeated digits in a row or column turn red, and so does the label of a full cage that misses its result.',
							task: 'Fill in all the other cells on your own.'
						}
					]
				}
			},
			pad: 'Number pad',
			erase: 'Erase',
			left: '{count} left',
			tutorial: [
				{
					text: 'This small Sudoku uses the digits 1 to 4. Each row, each column and each 2×2 box with a thick border (like the marked one) holds every digit exactly once. Just look for now: you start filling in step 2.'
				},
				{
					text: 'Start where little is missing. The top row already has 1, 2 and 4, so its empty cell can only be the one digit left.',
					task: 'Fill the empty cell of the top row: select it, then tap the digit on the number pad or type it.',
					done: 'Right: a 3. When you select a cell, its row, column and box light up to help you look.'
				},
				{
					text: 'Boxes and columns work the same way. The top-left box has 1, 2 and 3, so its empty cell takes the missing digit.',
					task: 'Fill the empty cell of the top-left box.',
					done: 'Exactly: the box needed its 4.'
				},
				{
					text: 'Often no row, column or box lacks just one digit. Then turn the question round: where can a digit go? The marked box at the bottom right still needs a 1. The 1 in the third row and the 1 in the third column rule out three of its cells.',
					task: 'Put the 1 in the one cell of that box where it fits.',
					done: 'Right: the only place left. Most steps in real puzzles work like this, and the hint asks the same question.'
				},
				{
					text: 'Five cells are left. For each, check its row, column and box, or ask where a digit can go. Not sure yet? The Note tool (✎) jots down small digits as reminders. Repeated digits turn red.',
					task: 'Fill in the last five cells on your own.'
				}
			]
		},
		loop: {
			tagline: 'Draw one closed loop around the numbers.',
			rules: [
				'Draw lines between neighbouring dots to make a single closed loop.',
				'The loop never crosses or touches itself and has no loose ends.',
				'A number tells how many of the four sides of its cell the loop runs along. Cells without a number can have any count.'
			],
			notes: [
				'Often decisive: the two cells at a line lie on different sides of the loop, the two at a cross on the same side.'
			],
			tool: { black: 'Line' },
			toolHint: {
				rotate:
					'Each click on an edge steps it from empty to line to cross and back. Right click goes the other way.',
				black: 'Click an edge to draw a line, click again to remove it. Right click sets a cross.',
				cross:
					'Click an edge to mark it with a cross: the loop does not go there. Click again to remove it.',
				blank: 'Clears every edge you click or drag over.'
			},
			controlsMouse:
				'Click between two dots to draw a line, or drag along the dots to draw several. Right click sets a cross.',
			controlsTouch:
				'Tap between two dots to draw a line, or hold and drag along the dots to draw several. Pick the Cross tool to mark edges the loop avoids.',
			controlsKeys:
				'Arrow keys or W, A, S, D move a cursor over the dots. Hold {mod} and press the arrows to draw lines along the way, as with the mouse; letting go sets them. Esc hides the cursor.',
			speech: {
				numbers: 'Numbers: {list}'
			},
			settingHelp: {
				highlightErrors:
					'A dot turns red where the line branches or gets stuck, a number when it has too many lines or crosses. Once the loop is closed, numbers still missing lines turn red too.'
			},
			/** What the hint button says: where to look and which rule applies, then what follows. */
			hints: {
				clueLook: 'Count the lines and crosses around the tinted {clue}.',
				clueZero: 'A 0 has no line on any side: cross the highlighted edges.',
				clueFull: 'It already has as many lines as its number: its other sides stay empty.',
				clueFill:
					'Its free sides are just enough for its number: the loop runs along all of them. Draw the lines.',
				dotLook: 'Look at the tinted dot: the loop passes a dot with two lines or none.',
				dotFull: 'Two lines already meet there, so no other line touches it: cross the rest.',
				dotOn:
					'One line reaches it, and only one way is left for it to go on: draw the line there.',
				dotEnd:
					'No line reaches it, and only one edge is left: a line there would end at the dot. Cross it.',
				loopLook: 'Follow the tinted line: its two ends are only one edge apart.',
				loop: 'Joining them would close a loop, but there is only one loop, and it still has to pass the other lines and numbers. Cross the highlighted edge.',
				cornerLook:
					'Look at the tinted {clue} and the dots at its corners: every dot ends up with two lines or none, never one or three.',
				cornerLine:
					'Try the ways to draw the sides of the {clue}: in every way that fits its number and its corners, the highlighted edges have a line. Draw them.',
				cornerCross:
					'Try the ways to draw the sides of the {clue}: in every way that fits its number and its corners, the highlighted edges stay empty. Cross them.',
				pairLook:
					'Look at the two tinted numbers together, and at the dot they share: every dot ends up with two lines or none.',
				pairLine:
					'Try the ways to draw the sides of both numbers: in every way that fits both counts and lets each dot have two lines or none, the highlighted edges have a line. Draw them.',
				pairCross:
					'Try the ways to draw the sides of both numbers: in every way that fits both counts and lets each dot have two lines or none, the highlighted edges stay empty. Cross them.',
				sidesLook:
					'Think inside and outside: every cell lies inside the loop or outside it, and beyond the grid is outside. Crossing a line switches sides, crossing a cross does not.',
				sidesSame:
					'Walk along the tinted cells over your lines and crosses: you switch sides an even number of times, so the two cells by the highlighted edge lie on the same side. No line goes between them.',
				sidesOther:
					'Walk along the tinted cells over your lines and crosses: you switch sides an odd number of times, so the two cells by the highlighted edge lie on different sides. A line goes between them.',
				blockLook:
					'Look at the tinted 2×2 block: its numbers keep their counts, and every dot ends up with two lines or none.',
				blockLine:
					'Try the ways to draw the edges of the block: in every way that fits, the highlighted edges have a line. Draw them.',
				blockCross:
					'Try the ways to draw the edges of the block: in every way that fits, the highlighted edges stay empty. Cross them.',
				splitLook:
					'Think inside and outside around the tinted {clue}: a number counts its neighbours on the other side of the loop, and beyond the grid is outside.',
				splitTwoLook:
					'Think inside and outside around the tinted 2: it counts its neighbours on the other side of the loop, so two of them lie inside and two outside. Beyond the grid is outside.',
				splitLine:
					'Walk along the tinted cells over your lines and crosses: over a line you switch sides, over a cross you do not. Then try the ways to put the {clue} and its neighbours inside or outside: in every way that fits its number and those walks, the two cells by the highlighted edge lie on different sides. A line goes between them.',
				splitCross:
					'Walk along the tinted cells over your lines and crosses: over a line you switch sides, over a cross you do not. Then try the ways to put the {clue} and its neighbours inside or outside: in every way that fits its number and those walks, the two cells by the highlighted edge lie on the same side. No line goes between them.',
				splitPairLook:
					'Think inside and outside around the two tinted numbers: a number counts its neighbours on the other side of the loop (so a 2 has two neighbours inside and two outside), and beyond the grid is outside.',
				splitPairLine:
					'Walk along the tinted cells over your lines and crosses: over a line you switch sides, over a cross you do not. Then try the ways to put both numbers and their neighbours inside or outside: in every way that fits both numbers and those walks, the two cells by the highlighted edge lie on different sides. A line goes between them.',
				splitPairCross:
					'Walk along the tinted cells over your lines and crosses: over a line you switch sides, over a cross you do not. Then try the ways to put both numbers and their neighbours inside or outside: in every way that fits both numbers and those walks, the two cells by the highlighted edge lie on the same side. No line goes between them.',
				assumeLook: 'No simple rule helps here: try out an edge by the tinted cells in your head.',
				assumeLine:
					'No simple rule helps here, so try it out: suppose the highlighted edge had a line, and follow the rules from there.',
				assumeCross:
					'No simple rule helps here, so try it out: suppose the highlighted edge stayed empty, and follow the rules from there.',
				breaksClue: 'The tinted number ends up with the wrong number of lines.',
				breaksDot: 'A dot by the tint ends up with one line or three.',
				breaksLoop: 'The lines close a loop too early, or can no longer form one.',
				breaksSides: 'Some cells would have to lie inside and outside the loop at once.',
				/** Crosses a line rests on that the player has not set yet: why they stay empty, per kind. */
				emptyZero: 'The tinted sides of the 0 stay empty.',
				emptyFull: 'The tinted number has all its lines: its tinted sides stay empty.',
				emptyDotFull: 'Two lines meet at the tinted dot: its tinted edges stay empty.',
				emptyDotEnd:
					'A line on the tinted edge would end at a dot with no other way out: it stays empty.',
				emptyLoop: 'A line on the tinted edge would close a loop too early: it stays empty.',
				emptyWindow:
					'No way to draw the sides of the tinted numbers that fits their counts and dots puts a line on the tinted edges by them.',
				emptySides:
					'The cells by the tinted edge lie on the same side of the loop: it stays empty.',
				emptySplit:
					'Inside and outside around the tinted numbers put the cells by the tinted edge on the same side: it stays empty.',
				/** What a tried edge leads to, by its mark: the opposite of what was supposed. */
				thenLine: 'So the loop must run there: draw the line.',
				thenCross: 'So no line goes there: cross it.',
				stuck:
					'No rule decides an edge here. Try a line on the highlighted edge in your head and follow it until a rule breaks.'
			},
			tutorial: [
				{
					text: 'Loop is about one closed loop. You draw it between neighbouring dots, without branches or loose ends. A number tells how many of the four sides of its cell the loop runs along; cells without a number can have any count. Just look for now: you start drawing in step 2.'
				},
				{
					text: 'Start with the 0: the loop runs along none of its sides. A cross marks an edge where no line goes.',
					task: 'Pick the Cross tool (✕) and cross all four sides of the 0. With a mouse, a right click sets a cross too.',
					done: 'Done. Crosses are not part of the loop, but they show at a glance where it cannot go.'
				},
				{
					text: 'A 3 has the loop on three of its four sides. Each of these 3s shares a side with the 0, and that side has a cross. So the loop runs along all three other sides.',
					task: 'Pick the Line tool (╱) again and draw the free sides of the three 3s. Drag along the dots to draw several lines at once.',
					done: 'Right. A number turns grey once it has all its lines. Below the 0, the lines of the 3s already join up.'
				},
				{
					text: 'The loop passes through a dot or misses it: every dot ends up with two lines or none, never one or three. At each marked dot, a line ends, and crosses block every way on but one.',
					task: 'Continue the line at both marked dots.',
					done: 'Exactly: where a line has only one way on, it goes there.'
				},
				{
					text: 'Now the two ends of the line are neighbours. A line between them would close the loop around these few cells only, but the numbers further down still need their lines. There is just one loop, so it must not close early.',
					task: 'Cross the edge between the two ends.',
					done: 'Right. Now each end has only one way on again, along the border.'
				},
				{
					text: 'The rest is yours, with the same three ideas: count the lines at each number, give every dot two lines or none, and close the loop only at the very end. A dot turns red where the line branches or gets stuck.',
					task: 'Finish the loop on your own.'
				}
			]
		},
		pipes: {
			tagline: 'Turn the tiles until all pipes form one network.',
			rules: [
				'Turn the tiles until all pipes join into one network. Tiles only turn, they never move.',
				'No pipe ends loose: each one meets a pipe of the tile next to it, and none leads off the board.',
				'The network has no loops.',
				'On a board with wrap, opposite edges touch: a pipe that leaves on one side comes back in on the other.'
			],
			notes: [
				'Water fills every pipe joined to the source in the middle. Lock a tile once you are sure of it: it stays put, and hints build on it.',
				'Notes help you think it through: with the Note tool, put an = on the side between two tiles where a pipe must join them, or an x where none may pass. Notes stay put while the tiles turn.'
			],
			toolHint: {
				turn: 'Click a tile to turn it a quarter clockwise, Shift+click to turn it back. Right click locks it.',
				lock: 'Click a tile to lock it, so that it cannot turn by accident, and again to unlock it. Drag to lock several.',
				note: 'Click near a side of a tile to note it: a left click sets = (a pipe joins the two tiles there), a right click x (no pipe). Click again to clear it. Drag from tile to tile to set = on the sides in between.'
			},
			controlsMouse:
				'Click a tile to turn it clockwise, Shift+click to turn it back. Right click locks or unlocks a tile; drag with the right button to lock several. With the Note tool, a click near a side of a tile notes it =, a right click x; dragging notes = from tile to tile.',
			controlsTouch:
				'Tap a tile to turn it clockwise. Hold a tile to lock or unlock it, or pick the Lock tool and tap or drag. With the Note tool, tap near a side of a tile for =, hold it for x, or drag from tile to tile for =.',
			controlsKeys:
				'Arrow keys or W, A, S, D move a cursor over the tiles. Space turns the tile under it clockwise (with the Lock tool: locks it), Shift+Space turns it back, L locks or unlocks it. Hold {mod} and press the arrows to lock every tile on the way; letting go sets them. With the Note tool, {mod} with the arrows notes = on the sides on the way instead, and Shift with the arrows x. Esc hides the cursor.',
			speech: {
				tile: '{kind}, open {list}',
				end: 'end',
				straight: 'straight',
				corner: 'corner',
				tee: 'T piece',
				source: 'source',
				water: 'water',
				locked: 'locked',
				joins: 'noted open {list}',
				crosses: 'noted closed {list}',
				unfit: 'does not fit its notes'
			},
			settingHelp: {
				highlightErrors:
					'Pipes turn red where they surely break a rule: a pipe that leads off the board, a loop, a group of joined tiles without a loose end, or a pipe between two locked tiles that meets a closed side.'
			},
			/** What the hint button says: where to look and which rule applies, then the turn. */
			hints: {
				mistake:
					'The highlighted locked tiles lie wrong. They stay highlighted until you unlock or turn them.',
				mistakeMarks:
					'The highlighted notes are wrong: in the solution, a pipe crosses an x there, or none crosses an =. They stay highlighted until you change them.',
				mistakeBoth:
					'The highlighted locked tiles lie wrong, and the highlighted notes are wrong too. They stay highlighted until you change them.',
				edgeLook: 'Look at the tinted tile at the edge of the board: no pipe may lead off it.',
				edge: 'Only one way of turning it keeps all its pipes on the board.',
				fitLook:
					'Look at the tinted tiles: a pipe needs a pipe on the other side, and a closed side takes none.',
				fit: 'The locked tiles around the highlighted tile, and the edge of the board, leave it only one way to lie.',
				loopLook: 'Look at the tinted pipes: they already join up through the locked tiles.',
				loop: 'Any other way of turning the highlighted tile would join them a second time and close a loop.',
				closedLook:
					'Look at the tinted pipes and count their loose ends: every group of joined tiles needs a way out to the rest.',
				closed:
					'Any other way of turning the highlighted tile would close off a group without a loose end, cut off from the rest of the network.',
				chainLook:
					'Look at the tinted tiles: even before they are locked, the edge, the locked tiles and the rules settle some of their sides.',
				chain: 'Taken together, they leave the highlighted tile only one way to lie.',
				turn0: 'It already lies right: lock it.',
				turn1: 'Turn it a quarter clockwise and lock it.',
				turn2: 'Turn it half round and lock it.',
				turn3: 'Turn it a quarter anticlockwise and lock it.',
				stuck:
					'No rule decides a tile here. Try a way for the highlighted tile in your head and follow it until a rule breaks.'
			},
			tutorial: [
				{
					text: 'Pipes is about one network of pipes. Each tile holds a piece of pipe: an end, a straight, a corner or a T. Tiles cannot move, they only turn. The red dot in the middle is the source: water fills every pipe joined to it. Just look for now: you start turning in step 2.'
				},
				{
					text: 'No pipe may lead off the board. The corner piece at the top left points off it on two sides, shown in red. In a corner of the board, a corner piece fits only one way: leading right and down.',
					task: 'Turn the marked tile until its pipe leads right and down: click or tap it. Each click turns it a quarter clockwise.',
					done: 'Done: it joins the pipe next to it, and the water flows in.'
				},
				{
					text: 'Once you are sure how a tile lies, lock it: it cannot turn by accident any more, and its grey background shows that it is settled.',
					task: 'Lock the corner tile: right click it, hold it on a touch screen, or pick the Lock tool (▣) and click it.',
					done: 'Locked. A locked tile only shakes when you click it. Unlock it the way you locked it.'
				},
				{
					text: 'Pipes join where two tiles open towards each other. The locked corner leads a pipe down into the marked tile, so that tile has to open up to meet it. Otherwise the pipe would end loose.',
					task: 'Turn the marked tile so that its pipe leads up into the corner.',
					done: 'Right: a pipe always needs a pipe on the other side.'
				},
				{
					text: 'The end in the top right corner can point left or down. Pointing left, it would meet the end next to it. If that one pointed back, the two would form a tiny network of their own, cut off from the rest; if not, the pipe would end loose.',
					task: 'Turn the marked end so that it points down.',
					done: 'Exactly: two ends never face each other.'
				},
				{
					text: 'The rest is yours. All tiles form one network: no loose ends, and no loops either. The water shows which tiles are already joined to the source.',
					task: 'Turn the remaining tiles until water fills every pipe.'
				}
			]
		},
		bridges: {
			/** The game's name, which follows the language. */
			name: 'Bridges',
			tagline: 'Join all islands with bridges, as many as each number says.',
			rules: [
				'Build bridges between the islands so that all of them join into one group.',
				'A bridge runs straight across or up and down from island to island, over water only. It never crosses another bridge or an island.',
				'Two islands take one or two bridges between them, no more.',
				'The number on an island says how many bridges end there.'
			],
			notes: [
				'Cross out a link where no bridge goes: a right click, or holding it on a touch screen, sets an x. Hints build on your bridges and crosses.'
			],
			toolHint: {
				bridge:
					'Click between two islands, or drag from one to the other, to build a bridge; again for a second one, and a third click takes both away. Right click crosses the link out.',
				cross:
					'Click between two islands to cross the link out: no bridge goes there. Click again to clear the cross.'
			},
			controlsMouse:
				'Click between two islands, or drag from one island towards another, to build a bridge. Click again for a double bridge; a third click removes them. Right click sets a cross where no bridge goes. Dragging over several islands in a row builds a bridge between each pair.',
			controlsTouch:
				'Tap between two islands, or drag from one towards another, to build a bridge; tap again for a double bridge, a third tap removes them. Hold a link to cross it out, or pick the Cross tool.',
			controlsKeys:
				'Arrow keys or W, A, S, D move a cursor over the cells. Space on the water between two islands builds a bridge there (then a second one, then none), Shift+Space crosses it out. Hold {mod} and press the arrows to build bridges along the way, or Shift with the arrows for crosses; letting go sets them. Esc hides the cursor.',
			speech: {
				island: 'island {clue}',
				bridges: 'Bridges: {list}',
				crosses: 'Crossed out: {list}',
				water: 'water',
				single: 'a bridge {way}',
				double: 'a double bridge {way}',
				none: 'crossed out {way}',
				across: 'across',
				down: 'up and down'
			},
			settingHelp: {
				highlightErrors:
					'An island turns red when it has more bridges than its number, when it can no longer get enough, or when it belongs to a group with all its bridges that is cut off from the other islands.'
			},
			/** What the hint button says: where to look and which rule applies, then the bridges. */
			hints: {
				mistake:
					'The highlighted bridges or crosses do not match the solution: fewer bridges go there, or a bridge goes across the cross. They stay highlighted until you change them.',
				needLook:
					'Look at the tinted island: count the bridges it still needs, and how many its neighbours can still take.',
				needAll:
					'It needs exactly as many bridges as its links can still hold, so it takes all of them.',
				need: 'Even if every other link held as many bridges as it can, the island would still be short.',
				connectLook: 'Look at the tinted islands: like all islands, they have to join the rest.',
				connect:
					'Only the highlighted link still leads from them to the other islands, so it takes a bridge.',
				comboLook:
					'Look at the tinted island and the groups around it: think through the ways to give it its bridges.',
				combo:
					'Every way that does not close off a group with all its bridges from the rest uses the highlighted link.',
				assumeLook: 'No simple rule helps here: try out the tinted link in your head.',
				assumeNone: 'Suppose the highlighted link had no bridge, and follow the rules from there.',
				assumeOne:
					'Suppose the highlighted link had only one bridge, and follow the rules from there.',
				breaksCount: 'An island can no longer get as many bridges as its number says.',
				breaksClosed:
					'A group of islands gets all its bridges and closes itself off from the rest.',
				breaksCut: 'Some islands can no longer reach the others.',
				breaksCross: 'Two bridges would have to cross.',
				then1: 'So build a bridge on the highlighted link.',
				then1Each: 'So build a bridge on each highlighted link.',
				then2: 'So the highlighted link takes two bridges: make it a double bridge.',
				then2Each: 'So each highlighted link takes two bridges: make them double bridges.',
				/** Why links the step rests on take fewer bridges, where the player has not crossed them. */
				emptyBlocked: 'A bridge crosses the tinted link: it can take none.',
				emptyFull: 'The tinted island already has all its bridges: no more go to it.',
				singleFull:
					'The tinted island already has all its bridges: the link to it keeps its one bridge.',
				singleCapacity:
					'The tinted island needs only one more bridge: the link to it takes at most one.',
				emptyIsolation:
					'A bridge on the tinted link would join the tinted islands into a group with all its bridges, cut off from the rest: it stays empty.',
				singleIsolation:
					'A double bridge on the tinted link would join the tinted islands into a group with all its bridges, cut off from the rest: it takes one bridge at most.',
				stuck:
					'No rule decides a link here. Try a bridge on the highlighted link in your head and follow it until a rule breaks.'
			}
		},
		pixels: {
			/** The game's name, which follows the language. */
			name: 'Pixels',
			tagline: 'Fill the cells that the numbers ask for, and a picture appears.',
			rules: [
				'The numbers beside a row and above a column are the blocks of filled cells in it, in order: "3 1" means a block of three filled cells, then a single one.',
				'Between two blocks of a line lies at least one empty cell. A 0 means the line stays empty.',
				'Fill the cells so that every row and every column shows its blocks.'
			],
			notes: [
				'Cross out cells that stay empty: they help as much as filled ones. Hints build on your filled cells and crosses.'
			],
			tool: { black: 'Fill' },
			toolHint: {
				black:
					'Click a cell to fill it, click again to clear it; drag along a row or column to fill several. Right click sets a cross.',
				cross: 'Click a cell to cross it out: it stays empty. Click again to remove the cross.',
				rotate:
					'Each tap or click steps a cell from empty to filled to cross and back. Drag along a row or column to do the same to every cell on the way.'
			},
			controlsMouse:
				'Click a cell to fill it, right click to cross it out. Drag along a row or a column to mark several cells at once: the drag sets the mark of its first cell on every cell that looked like it, and a badge counts the cells.',
			controlsTouch:
				'Tap a cell to step it from filled to cross to empty, or pick Fill or Cross. Hold a moment, then drag along a row or a column to mark several cells.',
			controlsKeys:
				'Arrow keys or W, A, S, D move a cursor over the cells; Space fills the cell under it or clears it, Shift+Space crosses it out. Hold {mod} and press the arrows to fill the cells on the way, or Shift with the arrows for crosses; letting go sets them. Esc hides the cursor.',
			speech: {
				filled: 'filled',
				cross: 'crossed out',
				row: 'Row: {clue}',
				column: 'Column: {clue}'
			},
			setting: {
				highlightLines: 'Highlight row and column'
			},
			settingHelp: {
				highlightErrors:
					'The numbers of a line turn red when its filled cells and crosses no longer leave room for its blocks: too many filled cells, a block too long, or too little space.',
				highlightLines:
					'Tints the row and the column of the cell under the mouse or the cursor, with their numbers, so long lines are easy to follow.'
			},
			/** What the hint button says: where to look and which rule applies, then the cells. */
			hints: {
				mistake:
					'The highlighted cells do not match the solution: a filled one stays empty, or a crossed one is filled. They stay highlighted until you change them.',
				lookRow: 'Look at row {n}, with the numbers {clue}.',
				lookCol: 'Look at column {n}, with the numbers {clue}.',
				lookRow1: 'Look at row {n}, with the number {clue}.',
				lookCol1: 'Look at column {n}, with the number {clue}.',
				overlapLook:
					'Slide its blocks as far as they go to one end, then to the other, keeping to your marks.',
				overlap: 'The block of {len} covers the highlighted cells both ways.',
				overlapMany: 'Each highlighted cell is covered by the same block both ways.',
				reachLook:
					'Slide its blocks as far as they go to one end, then to the other, keeping to your marks.',
				overlapLook1:
					'Slide its block as far as it goes to one end, then to the other, keeping to your marks.',
				reachLook1:
					'Slide its block as far as it goes to one end, then to the other, keeping to your marks.',
				reach: 'No block reaches the highlighted cells, whichever way it slides.',
				doneLook: 'Compare its filled cells with its numbers.',
				done: 'Its filled cells already make all its blocks, so its other cells stay empty.',
				zeroLook: 'Its 0 says that it has no blocks.',
				zero: 'None of its cells is filled.',
				lineLook: 'Think through the ways its blocks can lie that fit your marks.',
				lineLook1: 'Think through the places its block can take that fit your marks.',
				lineFill: 'Every one of them fills the highlighted cells.',
				lineCross: 'None of them fills the highlighted cells.',
				assumeLook:
					'No row or column decides a cell on its own any more: try out the tinted cell in your head.',
				assumeFilledRow:
					'Suppose the highlighted cell were filled, and let the rows and columns follow from it: row {n} could no longer take its blocks.',
				assumeFilledCol:
					'Suppose the highlighted cell were filled, and let the rows and columns follow from it: column {n} could no longer take its blocks.',
				assumeEmptyRow:
					'Suppose the highlighted cell stayed empty, and let the rows and columns follow from it: row {n} could no longer take its blocks.',
				assumeEmptyCol:
					'Suppose the highlighted cell stayed empty, and let the rows and columns follow from it: column {n} could no longer take its blocks.',
				thenFill: 'So fill the highlighted cells.',
				thenFill1: 'So fill the highlighted cell.',
				thenCross: 'So the highlighted cells stay empty: cross them out.',
				thenCross1: 'So the highlighted cell stays empty: cross it out.',
				stuck:
					'No rule decides a cell here. Try filling the highlighted cell in your head and follow the rows and columns until one breaks.'
			}
		},
		stars: {
			/** The game's name, which follows the language. */
			name: 'Stars',
			tagline: 'Place stars: the same number in every row, column and region, and no two touching.',
			rules: [
				'Put stars into the grid so that every row, every column and every region (the areas inside the thick lines) holds the same number of them: one on boards up to 8×8, two on 10×10 and three on 14×14. The stars next to the size say how many.',
				'No two stars touch, not even at a corner.',
				'Cross out the cells that hold no star: the cells around a star, the rest of a row, column or region with all its stars, and every cell that cannot take one.'
			],
			notes: [
				'By default the cells around a star are crossed out for you, with small dots; the settings can also cross out the rest of a finished row, column or region. Hints build on your stars and crosses.'
			],
			tool: { black: 'Star' },
			toolHint: {
				black:
					'Click a cell to put a star in it, click again to take it away. Drag over cells, or right click, to cross them out.',
				cross:
					'Click a cell to cross it out: it holds no star. Click again to remove the cross; drag to cross out several cells.',
				rotate:
					'Each tap or click steps a cell from empty to star to cross and back. Drag over empty cells to cross them out, or from a cross to clear crosses.'
			},
			controlsMouse:
				'Click a cell to put a star in it, right click to cross it out. Drag over empty cells to cross them all out; a drag from a cross clears the crosses on its way.',
			controlsTouch:
				'Tap a cell to step it from star to cross to empty, or pick Star or Cross. Hold a moment, then drag to cross out several cells.',
			controlsKeys:
				'Arrow keys or W, A, S, D move a cursor over the cells; Space puts a star under it or takes it away, Shift+Space crosses the cell out. Hold Shift or {mod} and press the arrows to cross out the cells on the way; letting go sets them. Esc hides the cursor.',
			speech: {
				star: 'star',
				cross: 'crossed out',
				count: '{placed} of {stars} stars',
				row: 'Row: {stars}',
				column: 'Column: {stars}',
				region: 'Region: {stars}'
			},
			settingHelp: {
				highlightErrors:
					'Tints a row, column or region in red when it has more stars than it takes, or too few cells left for the stars it still needs, and paints stars red that touch another one.'
			},
			/** What the hint button says: where to look and which rule applies, then the cells. */
			hints: {
				mistake:
					'The highlighted cells do not match the solution: a star where none goes, or a cross where a star goes. They stay highlighted until you change them.',
				lookRow: 'Look at row {n}.',
				lookCol: 'Look at column {n}.',
				lookRegion: 'Look at the tinted region.',
				aroundLook: 'Look at the tinted star: no two stars touch, not even at a corner.',
				around: 'So none of the cells around it holds a star.',
				fullLook: 'Count its stars.',
				full: 'It has all its stars, so its other cells hold none.',
				fillLook: 'Count the cells it has left for its stars.',
				fill: 'It has just as many cells left as it still needs stars: each of them holds one.',
				fill1: 'Only one cell is left for its last star.',
				placeLook: 'Think through the places its missing stars can take.',
				placeLook1: 'Think through the places its last star can take.',
				confinedRow:
					'Wherever they go, they give row {m} all the stars it still needs. So the rest of row {m} holds none.',
				confinedRow1:
					'Wherever it goes, it is the star that row {m} still needs. So the rest of row {m} holds none.',
				confinedCol:
					'Wherever they go, they give column {m} all the stars it still needs. So the rest of column {m} holds none.',
				confinedCol1:
					'Wherever it goes, it is the star that column {m} still needs. So the rest of column {m} holds none.',
				confinedRegion:
					'Wherever they go, they give the region of the highlighted cells all the stars it still needs. So the rest of that region holds none.',
				confinedRegion1:
					'Wherever it goes, it is the star that the region of the highlighted cells still needs. So the rest of that region holds none.',
				touched: 'Wherever they go, one of them touches each highlighted cell.',
				touched1: 'Wherever it goes, it touches the highlighted cells.',
				always: 'Every way to place them without two touching uses the highlighted cells.',
				never: 'A star there would leave no room for the others without two touching.',
				bandLookRows: 'Look at rows {from} to {to} and the tinted regions.',
				bandLookRows1: 'Look at row {from} and the tinted regions.',
				bandLookCols: 'Look at columns {from} to {to} and the tinted regions.',
				bandLookCols1: 'Look at column {from} and the tinted regions.',
				bandWithin:
					'The tinted regions lie inside these lines, as many regions as lines, so their stars are all the stars these lines take. The rest of these lines holds none.',
				bandReach:
					'Only the tinted regions reach into these lines, as many regions as lines, so these lines take all of their stars. The rest of these regions holds none.',
				assumeLook:
					'No rule decides a cell on its own any more: try out the tinted cell in your head.',
				assumeStarRow:
					'Suppose the highlighted cell held a star, and follow the rules from there: row {m} could no longer get its stars.',
				assumeStarCol:
					'Suppose the highlighted cell held a star, and follow the rules from there: column {m} could no longer get its stars.',
				assumeStarRegion:
					'Suppose the highlighted cell held a star, and follow the rules from there: the tinted region could no longer get its stars.',
				assumeStarTouch:
					'Suppose the highlighted cell held a star, and follow the rules from there: two stars would have to touch.',
				assumeStarBand:
					'Suppose the highlighted cell held a star, and follow the rules from there: some rows or columns could no longer get their stars from the regions in them.',
				assumeEmptyRow:
					'Suppose the highlighted cell held no star, and follow the rules from there: row {m} could no longer get its stars.',
				assumeEmptyCol:
					'Suppose the highlighted cell held no star, and follow the rules from there: column {m} could no longer get its stars.',
				assumeEmptyRegion:
					'Suppose the highlighted cell held no star, and follow the rules from there: the tinted region could no longer get its stars.',
				assumeEmptyTouch:
					'Suppose the highlighted cell held no star, and follow the rules from there: two stars would have to touch.',
				assumeEmptyBand:
					'Suppose the highlighted cell held no star, and follow the rules from there: some rows or columns could no longer get their stars from the regions in them.',
				thenStar: 'So put a star on each highlighted cell.',
				thenStar1: 'So put a star on the highlighted cell.',
				thenCross: 'So the highlighted cells hold no star: cross them out.',
				thenCross1: 'So the highlighted cell holds no star: cross it out.',
				stuck:
					'No rule decides a cell here. Try a star on the highlighted cell in your head and follow the rules until one breaks.'
			}
		}
	}
};

export default en;

type Widen<T> = T extends string
	? string
	: T extends readonly string[]
		? string[]
		: { [K in keyof T]: Widen<T[K]> };

export type Dictionary = Widen<typeof en>;
