// Inventory System - Manages player items, hotbar, and crafting

class Inventory {
    constructor(scene) {
        this.scene = scene;
        
        // Hotbar slots (quick access)
        this.hotbar = new Array(CONFIG.HOTBAR_SLOTS).fill(null).map(() => ({
            item: null,
            count: 0,
        }));
        
        // Main inventory
        this.mainInventory = new Array(CONFIG.INVENTORY_ROWS * CONFIG.INVENTORY_COLS).fill(null).map(() => ({
            item: null,
            count: 0,
        }));
        
        // Currently selected hotbar slot
        this.selectedSlot = 0;
        
        // Item definitions
        this.items = {
            dirt: { name: 'Dirt', icon: '🟫', stackable: true, maxStack: 999 },
            stone: { name: 'Stone', icon: '⬜', stackable: true, maxStack: 999 },
            wood: { name: 'Wood', icon: '🪵', stackable: true, maxStack: 999 },
            sand: { name: 'Sand', icon: '🟨', stackable: true, maxStack: 999 },
            iron_ore: { name: 'Iron Ore', icon: '🔶', stackable: true, maxStack: 999 },
            gold_ore: { name: 'Gold Ore', icon: '🟡', stackable: true, maxStack: 999 },
            coal: { name: 'Coal', icon: '⬛', stackable: true, maxStack: 999 },
            planks: { name: 'Planks', icon: '🟧', stackable: true, maxStack: 999 },
            
            // Tools
            pickaxe: { name: 'Pickaxe', icon: '⛏️', stackable: false },
            axe: { name: 'Axe', icon: '🪓', stackable: false },
            sword: { name: 'Sword', icon: '🗡️', stackable: false },
            torch: { name: 'Torch', icon: '🔦', stackable: true, maxStack: 100 },
        };
        
        // Starting items
        this.giveStartingItems();
    }
    
    giveStartingItems() {
        // Give player some basic tools
        this.addItem('pickaxe', 1);
        this.addItem('torch', 5);
    }
    
    addItem(itemName, count = 1) {
        const itemDef = this.items[itemName];
        if (!itemDef) return false;
        
        let remaining = count;
        
        // Try to stack with existing items
        if (itemDef.stackable) {
            // Check hotbar first
            for (let slot of this.hotbar) {
                if (slot.item === itemName && slot.count < itemDef.maxStack) {
                    const space = itemDef.maxStack - slot.count;
                    const addAmount = Math.min(remaining, space);
                    slot.count += addAmount;
                    remaining -= addAmount;
                    
                    if (remaining <= 0) {
                        this.updateHotbarUI();
                        return true;
                    }
                }
            }
            
            // Check main inventory
            for (let slot of this.mainInventory) {
                if (slot.item === itemName && slot.count < itemDef.maxStack) {
                    const space = itemDef.maxStack - slot.count;
                    const addAmount = Math.min(remaining, space);
                    slot.count += addAmount;
                    remaining -= addAmount;
                    
                    if (remaining <= 0) {
                        return true;
                    }
                }
            }
        }
        
        // Find empty slot
        if (remaining > 0) {
            // Try hotbar first
            for (let slot of this.hotbar) {
                if (slot.item === null) {
                    slot.item = itemName;
                    slot.count = Math.min(remaining, itemDef.stackable ? itemDef.maxStack : 1);
                    remaining -= slot.count;
                    
                    if (remaining <= 0) {
                        this.updateHotbarUI();
                        return true;
                    }
                    break;
                }
            }
            
            // Then main inventory
            for (let slot of this.mainInventory) {
                if (slot.item === null) {
                    slot.item = itemName;
                    slot.count = Math.min(remaining, itemDef.stackable ? itemDef.maxStack : 1);
                    remaining -= slot.count;
                    
                    if (remaining <= 0) {
                        return true;
                    }
                    break;
                }
            }
        }
        
        this.updateHotbarUI();
        return remaining <= 0; // Return false if inventory is full
    }
    
    removeItem(itemName, count = 1) {
        let remaining = count;
        
        // Remove from hotbar
        for (let slot of this.hotbar) {
            if (slot.item === itemName) {
                const removeAmount = Math.min(remaining, slot.count);
                slot.count -= removeAmount;
                remaining -= removeAmount;
                
                if (slot.count <= 0) {
                    slot.item = null;
                    slot.count = 0;
                }
                
                if (remaining <= 0) {
                    this.updateHotbarUI();
                    return true;
                }
            }
        }
        
        // Remove from main inventory
        for (let slot of this.mainInventory) {
            if (slot.item === itemName) {
                const removeAmount = Math.min(remaining, slot.count);
                slot.count -= removeAmount;
                remaining -= removeAmount;
                
                if (slot.count <= 0) {
                    slot.item = null;
                    slot.count = 0;
                }
                
                if (remaining <= 0) {
                    return true;
                }
            }
        }
        
        this.updateHotbarUI();
        return false;
    }
    
    hasItem(itemName, count = 1) {
        let total = 0;
        
        for (let slot of this.hotbar) {
            if (slot.item === itemName) {
                total += slot.count;
            }
        }
        
        for (let slot of this.mainInventory) {
            if (slot.item === itemName) {
                total += slot.count;
            }
        }
        
        return total >= count;
    }
    
    selectSlot(slotIndex) {
        if (slotIndex >= 0 && slotIndex < CONFIG.HOTBAR_SLOTS) {
            this.selectedSlot = slotIndex;
            this.updateHotbarUI();
        }
    }
    
    getSelectedItem() {
        const slot = this.hotbar[this.selectedSlot];
        if (slot && slot.item) {
            return {
                name: slot.item,
                ...this.items[slot.item],
                count: slot.count,
            };
        }
        return null;
    }
    
    updateHotbarUI() {
        const hotbarEl = document.getElementById('hotbar');
        if (!hotbarEl) return;
        
        hotbarEl.innerHTML = '';
        
        for (let i = 0; i < CONFIG.HOTBAR_SLOTS; i++) {
            const slot = this.hotbar[i];
            const slotEl = document.createElement('div');
            slotEl.className = `hotbar-slot ${i === this.selectedSlot ? 'active' : ''}`;
            slotEl.dataset.slot = i;
            
            if (slot.item) {
                const itemDef = this.items[slot.item];
                slotEl.textContent = itemDef.icon;
                
                if (itemDef.stackable && slot.count > 1) {
                    const countEl = document.createElement('span');
                    countEl.className = 'item-count';
                    countEl.textContent = slot.count;
                    slotEl.appendChild(countEl);
                }
            }
            
            slotEl.addEventListener('click', () => {
                this.selectSlot(i);
            });
            
            hotbarEl.appendChild(slotEl);
        }
    }
    
    showInventory() {
        // Create inventory panel if it doesn't exist
        let panel = document.getElementById('inventory-panel');
        
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'inventory-panel';
            panel.className = 'hidden';
            
            const title = document.createElement('h3');
            title.textContent = 'Inventory';
            panel.appendChild(title);
            
            const grid = document.createElement('div');
            grid.className = 'inventory-grid';
            grid.id = 'inventory-grid';
            panel.appendChild(grid);
            
            document.getElementById('game-container').appendChild(panel);
        }
        
        this.renderInventoryGrid();
        panel.classList.remove('hidden');
    }
    
    hideInventory() {
        const panel = document.getElementById('inventory-panel');
        if (panel) {
            panel.classList.add('hidden');
        }
    }
    
    renderInventoryGrid() {
        const grid = document.getElementById('inventory-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        // Render all inventory slots (hotbar + main)
        const allSlots = [...this.hotbar, ...this.mainInventory];
        
        for (let i = 0; i < allSlots.length; i++) {
            const slot = allSlots[i];
            const slotEl = document.createElement('div');
            slotEl.className = 'inventory-slot';
            
            if (slot.item) {
                const itemDef = this.items[slot.item];
                slotEl.textContent = itemDef.icon;
                
                if (itemDef.stackable && slot.count > 1) {
                    const countEl = document.createElement('span');
                    countEl.className = 'item-count';
                    countEl.textContent = slot.count;
                    slotEl.appendChild(countEl);
                }
            }
            
            grid.appendChild(slotEl);
        }
    }
}
