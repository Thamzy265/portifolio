import { describe, expect, it } from 'vitest';
import { htmlText } from './helpers/pdf';

describe('htmlText entities', () => {
  it('decodes common named, decimal and hex entities', () => {
    expect(htmlText('<p>a&nbsp;b &amp; c &mdash; d &ndash; e &middot; f &rsquo;g&hellip; &#8212; &#x2014; &eacute;</p>')).toBe(' a b & c \u2014 d \u2013 e \u00b7 f \u2019g\u2026 \u2014 \u2014 \u00e9 ');
  });

  it('fails with a clear message on an entity it does not know, instead of dropping it', () => {
    expect(() => htmlText('<p>x &bogus; y</p>')).toThrow(/Unknown HTML entity &bogus;/);
  });
});
