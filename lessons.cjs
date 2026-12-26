'use strict';

// Build the lesson index directly from the distributed Markdown. No browser,
// generated book HTML, network connection, or working-directory change needed.
const fs = require('node:fs');
const path = require('node:path');
const katex = require('katex');
const { diagram } = require('./textbook/plot.cjs');

const CHAPTERS = 54;
const chapterId = n => String(n).padStart(2, '0');
const plain = html => html.replace(/<[^>]*>/g, '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attr = tex => tex.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function render(source, number, marked) {
  // Protect TeX from Markdown emphasis, tables and backslash escaping.
  const equations = [];
  const tokenized = source.replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g,
    (_, block, inline) => {
      const display = block !== undefined;
      const tex = (block ?? inline).trim();
      let html;
      try {
        html = katex.renderToString(tex, {
          displayMode: display,
          throwOnError: true,
          output: 'html',
          strict: 'ignore',
          trust: false,
          macros: {
            '\\ket': '\\lvert #1\\rangle',
            '\\bra': '\\langle #1\\rvert',
            '\\Tr': '\\operatorname{Tr}'
          }
        });
      } catch (error) {
        throw new Error('Chapter ' + number + ', formula ' + (equations.length + 1) +
          ' (' + tex + '): ' + error.message);
      }
      const index = equations.length;
      const cls = display ? 'eq' : 'mi';
      equations.push({
        display,
        html: '<span class="' + cls + '" data-tex="' + attr(tex) + '">' + html + '</span>'
      });
      const space = display ? '\n\n' : '';
      return space + 'ZZTEX' + index + 'ZZ' + space;
    });
  if (tokenized.includes('$')) throw new Error('Unpaired TeX delimiter in chapter ' + number);

  let html = marked.parse(tokenized, { async: false })
    .replace(/<p>(ZZTEX(\d+)ZZ)<\/p>/g, (all, token, i) =>
      equations[i].display ? '<div class="disp">' + token + '</div>' : all)
    .replace(/ZZTEX(\d+)ZZ/g, (_, i) => equations[i].html)
    .replace(/第\s*(\d{1,2})\s*章/g, (text, n) => {
      if (+n < 1 || +n > CHAPTERS) return text;
      return '<a class="ref" href="#c' + chapterId(+n) + '">' + text + '</a>';
    });

  // The chapter illustration belongs at the end of the first lesson.
  const figure = diagram(number);
  if (figure) {
    const next = html.indexOf('<h2>', html.indexOf('<h2>') + 1);
    const position = next === -1 ? html.length : next;
    html = html.slice(0, position) + figure + html.slice(position);
  }
  return html;
}

// book[chapter] = {title, ks: ["1.1", ...]}
// table["1.1"] = {name, body}; the first lesson includes the chapter introduction.
module.exports = async function lessons() {
  const { marked } = await import('marked');
  const book = {};
  const table = {};

  for (let number = 1; number <= CHAPTERS; number++) {
    const file = path.join(__dirname, 'textbook', chapterId(number) + '.md');
    const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '').trim();
    const [heading, ...paragraphs] = text.split('\n');
    if (!heading.startsWith('# ')) throw new Error('Missing title in chapter ' + number);

    const html = render(paragraphs.join('\n').trim(), number, marked);
    const headings = [...html.matchAll(/<h2>([\s\S]*?)<\/h2>/g)];
    if (!headings.length) throw new Error('No sections in chapter ' + number);
    const intro = html.slice(0, headings[0].index);
    const ks = headings.map((section, i) => {
      const key = number + '.' + (i + 1);
      const start = section.index + section[0].length;
      const end = headings[i + 1]?.index ?? html.length;
      table[key] = {
        name: plain(section[1]),
        body: (i === 0 ? intro : '') + html.slice(start, end)
      };
      return key;
    });
    book[number] = { title: plain(heading.slice(2)), ks };
  }
  return { book, table };
};
