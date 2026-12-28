import type { GlossRule } from '../../../types';
import { moveToFront } from './helpers';

export const frontTimeWords: GlossRule = {
  name: 'frontTimeWords',
  describe:
    'ASL establishes time first and the event second, so "I am going tomorrow" becomes TOMORROW ME GO.',
  apply(tokens, ctx) {
    // Indices, not object identity — see placeNegation for why.
    const timeIndices = new Set(
      tokens.filter((t) => !t.dropped && ctx.lexicon.timeWords.has(t.lower)).map((t) => t.index),
    );
    if (timeIndices.size === 0) return { tokens };

    const glossed = tokens.map((t) =>
      timeIndices.has(t.index) ? { ...t, gloss: ctx.lexicon.timeWords.get(t.lower) } : t,
    );

    // "Good morning" is a greeting, not a time for an event: GOOD MORNING keeps
    // its order.
    const greeting = (i: number) => tokens[i - 1]?.lower === 'good';
    const fronted = new Set(
      tokens.filter((t, i) => timeIndices.has(t.index) && !greeting(i)).map((t) => t.index),
    );
    if (fronted.size === 0) return { tokens: glossed };

    return {
      tokens: moveToFront(glossed, (t) => fronted.has(t.index)),
      notes: [
        {
          rule: 'frontTimeWords',
          message: `${glossed
            .filter((t) => fronted.has(t.index))
            .map((t) => t.gloss)
            .join(', ')} moved to the front \u2014 ASL sets the time before the event.`,
        },
      ],
    };
  },
};
