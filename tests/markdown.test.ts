import {expect,it} from 'vitest';
import {markdown} from '../packages/ui/markdown';

it('renders lists, tables and code without embedding external resources',()=>{
  const text=markdown('1. First\n2. Second\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n`x`');
  expect(text).toContain('<ol>');
  expect(text).toContain('<table>');
  expect(text).toContain('<code>x</code>');
  const unsafe=markdown('<script>outside</script> ![remote](https://example.org) [go](https://example.org)');
  expect(unsafe).not.toMatch(/<(?:script|img|a)\b/);
});
