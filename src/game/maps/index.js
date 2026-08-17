import { whisperingGrove } from './whisperingGrove';

// Registry of all data-driven maps. Add new maps here; the MapScene looks them
// up by id, so "Create Whispering Grove 02" or "Create a snowy mountain map"
// only requires adding a new data file + an entry below.
export const MAPS = {
  whispering_grove: whisperingGrove,
};

export const getMap = (id) => MAPS[id];
export const hasMap = (id) => !!MAPS[id];