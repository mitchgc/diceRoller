import React, { useEffect, useRef, useState } from 'react';

// This component integrates Sarah's Cannon.js dice roller
const CannonDiceBox = () => {
    const containerRef = useRef(null);
    const diceBoxRef = useRef(null);
    const [result, setResult] = useState('');
    const [isRolling, setIsRolling] = useState(false);
    const [currentDice, setCurrentDice] = useState('1d6');

    useEffect(() => {
        // Load scripts dynamically
        const loadScript = (src) => {
            return new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = src;
                script.onload = resolve;
                script.onerror = reject;
                document.head.appendChild(script);
            });
        };

        const loadScripts = async () => {
            try {
                // Load dependencies in order
                await loadScript('/cannon-dice/libs/three.min.js');
                await loadScript('/cannon-dice/libs/cannon.min.js');
                await loadScript('/cannon-dice/libs/teal.js');
                await loadScript('/cannon-dice/dice.js');
                
                // Initialize dice box after scripts load
                if (window.DICE && containerRef.current) {
                    const diceBox = new window.DICE.dice_box(containerRef.current);
                    diceBoxRef.current = diceBox;
                    
                    // Set up swipe controls
                    diceBox.bind_swipe(containerRef.current, 
                        function(notation) {
                            console.log('Rolling:', notation);
                            setResult('Rolling...');
                            setIsRolling(true);
                            return null; // Random results
                        },
                        function(notation) {
                            console.log('Result:', notation);
                            setResult(notation.resultString);
                            setIsRolling(false);
                        }
                    );
                    
                    // Set initial dice
                    diceBox.setDice(currentDice);
                }
            } catch (error) {
                console.error('Failed to load dice scripts:', error);
            }
        };

        loadScripts();
    }, []);

    const handleDiceChange = (diceNotation) => {
        if (diceBoxRef.current) {
            setCurrentDice(diceNotation);
            diceBoxRef.current.setDice(diceNotation);
            setResult(`Set dice: ${diceNotation} - Swipe to roll!`);
        }
    };

    const rollDice = () => {
        if (diceBoxRef.current && !isRolling) {
            diceBoxRef.current.start_throw();
        }
    };

    return (
        <div style={{ 
            width: '100%', 
            height: '100vh',
            position: 'relative',
            background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
            overflow: 'hidden'
        }}>
            {/* Dice Container */}
            <div 
                ref={containerRef}
                style={{
                    width: '100%',
                    height: '100%',
                    position: 'absolute',
                    top: 0,
                    left: 0
                }}
            />
            
            {/* UI Controls */}
            <div style={{
                position: 'absolute',
                top: '20px',
                left: '20px',
                zIndex: 10,
                display: 'flex',
                gap: '10px',
                flexWrap: 'wrap'
            }}>
                <button 
                    onClick={() => handleDiceChange('1d4')}
                    disabled={isRolling}
                    style={{
                        padding: '10px 15px',
                        background: currentDice === '1d4' ? '#4CAF50' : '#333',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: isRolling ? 'not-allowed' : 'pointer'
                    }}
                >
                    D4
                </button>
                <button 
                    onClick={() => handleDiceChange('1d6')}
                    disabled={isRolling}
                    style={{
                        padding: '10px 15px',
                        background: currentDice === '1d6' ? '#4CAF50' : '#333',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: isRolling ? 'not-allowed' : 'pointer'
                    }}
                >
                    D6
                </button>
                <button 
                    onClick={() => handleDiceChange('1d8')}
                    disabled={isRolling}
                    style={{
                        padding: '10px 15px',
                        background: currentDice === '1d8' ? '#4CAF50' : '#333',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: isRolling ? 'not-allowed' : 'pointer'
                    }}
                >
                    D8
                </button>
                <button 
                    onClick={() => handleDiceChange('1d10')}
                    disabled={isRolling}
                    style={{
                        padding: '10px 15px',
                        background: currentDice === '1d10' ? '#4CAF50' : '#333',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: isRolling ? 'not-allowed' : 'pointer'
                    }}
                >
                    D10
                </button>
                <button 
                    onClick={() => handleDiceChange('1d12')}
                    disabled={isRolling}
                    style={{
                        padding: '10px 15px',
                        background: currentDice === '1d12' ? '#4CAF50' : '#333',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: isRolling ? 'not-allowed' : 'pointer'
                    }}
                >
                    D12
                </button>
                <button 
                    onClick={() => handleDiceChange('1d20')}
                    disabled={isRolling}
                    style={{
                        padding: '10px 15px',
                        background: currentDice === '1d20' ? '#4CAF50' : '#333',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: isRolling ? 'not-allowed' : 'pointer'
                    }}
                >
                    D20
                </button>
                <button 
                    onClick={() => handleDiceChange('2d6+1d4')}
                    disabled={isRolling}
                    style={{
                        padding: '10px 15px',
                        background: currentDice === '2d6+1d4' ? '#4CAF50' : '#333',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: isRolling ? 'not-allowed' : 'pointer'
                    }}
                >
                    Mixed
                </button>
            </div>

            {/* Roll Button */}
            <div style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                zIndex: 10
            }}>
                <button 
                    onClick={rollDice}
                    disabled={isRolling}
                    style={{
                        padding: '15px 25px',
                        background: isRolling ? '#666' : '#FF6B6B',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        fontSize: '16px',
                        cursor: isRolling ? 'not-allowed' : 'pointer',
                        boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
                    }}
                >
                    {isRolling ? 'Rolling...' : 'Roll Dice'}
                </button>
            </div>

            {/* Instructions */}
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                color: 'rgba(255,255,255,0.7)',
                textAlign: 'center',
                pointerEvents: 'none',
                fontSize: '18px'
            }}>
                <h2>Pokemon GO Style Dice Roller</h2>
                <p>Swipe anywhere to roll dice!</p>
                <p>Select different dice above</p>
            </div>

            {/* Result */}
            <div style={{
                position: 'absolute',
                bottom: '30px',
                left: '50%',
                transform: 'translateX(-50%)',
                color: 'white',
                fontSize: '24px',
                textAlign: 'center',
                background: 'rgba(0,0,0,0.7)',
                padding: '15px 25px',
                borderRadius: '10px',
                minWidth: '200px'
            }}>
                {result || `Set dice: ${currentDice} - Swipe to roll!`}
            </div>
        </div>
    );
};

export default CannonDiceBox;