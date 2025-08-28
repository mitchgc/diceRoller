import DiceBox from "@3d-dice/dice-box";

/*  --------------- DICE BOX -------------- */
// Note the dice-box assets in the public folder.
// Those files are all necessary for the web workers to function properly

// Simplified configuration - start with just the required settings
const defaultConfig = {
  id: "dice-canvas",
  assetPath: "/assets/dice-box/",
  startingHeight: 8,
  throwForce: 6,
  spinForce: 5,
  lightIntensity: 0.9
};

// create new DiceBox class
const Dice = new DiceBox("#dice-box", defaultConfig);

// Function to update configuration
Dice.updateConfig = function(newConfig) {
  // For now, just store the config - we'll need to reinitialize for some changes
  if (this.config) {
    Object.assign(this.config, newConfig);
  }
};

// Try to access internal methods/properties
Dice.customThrow = function(notation, throwData) {
  console.log('Attempting custom throw with:', throwData);
  
  // Try to access the internal scene or physics world
  if (this.World) {
    console.log('Found World object:', this.World);
  }
  if (this.scene) {
    console.log('Found scene object:', this.scene);
  }
  if (this.engine) {
    console.log('Found engine object:', this.engine);
  }
  
  // Log all available methods/properties
  console.log('Available Dice methods:', Object.getOwnPropertyNames(this));
  console.log('Dice prototype methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(this)));
  
  // Fallback to regular roll for now
  return this.show().roll(notation);
};

export { Dice };