import { useState, useEffect } from 'react';
import { INVENTORY_ITEMS } from '../engine/LevelDefinitions.js';

const GRID_COLS = 6;
const GRID_ROWS = 4;

export default function InventoryMatrix({ socketedItems, onSocketChange, active }) {
  const [hoveredItem, setHoveredItem] = useState(null);

  const slots = Array.from({ length: GRID_COLS * GRID_ROWS }, (_, i) => {
    const item = i < socketedItems.length ? socketedItems[i] : null;
    return { index: i, item };
  });

  const handleSlotClick = (index) => {
    if (!active) return;
    const currentItem = slots[index]?.item;
    if (currentItem) {
      onSocketChange(socketedItems.filter((_, i) => i !== index));
      return;
    }
    const existingIds = new Set(socketedItems.map(it => it.id));
    const available = INVENTORY_ITEMS.filter(it => !existingIds.has(it.id));
    if (available.length === 0) return;
    const pick = available[Math.floor(Math.random() * available.length)];
    onSocketChange([...socketedItems, pick]);
  };

  return (
    <div className="pixel-panel p-2 relative" style={{ borderTop: '4px solid #544332' }}>
      <div className="text-[6px] text-[#7a5f4a] text-center mb-1 border-b-2 border-[#7a5f4a] pb-1">
        INVENTORY ({socketedItems.length}/{GRID_COLS * GRID_ROWS})
      </div>

      <div className="grid gap-1"
           style={{
             gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)`,
           }}>
        {slots.map(slot => (
          <button
            key={slot.index}
            className={`pixel-btn flex items-center justify-center text-[12px] ${
              slot.item ? '!bg-[#3a5a2a] !border-[#2a4a1a]' : ''
            } ${!active ? 'opacity-60' : ''}`}
            style={{ width: '30px', height: '30px', minWidth: '24px' }}
            onClick={() => handleSlotClick(slot.index)}
            onMouseEnter={() => slot.item && setHoveredItem(slot.item)}
            onMouseLeave={() => setHoveredItem(null)}
            title={slot.item ? `${slot.item.name}: ${slot.item.desc}` : 'Click to add item'}
          >
            {slot.item ? slot.item.icon : ''}
          </button>
        ))}
      </div>

      {hoveredItem && (
        <div className="absolute bottom-full left-0 mb-1 pixel-panel p-1 z-10 text-[6px]"
             style={{ border: '2px solid #544332', minWidth: '120px' }}>
          <div className="font-bold">{hoveredItem.icon} {hoveredItem.name}</div>
          <div className="text-[#7a5f4a]">{hoveredItem.desc}</div>
        </div>
      )}

      <div className="text-[5px] text-[#7a5f4a] text-center mt-1">
        {active ? 'Click slot to add/remove item' : 'Start sim to equip'}
      </div>
    </div>
  );
}
