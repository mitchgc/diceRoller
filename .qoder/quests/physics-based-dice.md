# Physics-Based 3D Dice Rolling Overlay Design

## 1. Overview

A physics-based 3D dice rolling system integrated as an overlay component in existing mobile web applications. Users can interact with dice through intuitive touch gestures (swipe/flick/hold) similar to Pokemon GO's Pokeball throwing mechanic, providing an engaging and tactile gaming experience that feels like physically rolling dice in the palm of your hand.

This system directly addresses five core user stories focused on simplicity, realistic interaction, multi-dice support, visual feedback, and seamless integration. The solution leverages the proven [3d-dice/dice-box](https://github.com/3d-dice/dice-box) library for realistic physics simulation while adding a custom gesture recognition layer for the Pokemon GO-style throwing experience.

### Key Features
- **Simple Activation**: One-tap overlay opening for immediate dice access
- **Realistic 3D Physics**: Edge bouncing and natural rolling behavior
- **Touch-Based Interaction**: Swipe, flick, and hold gestures for intuitive gameplay
- **Multi-Dice Support**: Simultaneous rolling of multiple dice with one gesture
- **Visual Feedback**: Realistic bouncing, particle effects, and sound
- **Seamless Integration**: Callback-based results for easy app integration
- **Lightweight Overlay**: Non-intrusive design that preserves app context
- **Collaborative Play**: Multiplayer support through Supabase backend
- **Responsive Design**: Works across different device sizes
- **Customizable Themes**: Support for different dice types (d4, d6, d8, d10, d12, d20)
- **Performance Optimized**: Web workers and offscreen rendering for smooth experience

## 2. Technology Stack

### Frontend
- React 19.1.1 (upgraded from Create React App)
- Vite 7.1.3 (build tool)
- TypeScript 5.6.3
- Tailwind CSS 4.1.12+ (styling)
- Lucide React 0.541.0+ (icons)

### 3D Physics Engine
- BabylonJS (rendering engine)
- AmmoJS (physics simulation)
- dice-box library (https://github.com/3d-dice/dice-box)

### Touch Gesture Handling
- ZingTouch or Hammer.js for gesture detection

### Backend/Database
- Supabase JS 2.56.0+ (collaborative functionality)

### Development Tools
- Vitest 3.2.4 (testing)
- ESLint 9.15.0 (linting)
- Prettier 3.3.3 (code formatting)
- npm (package management)

### Deployment
- GitHub Pages and Vercel

## 3. Component Architecture

### 3.1 DiceOverlay Component (Addresses US-001: Basic Dice Rolling)
The main overlay component that will be integrated into existing applications. This component serves as the entry point and orchestrates all other components, providing simple one-tap access to dice rolling functionality.

```tsx
interface DiceOverlayProps {
  isVisible: boolean;
  onClose: () => void;
  onRollResult: (results: DiceRollResult[]) => void;
  theme?: DiceTheme;
  multiplayerSession?: MultiplayerSession;
  diceCount?: number; // US-003: Multi-Dice Support
}

interface DiceOverlayState {
  isRolling: boolean;
  rollHistory: DiceRollResult[];
  currentUser: UserProfile;
}
```

### 3.2 DiceBox Component (Addresses US-004: Visual Feedback)
Wrapper around the 3d-dice/dice-box library to integrate with React. This component handles the 3D rendering and physics simulation, providing realistic visual feedback with edge bouncing and natural rolling behavior.

```tsx
interface DiceBoxProps {
  onRollComplete: (results: DiceRollResult[]) => void;
  diceCount?: number;
  diceTypes?: DiceType[];
  theme?: DiceTheme;
  environment?: EnvironmentSettings;
}

interface DiceBoxState {
  isPhysicsReady: boolean;
  diceObjects: DiceObject[];
  physicsWorld: PhysicsWorld;
}
```

### 3.3 GestureHandler Component (Addresses US-002: Touch-Based Dice Throwing)
Handles touch interactions for dice throwing mechanics. Implements the Pokemon GO-style throwing experience with swipe, flick, and hold gestures for intuitive gameplay.

```tsx
interface GestureHandlerProps {
  onThrow: (force: Vector3, spin: number) => void; // Maps swipe velocity/direction to throw force
  onHold: (duration: number) => void; // Measures hold duration for spin intensity
  onCancel: () => void;
}

interface GestureState {
  isTracking: boolean;
  startPoint: Point2D;
  currentPoint: Point2D;
  startTime: number;
  holdStartTime: number;
}
```

### 3.4 ResultsService (Addresses US-005: Results Integration)
Handles the delivery of dice roll results back to the host application through a standardized callback system.

```tsx
interface ResultsService {
  formatResults: (rawResults: RawDiceResult[]) => DiceRollResult[];
  deliverResults: (results: DiceRollResult[], callback: (results: DiceRollResult[]) => void) => void;
  persistResults: (results: DiceRollResult[], sessionId?: string) => Promise<void>;
}

interface DiceRollResult {
  diceType: string;
  value: number;
  timestamp: number;
  rollId: string;
}
```

### 3.5 MultiplayerService
Handles collaborative dice rolling through Supabase for shared gaming experiences.

```tsx
interface MultiplayerService {
  joinSession: (sessionId: string) => Promise<void>;
  sendRoll: (rollData: RollData) => Promise<void>;
  subscribeToRolls: (callback: (rollData: RollData) => void) => void;
  leaveSession: () => Promise<void>;
  getUsersInSession: () => Promise<UserProfile[]>;
}

interface RollData {
  userId: string;
  diceResults: DiceRollResult[];
  timestamp: number;
  sessionId: string;
}
```

## 4. Touch Interaction Design (Addresses US-002: Touch-Based Dice Throwing)

### 4.1 Gesture Types
1. **Swipe/Flick**: Primary interaction for throwing dice
   - User presses and drags to build throw vector
   - Release determines force and direction
   - Provides realistic physics-based throwing experience
2. **Hold**: Pre-roll tension building mechanic
   - Press and hold dice to build spin intensity
   - Longer holds result in more spin
   - Creates anticipation and engagement
3. **Tap**: Quick roll for single dice
   - Simple tap for immediate roll
   - Fast interaction for quick gameplay

### 4.2 Implementation Approach
Using ZingTouch or Hammer.js for gesture detection:
- **Swipe Detection**: Track touch start/end positions and timestamps
- **Velocity Calculation**: Determine swipe speed for throw force
- **Direction Mapping**: Convert 2D swipe to 3D throw vector
- **Hold Detection**: Measure press duration for spin calculation
- **Position Tracking**: Calculate touch position relative to dice box

### 4.3 Physics Mapping
- **Swipe velocity** → Throw force magnitude (faster swipe = stronger throw)
- **Swipe direction** → Throw direction vector (angle and direction of throw)
- **Hold duration** → Spin factor (longer hold = more spin)
- **Touch position** → Throw origin point (where on screen user touched)

### 4.4 Touch Feedback (Addresses US-004: Visual Feedback)
- Haptic feedback on touch events for tactile response
- Visual trajectory cues during gesture execution
- Particle effects and animations on dice impact
- Sound effects for immersion and result confirmation
- Visual highlighting of final dice positions

## 5. 3D Dice Physics System (Addresses US-003: Multi-Dice Support & US-004: Visual Feedback)

### 5.1 Integration with dice-box
The dice-box library provides:
- Custom configured AmmoJS physics engine
- BabylonJS rendering engine
- Web workers for offscreen canvas rendering
- WASM and array buffers for performance optimization
- ~400KB compressed JavaScript payload

Integration approach:
- React wrapper component for dice-box
- Event system for roll completion
- Custom theme support
- Dynamic dice type loading

### 5.2 Dice Behavior
- Realistic bouncing against screen edges with configurable restitution (US-004)
- Natural rolling physics with friction and gravity
- Multiple dice collision detection with proper momentum transfer (US-003)
- Edge and corner landing detection for accurate results
- Rolling sound effects based on surface materials (US-004)
- Particle effects for visual feedback (US-004)

### 5.3 Customization Options
- Dice materials and textures (metal, wood, plastic, etc.)
- Physics parameters (gravity, friction, bounciness)
- Environment settings (table textures, lighting, background)
- Dice types (d4, d6, d8, d10, d12, d20)
- Custom dice numbering and symbols

### 5.4 Performance Optimization
- Physics calculations in web workers to prevent UI blocking
- Level of detail (LOD) scaling based on distance
- Automatic quality reduction for older devices
- Memory pooling for dice objects
- Efficient collision detection algorithms for multi-dice scenarios (US-003)

## 6. Data Flow Architecture (Supporting User Stories)

```mermaid
graph TD
    A[User Touch Input] --> B[Gesture Handler]
    B --> C[Dice Physics Engine]
    C --> D[3D Rendering]
    C --> E[Roll Results]
    E --> F[Supabase Backend]
    F --> G[Multiplayer Sync]
    G --> H[Other Users]
    D --> I[Visual Feedback]
    E --> J[Application Callback]
    
    subgraph User_Story_Support
        A -- US-002: Touch-Based Throwing --> B
        B -- US-003: Multi-Dice Support --> C
        C -- US-004: Visual Feedback --> D
        D -- US-004: Visual Feedback --> I
        E -- US-005: Results Integration --> J
        E -- US-005: Results Integration --> F
    end
```

## 7. Supabase Integration

### 7.1 Database Schema
```sql
-- Dice roll sessions
CREATE TABLE dice_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  session_name TEXT,
  created_by UUID REFERENCES auth.users(id),
  is_active BOOLEAN DEFAULT true
);

-- Dice rolls
CREATE TABLE dice_rolls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES dice_sessions(id),
  rolled_by UUID REFERENCES auth.users(id),
  dice_results JSONB,
  rolled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  roll_type TEXT -- manual, shake, flick
);

-- Session participants
CREATE TABLE session_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES dice_sessions(id),
  user_id UUID REFERENCES auth.users(id),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 7.2 Real-time Features
- Live session creation and joining with invite codes
- Real-time roll result broadcasting using Supabase Realtime
- User presence detection with heartbeat mechanism
- Roll history tracking with filtering and sorting
- Session chat functionality for communication
- Roll statistics and analytics

### 7.3 Security Considerations
- Row Level Security (RLS) policies for data access
- Authentication with Supabase Auth
- Rate limiting for API calls
- Input validation for all user-submitted data

## 8. Performance Considerations

### 8.1 Optimization Strategies
- Web workers for physics calculations
- Offscreen canvas rendering
- WASM for performance-critical operations
- Array buffers for efficient data handling
- Dynamic quality scaling based on device capabilities

### 8.2 Mobile Optimization
- Responsive sizing for different screen dimensions
- Touch gesture optimization
- Battery usage consideration
- Memory management for extended sessions

## 9. Styling and Themes

### 9.1 Customization Options
- Multiple dice themes (classic, modern, fantasy)
- Environment customization (table textures, lighting)
- UI theme integration with host application
- Accessibility considerations (contrast, sizing)

### 9.2 Tailwind CSS Integration
- Component-based styling approach
- Responsive design utilities
- Themeable CSS variables
- Dark/light mode support

### 9.3 Accessibility Features
- Keyboard navigation support for all interactive elements
- Screen reader compatibility with proper ARIA labels
- High contrast mode for visually impaired users
- Adjustable text sizes and UI elements
- Alternative input methods for users with motor disabilities
- Colorblind-friendly color schemes

## 10. Development Workflow

### 10.1 Project Structure
```
src/
├── components/
│   ├── DiceOverlay/
│   ├── DiceBox/
│   ├── GestureHandler/
│   └── ui/
├── services/
│   ├── PhysicsService/
│   ├── MultiplayerService/
│   └── AudioService/
├── hooks/
│   ├── useDicePhysics/
│   ├── useGestures/
│   └── useMultiplayer/
├── utils/
├── assets/
│   ├── models/
│   ├── textures/
│   └── sounds/
├── types/
└── tests/
```

### 10.2 Development Process
1. Set up Vite + React + TypeScript environment
2. Integrate dice-box library as a dependency
3. Implement core components (DiceOverlay, DiceBox, GestureHandler)
4. Add Supabase integration for multiplayer features
5. Create responsive UI with Tailwind CSS
6. Implement touch gesture handling with ZingTouch/Hammer.js
7. Add theming and customization options
8. Comprehensive testing across devices
9. Performance optimization
10. Documentation and example integrations

## 11. Testing Strategy

### 11.1 Unit Testing (Vitest)
- Gesture detection logic
- Physics parameter mapping
- Supabase integration functions
- Component rendering and props handling

### 11.2 Integration Testing
- End-to-end gesture-to-roll workflow
- Multiplayer session functionality
- Performance benchmarking
- Cross-browser compatibility

### 11.3 Manual Testing
- Touch interaction responsiveness
- Physics realism evaluation
- Mobile device testing
- User experience validation

## 11. Deployment and Distribution

### 11.1 Build Process
- Vite optimization for production builds
- TypeScript compilation
- Asset optimization and compression
- Bundle size monitoring

### 11.2 Hosting Options
- GitHub Pages for static hosting
- Vercel for automatic deployments
- CDN distribution for global access
- Progressive Web App capabilities

## 12. Integration Examples (Demonstrating User Story Implementation)

### 12.1 Basic Implementation (Addresses US-001 & US-005)
This example shows the basic implementation addressing the need for simple tap activation and seamless results integration.

```tsx
import { DiceOverlay } from 'dice-roller-overlay';

function GameComponent() {
  const [isDiceVisible, setIsDiceVisible] = useState(false);
  const [rollResults, setRollResults] = useState<DiceRollResult[]>([]);

  const handleRollComplete = (results: DiceRollResult[]) => {
    setRollResults(results);
    // Process results in your game logic
    // US-005: Results automatically integrated into the app
  };

  return (
    <div>
      {/* US-001: Simple tap to open dice overlay */}
      <button onClick={() => setIsDiceVisible(true)}>
        Roll Dice
      </button>
      
      <DiceOverlay
        isVisible={isDiceVisible}
        onClose={() => setIsDiceVisible(false)}
        onRollResult={handleRollComplete}
        diceCount={2} // US-003: Multi-dice support
      />
      
      {/* Display results */}
      <div>
        {rollResults.map((result, index) => (
          <div key={index}>
            d{result.diceType}: {result.value}
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 12.2 Multiplayer Session (Addresses US-001, US-003 & US-005)
This example demonstrates multiplayer functionality with multiple dice support and result integration.

```tsx
import { DiceOverlay, useMultiplayerService } from 'dice-roller-overlay';

function MultiplayerGame() {
  const [sessionId, setSessionId] = useState('');
  const multiplayerService = useMultiplayerService();

  useEffect(() => {
    // Join or create a multiplayer session
    multiplayerService.joinSession(sessionId);
  }, [sessionId]);

  return (
    <div>
      {/* US-001: Simple activation */}
      <DiceOverlay
        isVisible={true}
        onClose={() => {}}
        onRollResult={multiplayerService.sendRoll}
        diceCount={5} // US-003: Multi-dice support
        multiplayerSession={{
          sessionId,
          participants: multiplayerService.getUsersInSession()
        }}
      />
    </div>
  );
}
```

### 12.3 Advanced Touch Interaction (Addresses US-002 & US-004)
This example shows how to customize the touch interaction and visual feedback.

```tsx
const customPhysicsConfig = {
  gravity: -9.8,
  friction: 0.1,
  restitution: 0.8 // Bounciness for US-004
};

const visualFeedbackConfig = {
  particleEffects: true,
  soundEffects: true,
  hapticFeedback: true
};

<DiceOverlay
  isVisible={true}
  onClose={() => {}}
  onRollResult={handleRollComplete}
  physicsConfig={customPhysicsConfig}
  visualFeedback={visualFeedbackConfig}
  // US-002: Touch-based throwing with realistic physics
/>
```

## 13. Error Handling and Edge Cases

### 13.1 Physics Engine Failures
- Fallback to simpler physics simulation if AmmoJS fails
- Graceful degradation to 2D dice rolling
- Error notifications to user with retry options

### 13.2 Network Issues
- Local simulation when multiplayer connection is lost
- Automatic reconnection attempts
- Roll result synchronization when connection resumes

### 13.3 Device Compatibility
- Feature detection for WebGL support
- Touch event fallbacks for devices without proper gesture support
- Performance scaling for low-end devices

### 13.4 User Experience Edge Cases
- Handling accidental touches during dice rolling
- Timeout mechanisms for stuck dice
- Clear visual feedback for all interactions

## 14. User Stories Implementation

This section details how each of the five core user stories identified for the Interactive Dice Rolling epic will be implemented in the system.

### User Story to Technical Mapping

| User Story | Technical Components | Implementation Details |
|------------|---------------------|------------------------|
| US-001: Basic Dice Rolling | DiceOverlay Component, Lightweight UI | Overlay activation via simple tap, minimal loading time, non-intrusive UI |
| US-002: Touch-Based Dice Throwing | GestureHandler Component, Physics Engine | Swipe/flick/hold gesture detection, velocity mapping to physics forces |
| US-003: Multi-Dice Support | DiceBox Component, Physics Engine | Configurable dice count, simultaneous physics simulation, collision detection |
| US-004: Visual Feedback | DiceBox Component, Rendering Engine | Realistic edge bouncing, particle effects, sound effects, visual highlighting |
| US-005: Results Integration | ResultsService, Callback System | Standardized result format, immediate delivery via callbacks, Supabase persistence |

### US-001: Basic Dice Rolling

**As a mobile user, I want to open a dice overlay with a simple tap so that I can quickly roll dice without leaving my current screen.**

Implementation Details:
- Lightweight overlay component that loads on demand
- Single tap activation through a simple button or gesture
- Minimal loading time with lazy-loaded 3D assets
- Non-intrusive UI that can be dismissed with a single action
- Preserves application state when overlay is closed

### US-002: Touch-Based Dice Throwing

**As a mobile user, I want to swipe to throw dice with realistic physics so that I feel like I'm physically interacting with real dice.**

Implementation Details:
- Swipe gesture detection with ZingTouch or Hammer.js
- Velocity mapping to throw force for realistic physics
- Directional throwing based on swipe angle
- Haptic feedback to simulate physical interaction
- Visual trajectory indicators during swipe

### US-003: Multi-Dice Support

**As a game player, I want to throw multiple dice simultaneously with one gesture so that I can efficiently handle complex game mechanics.**

Implementation Details:
- Configurable dice count (1-10 dice per roll)
- Simultaneous physics simulation for all dice
- Collision detection between multiple dice
- Performance optimization for multi-dice scenarios
- Visual grouping of dice during throw animation

### US-004: Visual Feedback

**As a user, I want to see dice bounce and interact with boundaries so that the experience feels realistic and satisfying.**

Implementation Details:
- Realistic edge bouncing with configurable restitution
- Particle effects on impact
- Sound effects based on surface materials
- Smooth animations with proper easing functions
- Visual highlighting of final dice positions

### US-005: Results Integration

**As an app user, I want dice results automatically integrated into my app so that the workflow is seamless.**

Implementation Details:
- Callback system for immediate result delivery
- Standardized result format for easy parsing
- Supabase integration for persistent storage
- Real-time sync for multiplayer scenarios
- Error handling for result delivery failures

## 15. Future Enhancements

### 15.1 Planned Features
- Dice cup shaking animation
- Custom dice creation tools
- Roll history and statistics
- Tournament/competition modes

### 15.2 Advanced Physics
- Fluid dynamics (rolling in liquid)
- Magnetic dice interactions
- Environmental effects (wind, inclines)
- Material properties customization