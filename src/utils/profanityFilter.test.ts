import { describe, expect, it } from 'vitest';
import { containsProfanity } from './profanityFilter';

describe('containsProfanity', () => {
  it.each(['mierda', 'Eres un PENDEJO', 'sh1t', 'b!tch', 'hijo de puta'])('blocks "%s"', text => {
    expect(containsProfanity(text)).toBe(true);
  });

  it.each(['¡mierda!', 'puta!', '(mierda)'])('blocks "%s" next to punctuation', text => {
    expect(containsProfanity(text)).toBe(true);
  });

  it.each(['El artículo es interesante', 'un vehículo nuevo', '¡Qué ridículo!', 'Hello, class!'])(
    'allows "%s", which only contains a blocked word as a fragment',
    text => {
      expect(containsProfanity(text)).toBe(false);
    }
  );
});
