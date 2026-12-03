import { VillagePartDefinition, VillagePartId } from '../types/game';

export const VILLAGE_PARTS: VillagePartDefinition[] = [
  { id: 'lot', name: 'Village Lot', cost: 150, unit: 'base land', requiresLot: false, desc: 'Lush clay terrain with river & stepping stones' },
  { id: 'house', name: 'Houses', cost: 70, unit: 'per house', requiresLot: false, desc: 'Cozy clay polka-dot cottage for your bayan' },
  { id: 'tree', name: 'Trees', cost: 30, unit: 'each', requiresLot: false, desc: 'Puffy clay shade tree for cool barangay breezes' },
  { id: 'water_pump', name: 'Water Pump', cost: 20, unit: 'pond & duck', requiresLot: false, desc: 'Clean water source with pond, lotus & clay duck' },
  { id: 'farm_land', name: 'Farm Land', cost: 40, unit: 'garden bed', requiresLot: false, desc: 'Raised clay garden of carrots, corn & pumpkins' },
  { id: 'people', name: 'People (All)', cost: 20, unit: 'community set', requiresLot: false, desc: 'Smiling clay neighbors & helpful barangay family' },
  { id: 'farm_animals', name: 'Farm Animals', cost: 20, unit: 'livestock set', requiresLot: false, desc: 'Fenced clay cow, piggy, hen & fluffy bunny' },
  { id: 'plants', name: 'Plants (All)', cost: 10, unit: 'flowers set', requiresLot: false, desc: 'Bright sunflowers, mushrooms & garden sprouts' },
];

export const VILLAGE_PARTS_MAP: Record<VillagePartId, VillagePartDefinition> =
  VILLAGE_PARTS.reduce((acc, part) => {
    acc[part.id] = part;
    return acc;
  }, {} as Record<VillagePartId, VillagePartDefinition>);
