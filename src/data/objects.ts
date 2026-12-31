import bands from '../objects/bands.svg?url';
import button from '../objects/button.svg?raw';
import chainring from '../objects/chainring.svg?raw';
import clock from '../objects/clock.svg?raw';
import coin from '../objects/coin.svg?raw';
import counter from '../objects/counter.svg?raw';
import egg from '../objects/egg.svg?raw';
import lens from '../objects/lens.svg?raw';
import mint from '../objects/mint.svg?raw';
import moon from '../objects/moon.svg?raw';
import orange from '../objects/orange.svg?raw';
import plate from '../objects/plate.svg?raw';
import record from '../objects/record.svg?raw';
import summit from '../objects/summit.svg?raw';
import tennis from '../objects/tennis.svg?raw';
import tile from '../objects/tile.svg?raw';

/** Every round thing. Holes are drawn in currentColor, so they show the page behind. */
const objects = {
  // A detailed drawing, so it's loaded once as a picture instead of repeated in the page.
  bands: `<image href="${bands}" width="100" height="100" />`,
  button,
  chainring,
  clock,
  coin,
  counter,
  egg,
  lens,
  mint,
  moon,
  orange,
  plate,
  record,
  summit,
  tennis,
  tile,
};

export type ObjectName = keyof typeof objects;

/** The drawing without its <svg> wrapper. Ids are made unique so copies on one page don't clash. */
export function objectMarkup(name: ObjectName, uid: string): string {
  return objects[name]
    .replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, '')
    .replace(/id="(\w+)"/g, `id="$1-${uid}"`)
    .replace(/url\(#(\w+)\)/g, `url(#$1-${uid})`);
}
