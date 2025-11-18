# Memory Game Ad Unit

## Overview
Interactive flip-tile memory game built for programmatic display placements. Features smooth animations, accessibility support, and analytics hooks.

## File Structure

MemoryGame/
├── src/ # Source files
│ ├── css/game.css # Game styles and animations
│ ├── js/game.js # Core game logic
│ ├── images/ # Game assets
│ └── *.html # HTML files for each size
├── backup-images/ # Static backup images
└── README.md # This file

## Setup in Google Web Designer

1. **Create New Document**: File → New → Banner → Custom size
2. **Import HTML**: File → Import → HTML → Choose the appropriate HTML file
3. **Set Clickthrough**: 
   - Select the exit button element
   - In Properties panel, add Google Web Designer Exit
   - Or use: `gwd.actions.exit()`

## Analytics Events

The game dispatches these custom events:

- `bm_game_start` - When first tile is flipped
- `bm_pair_match` - When pair is matched (`{pairsFound, attempts}`)
- `bm_game_complete` - When game is completed (`{attempts, timeMs}`)  
- `bm_exit_click` - When CTA is clicked

## Testing

Open HTML files directly in browser or use local server:
```bash
cd src
python -m http.server 8000