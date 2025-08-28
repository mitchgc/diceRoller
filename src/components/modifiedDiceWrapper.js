// Import our forked dice-box directly from source
import DiceBox from "../../dice-box-fork/src/index.js";

// Our forked dice-box now has the throwAt method built-in!

// SIMPLE: No scaling - direct screen dimensions
const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1920;
const screenHeight = typeof window !== 'undefined' ? window.innerHeight : 1080;

console.log('SIMPLE: Creating dice box with screen dimensions:', screenWidth, 'x', screenHeight);

const ModifiedDice = new DiceBox({
  id: "modified-dice-canvas",
  assetPath: "/assets/dice-box/",
  startingHeight: 8,
  throwForce: 6,
  spinForce: 5,
  lightIntensity: 0.9,
  // SIMPLE: World size = screen size (no scaling factors)
  size: Math.max(screenWidth, screenHeight), // Direct screen size
  // SIMPLE: Reasonable dice size (no complex scaling)
  scale: 50, // Fixed size
  // Full screen dimensions
  width: screenWidth,
  height: screenHeight
});

// Debug: Check if our throwAt method exists
console.log('ModifiedDice methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(ModifiedDice)));
console.log('throwAt method exists:', typeof ModifiedDice.throwAt);
console.log('ModifiedDice object:', ModifiedDice);

export { ModifiedDice };