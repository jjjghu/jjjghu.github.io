import { describe, expect, it } from 'vitest';
import { serializeJson, isHttpUrl } from './security';
import { readFrontmatter } from './frontmatter.mjs';

describe('HTML and URL boundaries', () => {
  it('round-trips script-closing payloads without creating HTML', () => {
    const value = { title: '</ScRiPt ><img src=x onerror=alert(1)>\u2028\u2029' };
    const output = serializeJson(value);
    expect(output).not.toContain('<');
    expect(JSON.parse(output)).toEqual(value);
  });
  it.each(['javascript:alert(1)', 'data:text/html,test', '//evil.example', 'https://user:pass@example.com', 'https://example.com/\n'])('rejects unsafe URL %s', value => {
    expect(isHttpUrl(value)).toBe(false);
  });
  it('accepts a problem URL', () => expect(isHttpUrl('https://leetcode.cn/problems/two-sum/')).toBe(true));
});

describe('frontmatter', () => {
  it('parses quoted YAML and CRLF without reading metadata from the body', () => {
    expect(readFrontmatter('---\r\ntitle: "A: B"\r\nproblem_id: "1"\r\n---\r\nproblem_id: "evil"')).toEqual({ title: 'A: B', problem_id: '1' });
  });
  it('rejects duplicate keys', () => expect(() => readFrontmatter('---\ntitle: a\ntitle: b\n---\n')).toThrow());
});
