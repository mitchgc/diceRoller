import * as BABYLON from '@babylonjs/core';

class CustomDiceEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.engine = null;
    this.scene = null;
    this.camera = null;
    this.light = null;
    this.dice = [];
    this.isInitialized = false;
  }

  async init() {
    if (this.isInitialized) return;

    try {
      // Create Babylon.js engine and scene (without physics for now - simpler demo)
      this.engine = new BABYLON.Engine(this.canvas, true);
      this.scene = new BABYLON.Scene(this.engine);

      // Setup camera
      this.camera = new BABYLON.ArcRotateCamera(
        "camera",
        -Math.PI / 2,
        Math.PI / 3,
        20,
        BABYLON.Vector3.Zero(),
        this.scene
      );
      this.camera.attachControls(this.canvas, true);

      // Add lighting
      this.light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), this.scene);
      this.light.intensity = 0.8;

      // Create ground
      const ground = BABYLON.CreateGround("ground", { width: 20, height: 20 }, this.scene);
      const groundMaterial = new BABYLON.StandardMaterial("groundMaterial", this.scene);
      groundMaterial.diffuseColor = new BABYLON.Color3(0.3, 0.8, 0.3);
      ground.material = groundMaterial;

      // Start render loop
      this.engine.runRenderLoop(() => {
        this.scene.render();
      });

      // Handle resize
      window.addEventListener("resize", () => {
        this.engine.resize();
      });

      this.isInitialized = true;
      console.log('Custom Dice Engine initialized successfully (simplified version)');

    } catch (error) {
      console.error('Failed to initialize Custom Dice Engine:', error);
      throw error;
    }
  }

  createDie(sides = 6) {
    // Create a simple cube
    const die = BABYLON.CreateBox(`die_${this.dice.length}`, { size: 1 }, this.scene);
    
    // Add visual appeal
    const material = new BABYLON.StandardMaterial(`dieMaterial_${this.dice.length}`, this.scene);
    material.diffuseColor = new BABYLON.Color3(Math.random(), Math.random(), Math.random());
    die.material = material;

    // Store die data
    const dieData = {
      mesh: die,
      sides: sides,
      result: null
    };

    this.dice.push(dieData);
    return dieData;
  }

  throwDie(position, direction, force = 5) {
    // Clear existing dice
    this.clearDice();

    // Create new die
    const die = this.createDie();

    // Set starting position
    die.mesh.position = new BABYLON.Vector3(position.x, position.y, position.z);

    // Animate the die to simulate throwing (simple version without physics)
    const targetPosition = new BABYLON.Vector3(
      position.x + direction.x * force,
      0.5, // Land on ground
      position.z + direction.z * force
    );

    // Simple animation
    BABYLON.Animation.CreateAndStartAnimation(
      "dieThrow",
      die.mesh,
      "position",
      30,
      60,
      die.mesh.position.clone(),
      targetPosition,
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    // Add rotation animation
    BABYLON.Animation.CreateAndStartAnimation(
      "dieRotation",
      die.mesh,
      "rotation",
      30,
      60,
      BABYLON.Vector3.Zero(),
      new BABYLON.Vector3(
        Math.random() * Math.PI * 4,
        Math.random() * Math.PI * 4,
        Math.random() * Math.PI * 4
      ),
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    // Return result after animation
    return new Promise((resolve) => {
      setTimeout(() => {
        const result = Math.floor(Math.random() * die.sides) + 1;
        die.result = result;
        resolve([{ sides: die.sides, value: result }]);
      }, 2000);
    });
  }

  clearDice() {
    this.dice.forEach(die => {
      if (die.mesh) {
        die.mesh.dispose();
      }
    });
    this.dice = [];
  }

  dispose() {
    if (this.scene) {
      this.scene.dispose();
    }
    if (this.engine) {
      this.engine.dispose();
    }
  }
}

export { CustomDiceEngine };