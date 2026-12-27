import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const html = readFileSync('cv-source/cv.html', 'utf8');
const pdfBytes = readFileSync('public/cv/William-Nasoni-CV.pdf');
const pdf = pdfBytes.toString('latin1');

describe('CV source (PM decision 2026-12-21)', () => {
  it('says 8 years, 8 countries and 10+ production systems', () => {
    expect(html).toContain('8 years embedded');
    expect(html).toContain('10+ production systems across 8 countries');
    expect(html).not.toMatch(/\b7 years\b/);
    expect(html).not.toMatch(/\b6 countries\b/);
  });

  it('the generated PDF is present', () => {
    expect(statSync('public/cv/William-Nasoni-CV.pdf').size).toBeGreaterThan(10_000);
  });

  it('the PDF has exactly 2 pages', () => {
    // /Type /Page (page object) but not /Type /Pages (page tree)
    const pages = pdf.match(/\/Type\s*\/Page(?![A-Za-z])/g) ?? [];
    expect(pages).toHaveLength(2);
  });

  it('the PDF embeds Carlito (not a fallback font)', () => {
    expect(pdf).toMatch(/\/BaseFont\s*\/[A-Z]{6}\+Carlito/);
    expect(pdf).not.toMatch(/DejaVu/i);
  });

  it('the PDF was generated from the current cv.html', () => {
    const want = readFileSync('cv-source/pdf-source.sha256', 'utf8').trim();
    const have = createHash('sha256').update(readFileSync('cv-source/cv.html')).digest('hex');
    expect(want).toBe(have);
  });
});
