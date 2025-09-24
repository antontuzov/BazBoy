# Bazooka Boy Archery Game

A fun archery game inspired by Bazooka Boy, built with HTML, CSS, and JavaScript. Features include physics-based projectile motion, multiple levels, and mobile-friendly controls.

## Features

- Physics-based arrow trajectory with gravity
- Fifteen progressively challenging levels
- Interactive bow aiming mechanics with blue aiming line
- Targets, destructible obstacles, and enemies (Ninjas)
- Score tracking and level progression
- Reward system with bonus arrows
- Mobile-optimized touch controls
- Telegram Mini App compatible
- Particle effects for destruction animations

## Project Structure

```
BazookaBoy/
├── index.html          # Main HTML file
├── game.js             # Game logic and mechanics
├── manifest.json       # Web app manifest for mobile
├── README.md           # This file
└── assets/
    └── images/
        ├── bow.svg     # Bow graphic
        ├── arrow.svg   # Arrow graphic
        ├── target.svg  # Target graphic
        ├── platform.svg# Platform graphic
        ├── ninja1.svg  # Ninja enemy 1
        ├── ninja2.svg  # Ninja enemy 2
        └── ninja3.svg  # Ninja enemy 3
```

## How to Play

1. Click and drag backward from the bow to aim
2. Release to shoot the arrow
3. Try to hit all targets before running out of arrows
4. Enemies (Ninjas) appear after level 3 - shoot them for bonus points
5. All platforms and enemies destroy both themselves and the arrow when hit
6. Avoid obstacles that will stop your arrows

## Game Levels

1. **Level 1**: Basic introduction with single target
2. **Level 2**: Multiple targets with circular and rectangular obstacles
3. **Level 3**: Complex arrangement with more targets and obstacles
4. **Level 4**: Advanced obstacles and first enemies appear
5. **Level 5**: Ninja army - multiple enemies to defeat
6. **Level 6**: Double targets challenge
7. **Level 7**: Triple targets challenge
8. **Level 8**: Navigate through narrow passages
9. **Level 9**: Circular maze navigation
10. **Level 10**: Pyramid formation challenge
11. **Level 11**: Zigzag path navigation
12. **Level 12**: Clustered targets challenge
13. **Level 13**: Moving obstacles challenge
14. **Level 14**: Extreme challenge with many obstacles
15. **Level 15**: Final boss with complex formation

## Enemy System

- **Enemies appear starting from Level 4**
- Three types of Ninja enemies with different colors
- Shoot enemies for bonus points (50 points each)
- Enemies have subtle animations to make them more lively
- When an arrow hits an enemy, both the enemy and arrow are destroyed

## Reward System

- Complete every 3 levels to earn bonus arrows
- Level 1-3: Base arrows only (10-20 arrows)
- Level 4-6: +3 bonus arrows
- Level 7-9: +6 bonus arrows
- Level 10-12: +9 bonus arrows
- Level 13-15: +12 bonus arrows

## Mobile Controls

- Touch and drag backward from the bow to aim
- Release to shoot

## Telegram Mini App Setup

To deploy this as a Telegram Mini App:

1. Host the files on a secure HTTPS server
2. In BotFather, use the command `/newapp` to create a new app
3. Provide the HTTPS URL to your `index.html` file
4. Configure the app settings as needed

## Customization

You can customize the game by modifying:

- `game.js` - Game mechanics and logic
- SVG files in `assets/images/` - Graphics
- CSS in `index.html` - Styling and layout

## Technical Details

- Uses SVG for graphics rendering
- GSAP for animations and particle effects
- requestAnimationFrame for smooth physics
- Touch and mouse event handling
- Responsive design for all screen sizes
- Destructible obstacle system with animation effects
- Blue dashed aiming line for better aiming experience
- Enemy system with multiple Ninja types