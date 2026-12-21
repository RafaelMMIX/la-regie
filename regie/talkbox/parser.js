/* TalkBox — lecture des messages du chat Twitch (protocole IRC). */
(function (global) {
  'use strict';

  const TAG_ESCAPES = { s: ' ', ':': ';', '\\': '\\', r: '\r', n: '\n' };

  function unescapeTag(value) {
    return value.replace(/\\(.?)/g, (_, c) => (c in TAG_ESCAPES ? TAG_ESCAPES[c] : c));
  }

  function parseIrc(line) {
    if (!line) return null;
    let i = 0;
    const tags = {};
    let prefix = null;

    if (line[0] === '@') {
      const sp = line.indexOf(' ');
      if (sp < 0) return null;
      for (const part of line.slice(1, sp).split(';')) {
        const eq = part.indexOf('=');
        const key = eq < 0 ? part : part.slice(0, eq);
        tags[key] = eq < 0 ? '' : unescapeTag(part.slice(eq + 1));
      }
      i = sp + 1;
    }

    if (line[i] === ':') {
      const sp = line.indexOf(' ', i);
      if (sp < 0) return null;
      prefix = line.slice(i + 1, sp);
      i = sp + 1;
    }

    let middle;
    let trailing = null;
    const ti = line.indexOf(' :', i);
    if (ti >= 0) {
      middle = line.slice(i, ti);
      trailing = line.slice(ti + 2);
    } else {
      middle = line.slice(i);
    }
    const params = middle.split(' ').filter(Boolean);
    const command = params.shift();
    if (!command) return null;
    if (trailing !== null) params.push(trailing);
    return { tags, prefix, command, params };
  }

  function parseBadges(tag) {
    if (!tag) return [];
    return tag.split(',').map((b) => b.split('/')[0]).filter(Boolean);
  }

  // Découpe le texte en morceaux "texte" et "emote".
  // Twitch compte les positions en caractères Unicode, d'où Array.from.
  function splitEmotes(text, emotesTag) {
    const chars = Array.from(text);
    if (!emotesTag) return text ? [{ t: 'text', v: text }] : [];
    const ranges = [];
    for (const group of emotesTag.split('/')) {
      const [id, positions] = group.split(':');
      if (!id || !positions) continue;
      for (const r of positions.split(',')) {
        const [a, b] = r.split('-').map(Number);
        if (Number.isInteger(a) && Number.isInteger(b) && a <= b && b < chars.length) {
          ranges.push({ a, b, id });
        }
      }
    }
    ranges.sort((x, y) => x.a - y.a);
    const parts = [];
    let cur = 0;
    for (const r of ranges) {
      if (r.a < cur) continue;
      if (r.a > cur) parts.push({ t: 'text', v: chars.slice(cur, r.a).join('') });
      parts.push({ t: 'emote', id: r.id, v: chars.slice(r.a, r.b + 1).join('') });
      cur = r.b + 1;
    }
    if (cur < chars.length) parts.push({ t: 'text', v: chars.slice(cur).join('') });
    return parts;
  }

  function toChatMessage(m) {
    const login = (m.prefix || '').split('!')[0].toLowerCase();
    let text = m.params[1] != null ? m.params[1] : '';
    let action = false;
    if (text.startsWith('\u0001ACTION ') && text.endsWith('\u0001')) {
      text = text.slice(8, -1);
      action = true;
    }
    return {
      id: m.tags.id || Date.now() + '-' + Math.random().toString(36).slice(2),
      login,
      name: m.tags['display-name'] || login,
      color: m.tags.color || '',
      badges: parseBadges(m.tags.badges),
      parts: splitEmotes(text, m.tags.emotes),
      text,
      action,
      first: m.tags['first-msg'] === '1',
    };
  }

  function cleanChannel(input) {
    return (input || '')
      .trim()
      .toLowerCase()
      .replace(/^.*twitch\.tv\//, '')
      .replace(/^[#@]/, '')
      .split(/[/?#]/)[0]
      .replace(/[^a-z0-9_]/g, '');
  }

  const api = { parseIrc, parseBadges, splitEmotes, toChatMessage, cleanChannel };
  global.ChatParser = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
