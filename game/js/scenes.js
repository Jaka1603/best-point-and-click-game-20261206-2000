// scenes.js — the two rooms and their fourteen hotspots.
// A hotspot is a named, clickable region with a verb, a look
// line, and the action it performs when Pip reaches it.

const FLOOR_Y = 660;
const WALK_SPEED = 430;

const SCENES = {
  shop: {
    id: 'shop',
    name: 'The Tea Shop',
    bg: 'assets/scene-shop.jpg',
    bgColor: '#1d3a3d',
    hotspots: [
      {
        id: 'clock',
        label: 'Giant Clock',
        verb: 'Look',
        shape: 'circle',
        cx: 720, cy: 215, r: 185,
        look: 'The giant clock. Its hands are spoons, and it ticks in waltz time.',
        action: 'clock'
      },
      {
        id: 'marlo',
        label: 'Marlo',
        verb: 'Talk',
        shape: 'rect',
        x: 685, y: 300, w: 175, h: 330,
        look: 'Marlo, clockmaker and tea master. His moustache is wound like a spring.',
        action: 'marlo'
      },
      {
        id: 'customer',
        label: 'Customer',
        verb: 'Talk',
        shape: 'rect',
        x: 120, y: 380, w: 230, h: 280,
        look: 'A customer at the round table, waiting for a tea that understands them.',
        action: 'customer'
      },
      {
        id: 'menu',
        label: 'Menu Board',
        verb: 'Look',
        shape: 'rect',
        x: 110, y: 110, w: 200, h: 280,
        look: 'The menu board. Three teas, three sweeteners — and Marlo\u2019s rule: no guessing.',
        action: 'menu'
      },
      {
        id: 'window',
        label: 'Night Window',
        verb: 'Look',
        shape: 'rect',
        x: 1115, y: 50, w: 165, h: 480,
        look: 'Rain on the glass, roofs asleep. The shop is the warmest light on the street.',
        action: 'window'
      },
      {
        id: 'pantryDoor',
        label: 'Pantry Door',
        verb: 'Go',
        shape: 'rect',
        x: 0, y: 390, w: 105, h: 270,
        look: 'The pantry door, ajar. Steam and cinnamon slip through the gap.',
        action: 'gotoPantry'
      }
    ]
  },
  pantry: {
    id: 'pantry',
    name: 'The Pantry',
    bg: 'assets/scene-pantry.jpg',
    bgColor: '#22383a',
    hotspots: [
      {
        id: 'backDoor',
        label: 'Shop Door',
        verb: 'Go',
        shape: 'rect',
        x: 0, y: 60, w: 280, h: 600,
        look: 'The blue door back to the shop. Marlo\u2019s voice hums through it.',
        action: 'gotoShop'
      },
      {
        id: 'teaChest',
        label: 'Tea Chest',
        verb: 'Take',
        shape: 'rect',
        x: 380, y: 380, w: 430, h: 280,
        look: 'The tea chest, full of leaves that smell like three different afternoons.',
        action: 'teaChest'
      },
      {
        id: 'kettle',
        label: 'Brass Kettle',
        verb: 'Use',
        shape: 'rect',
        x: 830, y: 330, w: 180, h: 210,
        look: 'The brass kettle. It whistles yesterday\u2019s song when the water is ready.',
        action: 'kettle'
      },
      {
        id: 'spiceRack',
        label: 'Spice Rack',
        verb: 'Take',
        shape: 'rect',
        x: 950, y: 60, w: 330, h: 260,
        look: 'Jars of honey glow like amber in the lamplight. The sugar tin is missing, though.',
        action: 'spiceRack'
      },
      {
        id: 'herbPot',
        label: 'Herb Pot',
        verb: 'Take',
        shape: 'rect',
        x: 300, y: 210, w: 130, h: 150,
        look: 'A pot of mint on the pantry sill, green and cool, smelling of the weaver\u2019s garden.',
        action: 'herbPot'
      },
      {
        id: 'flourSack',
        label: 'Flour Sack',
        verb: 'Look',
        shape: 'rect',
        x: 40, y: 470, w: 170, h: 180,
        look: 'A flour sack, slumped in the corner. Something hard knocks inside it.',
        action: 'flourSack'
      },
      {
        id: 'fruitBasket',
        label: 'Fruit Basket',
        verb: 'Take',
        shape: 'rect',
        x: 1030, y: 440, w: 200, h: 140,
        look: 'A basket of lemons by the pantry table, bright as little suns.',
        action: 'fruitBasket'
      },
      {
        id: 'clothShelf',
        label: 'Linen Shelf',
        verb: 'Take',
        shape: 'rect',
        x: 1120, y: 340, w: 150, h: 100,
        look: 'Folded linen cloths, soft and clean — good for polishing small brass things.',
        action: 'clothShelf'
      }
    ]
  }
};

// The hotspot under a point, or null. Later hotspots win ties
// so the pantry door beats the menu board where they overlap.
function hotspotAt(roomId, x, y) {
  const list = SCENES[roomId].hotspots;
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (h.shape === 'circle') {
      const dx = x - h.cx;
      const dy = y - h.cy;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

// Where Pip stands to use a hotspot: the floor point nearest it.
function hotspotStandPoint(h) {
  if (h.shape === 'circle') return { x: h.cx, y: FLOOR_Y };
  const cx = h.x + h.w / 2;
  return { x: Math.max(90, Math.min(1190, cx)), y: FLOOR_Y };
}
