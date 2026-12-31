import type { ObjectName } from './objects';
import { apps, type App } from './apps';

/** What's in the pile on the home page. The ones with an app open its page. */
export const pile: { object: ObjectName; size: number; app?: App }[] = [
  { object: 'summit', size: 250, app: apps.ascent },
  { object: 'coin', size: 214, app: apps.pocketChange },
  { object: 'tile', size: 206, app: apps.mahjTally },
  { object: 'counter', size: 228, app: apps.sixPlusOne },
  { object: 'chainring', size: 240, app: apps.bikeGearLab },
  { object: 'bands', size: 222, app: apps.badoing },
  { object: 'orange', size: 178 },
  { object: 'record', size: 196 },
  { object: 'button', size: 116 },
  { object: 'egg', size: 156 },
  { object: 'clock', size: 146 },
  { object: 'mint', size: 104 },
  { object: 'tennis', size: 124 },
  { object: 'lens', size: 132 },
  { object: 'plate', size: 170 },
  { object: 'button', size: 74 },
];
