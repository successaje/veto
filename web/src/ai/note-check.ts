// Check what the on-device model read against the note's own words. Pure code, unit-tested.
//
// Gemini Nano reads the note well most of the time, but on real hardware it also copies values
// from the prompt's examples ("peanuts" for a sober note) and invents rules (step-free, quiet,
// vegetarian) the note never mentions. Every extra rule vetoes real places for the whole group,
// and a missed one sends someone somewhere they can't go. So, in both directions:
//
//   1. A rule stays only if the note gives a reason for it: a food, place or need it mentions.
//   2. A few unambiguous phrases (sober, wheelchair or no stairs, pregnant, coeliac) always set
//      their rules.
//
// The cues are English, like the prompts. The person still sees the result and can edit it.

import type { DietTag, Food, PrivateProfile, VenueType } from '../domain/attrs';

const FOOD_CUES: Record<Food, RegExp> = {
  raw_fish: /fish|sushi|sashimi|\braw\b|poke|ceviche|pregnan/,
  shellfish: /shellfish|shrimp|prawn|crab|lobster|oyster|mussel|clam|scallop|seafood/,
  pork: /pork|bacon|\bham\b|halal|kosher|muslim|jewish/,
  beef: /beef|steak|burger|hindu/,
  peanuts: /peanut/,
  tree_nuts: /\bnuts?\b|almond|cashew|walnut|pecan|pistachio|hazelnut/,
  gluten: /gluten|coeliac|celiac|wheat/,
  dairy: /dairy|lactose|milk|vegan/,
  soft_cheese: /cheese|pregnan/,
  eggs: /\beggs?\b|vegan/,
  spicy: /spic|chil+i|\bheat\b|\bhot\b/,
};

const DIET_CUES: Record<DietTag, RegExp> = {
  vegetarian_friendly: /vegetarian|veggie|\bmeat\b/,
  vegan_friendly: /vegan|plant.based/,
  halal: /halal|muslim/,
  kosher: /kosher|jewish/,
  gluten_free_options: /gluten|coeliac|celiac/,
  kid_friendly: /\bkids?\b|child|baby|toddler|\bsons?\b|daughter|famil/,
};

const VENUE_CUES: Record<VenueType, RegExp> = {
  bar_centric: /\bbars?\b|\bpubs?\b|drink|alcohol|sober|booze/,
  fine_dining: /fine.dining|fancy|posh|formal|tablecloth|michelin/,
  fast_casual: /fast.food|fast.casual|\bchains?\b/,
  cafe: /caf[eé]/,
  outdoor_only: /outdoor|outside|terrace|patio/,
  late_night: /\blate\b|night|early|bedtime/,
};

const STEP_FREE_CUE =
  /wheelchair|\bsteps?\b|stair|access|mobility|crutch|walker|\bcane\b|knee|\bhip\b|pram|stroller|buggy|ramp|\blift\b|elevator/;
const QUIET_CUE = /loud|nois|quiet|migraine|hearing|sensory|\bcalm\b|conversation/;
const ALCOHOL_CUE = /drink|alcohol|sober|sobriety|booze|\bbars?\b|\bpubs?\b|recovery/;

// Unambiguous words whose rules must never be missed.
const SOBER =
  /\bsober\b|sobriety|in recovery|don.?t drink|do not drink|no (alcohol|booze)|alcohol.free|teetotal/;
const STEP_FREE = /wheelchair|step.free|no (stairs|steps)|can.?t (do|manage|climb) (stairs|steps)/;
const PREGNANT = /pregnan/;
const COELIAC = /coeliac|celiac/;

// Numbers spelled out ("twenty dollars", "half an hour") can't be checked against the digits.
const NUMBER_WORDS =
  /\b(ten|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|half|quarter|hour|hours)\b/;

const add = <T>(list: T[], ...items: T[]): T[] => [...new Set([...list, ...items])];

/** The profile the model read, with unsupported rules removed and unmissable ones added. */
export function checkAgainstNote(p: PrivateProfile, note: string): PrivateProfile {
  const text = note.toLowerCase();
  const said = (n: number | null) =>
    n != null && (new RegExp(`(^|[^0-9])${n}([^0-9]|$)`).test(text) || NUMBER_WORDS.test(text));
  const nameKey = (name: string) =>
    name
      .toLowerCase()
      .replace(/^the\s+/, '')
      .trim();
  const h = p.hard;

  const hard: PrivateProfile['hard'] = {
    ...h,
    avoidFoods: h.avoidFoods.filter((f) => FOOD_CUES[f].test(text)),
    avoidVenueTypes: h.avoidVenueTypes.filter((v) => VENUE_CUES[v].test(text)),
    requireDietTags: h.requireDietTags.filter((t) => DIET_CUES[t].test(text)),
    needsStepFree: h.needsStepFree && STEP_FREE_CUE.test(text),
    needsQuiet: h.needsQuiet && QUIET_CUE.test(text),
    avoidAlcoholFocus: h.avoidAlcoholFocus && ALCOHOL_CUE.test(text),
    maxPerPerson: said(h.maxPerPerson) ? h.maxPerPerson : null,
    maxTravelMin: said(h.maxTravelMin) ? h.maxTravelMin : null,
    avoidNames: h.avoidNames.filter((n) => nameKey(n) && text.includes(nameKey(n))),
  };

  if (SOBER.test(text)) {
    hard.avoidAlcoholFocus = true;
    hard.avoidVenueTypes = add(hard.avoidVenueTypes, 'bar_centric');
  }
  if (STEP_FREE.test(text)) hard.needsStepFree = true;
  if (PREGNANT.test(text)) hard.avoidFoods = add(hard.avoidFoods, 'raw_fish', 'soft_cheese');
  if (COELIAC.test(text)) hard.requireDietTags = add(hard.requireDietTags, 'gluten_free_options');

  return { ...p, hard };
}
