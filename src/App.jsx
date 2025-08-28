import "./styles.css";
import { useState, useEffect } from "react";
import { Dice } from "./components/diceBox";
import { ModifiedDice } from "./components/modifiedDiceWrapper";

export default function App() {
  const [diceNotation, setDiceNotation] = useState("1d20");
  const [rollResults, setRollResults] = useState([]);
  const [showControls, setShowControls] = useState(false);
  
  // Pokemon GO style throwing state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragEnd, setDragEnd] = useState({ x: 0, y: 0 });
  const [throwMode, setThrowMode] = useState(false);
  const [useCustomEngine, setUseCustomEngine] = useState(true); // Always use custom engine
  const [customDice, setCustomDice] = useState(null);
  
  // Dice configuration state
  const [diceConfig, setDiceConfig] = useState({
    // Physics settings
    throwForce: 6,
    spinForce: 5,
    gravity: 1,
    mass: 1,
    friction: 0.8,
    restitution: 0,
    angularDamping: 0.4,
    linearDamping: 0.4,
    // Visual settings
    lightIntensity: 0.9,
    scale: 6,
    enableShadows: true,
    shadowTransparency: 0.8,
    startingHeight: 8,
    // Timing settings
    settleTimeout: 5000,
    delay: 10
  });

  // initialize the Dice engines
  useEffect(() => {
    // Initialize original dice box
    Dice.init().then(() => {
      console.log('Dice Box initialized successfully');
      // clear dice on click anywhere on the screen
      const handleClick = (e) => {
        const diceBoxCanvas = document.getElementById("dice-canvas");
        if (diceBoxCanvas && window.getComputedStyle(diceBoxCanvas).display !== "none") {
          Dice.hide().clear();
        }
      };
      
      document.addEventListener("mousedown", handleClick);
      
      // Cleanup event listener on component unmount
      return () => {
        document.removeEventListener("mousedown", handleClick);
      };
    }).catch((error) => {
      console.error('Failed to initialize Dice Box:', error);
    });

    // Initialize modified dice engine  
    const initCustomDice = async () => {
      try {
        await ModifiedDice.init();
        setCustomDice(ModifiedDice);
        console.log('Modified Dice Engine initialized successfully');
        
        console.log('Modified Dice Engine initialized with full screen canvas');
      } catch (error) {
        console.error('Failed to initialize Modified Dice Engine:', error);
      }
    };

    initCustomDice();

    // Cleanup
    return () => {
      if (customDice) {
        customDice.dispose();
      }
    };
  }, []);

  // This method is triggered whenever dice are finished rolling
  useEffect(() => {
    Dice.onRollComplete = (results) => {
      console.log(results);
      setRollResults(results);
    };
  }, []);

  // handle input change
  const handleDiceNotationChange = (e) => {
    setDiceNotation(e.target.value);
  };

  // handle configuration changes
  const handleConfigChange = (key, value) => {
    const newConfig = { ...diceConfig, [key]: value };
    setDiceConfig(newConfig);
    
    // Update dice configuration in real-time
    Dice.updateConfig(newConfig);
  };

  // trigger dice roll
  const rollDice = () => {
    // clear previous results
    setRollResults([]);
    // trigger the dice roll with the custom notation
    Dice.show().roll(diceNotation);
  };

  // toggle controls panel
  const toggleControls = () => {
    setShowControls(!showControls);
  };

  // toggle throw mode
  const toggleThrowMode = () => {
    setThrowMode(!throwMode);
  };

  // handle drag start (mouse/touch down)
  const handleDragStart = (e) => {
    if (!throwMode) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    const startPos = {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
    
    setDragStart(startPos);
    setDragEnd(startPos);
    setIsDragging(true);
  };

  // handle drag move
  const handleDragMove = (e) => {
    if (!isDragging || !throwMode) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    const endPos = {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
    
    setDragEnd(endPos);
  };

  // handle drag end (release)
  const handleDragEnd = async (e) => {
    if (!isDragging || !throwMode) return;
    
    setIsDragging(false);
    
    // Calculate throw vector
    const deltaX = dragEnd.x - dragStart.x;
    const deltaY = dragEnd.y - dragStart.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    if (distance > 20) { // minimum drag distance
      // Calculate normalized direction and force
      const force = Math.min(distance / 50, 2) * 5; // scale up force
      const directionX = deltaX / distance; // normalized direction
      const directionY = deltaY / distance;
      
      console.log('Pokemon GO throw - Position:', dragStart, 'Direction:', {x: directionX, y: directionY}, 'Force:', force);
      
      try {
        // Clear previous results
        setRollResults([]);
        
        if (useCustomEngine && customDice) {
          // DETAILED COORDINATE TRACING
          console.log('=== COORDINATE TRACING ===');
          console.log('Screen click at:', {x: dragStart.x, y: dragStart.y});
          console.log('Screen dimensions:', {width: window.innerWidth, height: window.innerHeight});
          console.log('Expected physics boundaries: X ±', window.innerWidth/2, ', Z ±', window.innerHeight/2);
          
          // Convert screen coordinates to physics world coordinates
          // Physics world uses screen dimensions directly, centered at (0,0)
          // Screen edges map to physics boundaries: ±width/2 for X, ±height/2 for Z
          const worldX = dragStart.x - (window.innerWidth / 2);   // Center screen at physics (0,0)
          const worldZ = dragStart.y - (window.innerHeight / 2);  // Center screen at physics (0,0)
          
          const position = { x: worldX, y: 8, z: worldZ };
          
          // Fix direction mapping for top-down perspective
          // For correct physics: screen drag up = dice goes forward (negative Z)
          const direction = { x: directionX, y: 0, z: -directionY };
          
          console.log('Calculated physics position:', position);
          console.log('Physics position as percentage of bounds: X =', (worldX / (window.innerWidth/2) * 100).toFixed(1) + '%', ', Z =', (worldZ / (window.innerHeight/2) * 100).toFixed(1) + '%');
          console.log('Direction:', direction, 'Force:', force);
          console.log('=== END COORDINATE TRACING ===');
          
          // Use the new throwAt method from our modified dice-box
          let results;
          if (typeof customDice.throwAt === 'function') {
            // IMPORTANT: Override newStartPoint to false for custom throws
            results = await customDice.throwAt(diceNotation, position, direction, force, {newStartPoint: false});
          } else {
            console.error('throwAt method does not exist!');
            results = await customDice.roll(diceNotation);
          }
          setRollResults(results);
          
        } else {
          // Fallback to original dice-box (limited functionality)
          const worldX = (dragStart.x / window.innerWidth - 0.5) * 15;
          const worldZ = (dragStart.y / window.innerHeight - 0.5) * 15;
          
          const throwData = {
            startPosition: { x: worldX, y: 8, z: worldZ },
            direction: { x: directionX, y: directionY },
            force: force
          };
          
          Dice.customThrow(diceNotation, throwData);
        }
        
      } catch (error) {
        console.error('Error applying custom throw:', error);
        // Final fallback to regular roll
        setRollResults([]);
        Dice.show().roll(diceNotation);
      }
    }
  };

  return (
    <div className="App">
      <h1>Custom Dice Roller</h1>
      <div className="dice-input-container">
        <div className="input-group">
          <label htmlFor="dice-notation">Dice Notation:</label>
          <input
            id="dice-notation"
            type="text"
            value={diceNotation}
            onChange={handleDiceNotationChange}
            placeholder="e.g. 1d20, 2d6, 3d8"
            className="dice-input"
          />
          <div className="button-group">
            <button onClick={rollDice} className="roll-button" disabled={throwMode}>
              Roll Dice
            </button>
            <button onClick={toggleThrowMode} className={throwMode ? "throw-button active" : "throw-button"}>
              {throwMode ? 'Exit Throw Mode' : 'Pokemon GO Throw Mode'}
            </button>
            <button onClick={toggleControls} className="controls-button">
              {showControls ? 'Hide Controls' : 'Show Controls'}
            </button>
          </div>
        </div>

        {showControls && (
          <div className="controls-panel">
            <h3>Physics Settings</h3>
            <div className="controls-section">
              <div className="slider-group">
                <label>Throw Force: {diceConfig.throwForce}</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  value={diceConfig.throwForce}
                  onChange={(e) => handleConfigChange('throwForce', parseFloat(e.target.value))}
                />
              </div>
              
              <div className="slider-group">
                <label>Spin Force: {diceConfig.spinForce}</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  value={diceConfig.spinForce}
                  onChange={(e) => handleConfigChange('spinForce', parseFloat(e.target.value))}
                />
              </div>
              
              <div className="slider-group">
                <label>Gravity: {diceConfig.gravity}</label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={diceConfig.gravity}
                  onChange={(e) => handleConfigChange('gravity', parseFloat(e.target.value))}
                />
              </div>
              
              <div className="slider-group">
                <label>Mass: {diceConfig.mass}</label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={diceConfig.mass}
                  onChange={(e) => handleConfigChange('mass', parseFloat(e.target.value))}
                />
              </div>
              
              <div className="slider-group">
                <label>Friction: {diceConfig.friction}</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={diceConfig.friction}
                  onChange={(e) => handleConfigChange('friction', parseFloat(e.target.value))}
                />
              </div>
              
              <div className="slider-group">
                <label>Bounciness: {diceConfig.restitution}</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={diceConfig.restitution}
                  onChange={(e) => handleConfigChange('restitution', parseFloat(e.target.value))}
                />
              </div>
            </div>

            <h3>Visual Settings</h3>
            <div className="controls-section">
              <div className="slider-group">
                <label>Light Intensity: {diceConfig.lightIntensity}</label>
                <input
                  type="range"
                  min="0.1"
                  max="2"
                  step="0.1"
                  value={diceConfig.lightIntensity}
                  onChange={(e) => handleConfigChange('lightIntensity', parseFloat(e.target.value))}
                />
              </div>
              
              <div className="slider-group">
                <label>Dice Size: {diceConfig.scale}</label>
                <input
                  type="range"
                  min="2"
                  max="9"
                  step="0.5"
                  value={diceConfig.scale}
                  onChange={(e) => handleConfigChange('scale', parseFloat(e.target.value))}
                />
              </div>
              
              <div className="slider-group">
                <label>Starting Height: {diceConfig.startingHeight}</label>
                <input
                  type="range"
                  min="5"
                  max="15"
                  step="1"
                  value={diceConfig.startingHeight}
                  onChange={(e) => handleConfigChange('startingHeight', parseFloat(e.target.value))}
                />
              </div>
              
              <div className="checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={diceConfig.enableShadows}
                    onChange={(e) => handleConfigChange('enableShadows', e.target.checked)}
                  />
                  Enable Shadows
                </label>
              </div>
            </div>
          </div>
        )}
        {rollResults.length > 0 && (
          <div className="results">
            <h3>Results:</h3>
            <div className="dice-results">
              {rollResults.map((result, index) => (
                <div key={index} className="dice-result">
                  <span className="die-type">d{result.sides}</span>
                  <span className="die-value">{result.value}</span>
                </div>
              ))}
              <div className="total">
                Total: {rollResults.reduce((sum, result) => sum + result.value, 0)}
              </div>
            </div>
          </div>
        )}

        {throwMode && (
          <div 
            className="throw-overlay"
            onMouseDown={handleDragStart}
            onMouseMove={handleDragMove}
            onMouseUp={handleDragEnd}
            onMouseLeave={handleDragEnd}
            onTouchStart={handleDragStart}
            onTouchMove={handleDragMove}
            onTouchEnd={handleDragEnd}
          >
            <div className="throw-instructions">
              {isDragging ? 'Release to throw!' : 'Drag to aim and throw dice'}
            </div>
            
            {isDragging && (
              <svg className="trajectory-line">
                <line
                  x1={dragStart.x}
                  y1={dragStart.y}
                  x2={dragEnd.x}
                  y2={dragEnd.y}
                  stroke="#ff6b6b"
                  strokeWidth="3"
                  strokeDasharray="5,5"
                />
                <circle
                  cx={dragStart.x}
                  cy={dragStart.y}
                  r="8"
                  fill="#ff6b6b"
                  opacity="0.8"
                />
                <circle
                  cx={dragEnd.x}
                  cy={dragEnd.y}
                  r="6"
                  fill="#ff6b6b"
                />
              </svg>
            )}
          </div>
        )}

        {/* Canvas is created automatically by dice-box library */}
      </div>
    </div>
  );
}