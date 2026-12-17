import violetArtworkUrl from '../../../art/source/sprites/results/female/violet/axem-violet-battle-pose.png?url';
import superVioletArtworkUrl from '../../../art/source/sprites/results/female/violet/super-violet.png?url';
import pinkArtworkUrl from '../../../art/source/sprites/references/axem-pink/axem-pink-battle-pose.png?url';
import superPinkArtworkUrl from '../../../art/source/sprites/references/axem-pink/super-pink.png?url';
import orangeArtworkUrl from '../../../art/source/sprites/results/male/axem-orange/axem-orange-battle-pose.png?url';
import superOrangeArtworkUrl from '../../../art/source/sprites/results/male/axem-orange/super-orange.png?url';
import whiteArtworkUrl from '../../../art/source/sprites/results/male/axem-white/axem-white-battle-pose.png?url';
import superWhiteArtworkUrl from '../../../art/source/sprites/results/male/axem-white/super-white/super-white-battle-pose.png?url';
import redArtworkUrl from '../../../art/source/sprites/references/axem-red/axem-red-aura-battle-channelling-pose.png?url';
import superRedArtworkUrl from '../../../art/source/sprites/references/axem-red/super-red/super-red-idle.png?url';

import orangeRun from '../../../art/source/sprites/results/male/axem-orange/axem-orange-run.png?url';
import whiteRun from '../../../art/source/sprites/results/male/axem-white/axem-white-run.png?url';
import redRun from '../../../art/source/sprites/references/axem-red/axem-red-aura-channelling-run.png?url';

import whiteBike from '../../../art/source/sprites/results/male/axem-white/axem-white-bike.png?url';
import redBike from '../../../art/source/sprites/references/axem-red/axem-red-bike.png?url';

export const DEFAULT_RANGER_GENDER = 'male';

export const spriteKeyFor = (id, gender = DEFAULT_RANGER_GENDER, transformed = false) =>
  'ranger-' + gender + '-' + id + (transformed ? '-super' : '');

const ART = Object.freeze({
  violet: [violetArtworkUrl, superVioletArtworkUrl],
  pink: [pinkArtworkUrl, superPinkArtworkUrl],
  orange: [orangeArtworkUrl, superOrangeArtworkUrl],
  white: [whiteArtworkUrl, superWhiteArtworkUrl],
  red: [redArtworkUrl, superRedArtworkUrl],
});

export const spriteUrlFor = (id, _gender = DEFAULT_RANGER_GENDER, transformed = false) =>
  ART[id]?.[transformed ? 1 : 0] ?? orangeArtworkUrl;

export const menuSpriteKeyFor = (id, gender = 'male') => 'menu-ranger-' + gender + '-' + id;
export const menuSpriteUrlFor = (id, gender = 'male') => spriteUrlFor(id, gender, true);
export const maleAnimationKey = (id, action) => 'axem-' + id + '-' + action;

// Orange's bike strip is a public minigame asset, so Vite serves it from BASE_URL.
// The other two strips live in the immutable sprite source directories.
const orangeBikeUrl = import.meta.env.BASE_URL + 'minigames/assets/races/axem-orange-bike.png';
const ANIMATION_STRIPS = Object.freeze({
  violet: Object.freeze({ run: null, bike: null }),
  pink: Object.freeze({ run: null, bike: null }),
  orange: Object.freeze({ run: orangeRun, bike: orangeBikeUrl }),
  white: Object.freeze({ run: whiteRun, bike: whiteBike }),
  red: Object.freeze({ run: redRun, bike: redBike }),
});

export const maleAnimationUrl = (id, action) => ANIMATION_STRIPS[id]?.[action] ?? null;
