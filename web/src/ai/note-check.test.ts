import { describe, expect, it } from 'vitest';
import { emptyProfile, type PrivateProfile } from '../domain/attrs';
import { checkAgainstNote } from './note-check';

const read = (hard: Partial<PrivateProfile['hard']>): PrivateProfile => {
  const p = emptyProfile();
  return { ...p, hard: { ...p.hard, ...hard } };
};

describe('checkAgainstNote: numbers and names', () => {
  it('keeps limits the note states and drops numbers it never mentions', () => {
    const p = checkAgainstNote(read({ maxPerPerson: 20, maxTravelMin: 25 }), 'I can do about $20 a head.');
    expect(p.hard.maxPerPerson).toBe(20);
    expect(p.hard.maxTravelMin).toBeNull();
  });

  it('does not match a number inside a longer one', () => {
    expect(checkAgainstNote(read({ maxPerPerson: 15 }), 'the 150th day').hard.maxPerPerson).toBeNull();
  });

  it('trusts numbers when the note spells them out', () => {
    expect(checkAgainstNote(read({ maxTravelMin: 30 }), 'Half an hour away at most.').hard.maxTravelMin).toBe(
      30,
    );
  });

  it('keeps only place names the note contains, ignoring case and a leading "The"', () => {
    const p = checkAgainstNote(
      read({ avoidNames: ['The Tap Room', 'The Rusty Mug'] }),
      'My ex works at the tap room, so not there.',
    );
    expect(p.hard.avoidNames).toEqual(['The Tap Room']);
  });
});

// Real outputs from Gemini Nano in Chrome 157 on the demo notes.
describe('checkAgainstNote: rules the note gives no reason for', () => {
  it('drops a food copied from the prompt examples', () => {
    const note =
      "Eight months sober. I'm fine with restaurants that serve drinks, just not places where drinking is the main thing.";
    const p = checkAgainstNote(read({ avoidFoods: ['peanuts'] }), note);
    expect(p.hard.avoidFoods).toEqual([]);
  });

  it('drops diet tags and foods a pregnancy note never mentions', () => {
    const note =
      "I'm 14 weeks pregnant and haven't told anyone yet. No raw fish or soft cheese for me, and I'd rather not be somewhere that's mostly a bar.";
    const p = checkAgainstNote(
      read({
        avoidFoods: ['raw_fish', 'soft_cheese', 'eggs'],
        avoidVenueTypes: ['bar_centric'],
        requireDietTags: ['vegetarian_friendly', 'gluten_free_options', 'kid_friendly'],
        needsStepFree: true,
        needsQuiet: true,
      }),
      note,
    );
    expect(p.hard.avoidFoods).toEqual(['raw_fish', 'soft_cheese']);
    expect(p.hard.avoidVenueTypes).toEqual(['bar_centric']);
    expect(p.hard.requireDietTags).toEqual([]);
    expect(p.hard.needsStepFree).toBe(false);
    expect(p.hard.needsQuiet).toBe(false);
  });

  it('keeps rules the note does give a reason for', () => {
    const p = checkAgainstNote(
      read({ needsStepFree: true, needsQuiet: true, requireDietTags: ['halal'] }),
      'My knee is bad so no stairs. Loud places give me migraines. Halal only.',
    );
    expect(p.hard).toMatchObject({ needsStepFree: true, needsQuiet: true, requireDietTags: ['halal'] });
  });
});

describe('checkAgainstNote: words that always set their rule', () => {
  it('sober means no drinking-focused places, even when the model read nothing', () => {
    const p = checkAgainstNote(read({}), "I'm sober, so nowhere that's mainly a bar or about the drinks.");
    expect(p.hard.avoidAlcoholFocus).toBe(true);
    expect(p.hard.avoidVenueTypes).toEqual(['bar_centric']);
  });

  it('wheelchair means step-free; pregnant means no raw fish or soft cheese; coeliac means gluten-free', () => {
    expect(checkAgainstNote(read({}), 'I use a wheelchair.').hard.needsStepFree).toBe(true);
    expect(checkAgainstNote(read({}), 'My knee is bad, so no stairs.').hard.needsStepFree).toBe(true);
    expect(checkAgainstNote(read({}), "I'm pregnant.").hard.avoidFoods).toEqual(['raw_fish', 'soft_cheese']);
    expect(checkAgainstNote(read({}), 'Coeliac.').hard.requireDietTags).toEqual(['gluten_free_options']);
  });

  it('does not add anything to an ordinary note', () => {
    expect(checkAgainstNote(read({}), 'Honestly anything works. I love Thai food.').hard).toEqual(
      emptyProfile().hard,
    );
  });
});
