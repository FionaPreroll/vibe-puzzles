import type { GameLogic } from '../core/types';
import { bridgesLogic } from './bridges/logic';
import { loopLogic } from './loop/logic';
import { pinwheelLogic } from './pinwheel/logic';
import { pipesLogic } from './pipes/logic';
import { pixelsLogic } from './pixels/logic';
import { starsLogic } from './stars/logic';
import { sudokuLogic } from './sudoku/logic';
import { tetroidLogic } from './tetroid/logic';

/** Game logic by id. Shared by the client, the generator worker and the optional server. */
export const GAME_LOGIC: Record<string, GameLogic> = {
	tetroid: tetroidLogic,
	pinwheel: pinwheelLogic,
	sudoku: sudokuLogic,
	loop: loopLogic,
	pipes: pipesLogic,
	bridges: bridgesLogic,
	pixels: pixelsLogic,
	stars: starsLogic
};

/** The logic of a game ID from outside the app (a request, a stored key); never `Object`'s own. */
export function gameLogic(id: unknown): GameLogic | undefined {
	return typeof id === 'string' && Object.hasOwn(GAME_LOGIC, id) ? GAME_LOGIC[id] : undefined;
}
