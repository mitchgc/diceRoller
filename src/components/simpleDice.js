class SimpleDiceEngine {
  constructor() {
    this.dice = [];
  }

  init() {
    console.log('Simple Dice Engine initialized');
    return Promise.resolve();
  }

  throwDie(position, direction, force = 5) {
    // Clear existing dice
    this.clearDice();

    // Create a simple HTML element as a die
    const die = document.createElement('div');
    die.className = 'simple-die';
    die.textContent = '🎲';
    die.style.position = 'fixed';
    die.style.left = position.x + 'px';
    die.style.top = position.y + 'px';
    die.style.fontSize = '40px';
    die.style.zIndex = '1000';
    die.style.transition = 'all 2s ease-out';
    die.style.transform = 'rotate(0deg)';
    die.style.pointerEvents = 'none';

    // Add to page
    document.body.appendChild(die);
    this.dice.push(die);

    // Calculate target position
    const targetX = position.x + (direction.x * force * 50);
    const targetY = position.y + (direction.y * force * 50);

    console.log(`Throwing die from (${position.x}, ${position.y}) to (${targetX}, ${targetY})`);

    // Animate the throw
    setTimeout(() => {
      die.style.left = targetX + 'px';
      die.style.top = targetY + 'px';
      die.style.transform = `rotate(${Math.random() * 720}deg) scale(1.5)`;
    }, 10);

    // Generate result and return
    return new Promise((resolve) => {
      setTimeout(() => {
        const result = Math.floor(Math.random() * 6) + 1;
        die.textContent = result;
        die.style.transform = `rotate(${Math.random() * 720}deg) scale(2)`;
        resolve([{ sides: 6, value: result }]);
      }, 2000);
    });
  }

  clearDice() {
    this.dice.forEach(die => {
      if (die.parentNode) {
        die.parentNode.removeChild(die);
      }
    });
    this.dice = [];
  }

  dispose() {
    this.clearDice();
  }
}

export { SimpleDiceEngine };