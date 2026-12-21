const EXTRA_BLOCKED = [];
const ALLOWED = ['shiitake'];

const isBlockedName = (() => {
  const list = (b64) => atob(b64).split(' ');
  const pattern = (w) => w.match(/(.)\1*/g).map(run => `${run[0]}{${run.length},}`).join('');
  const anywhere = [...list('ZnVjayBmdWsgZmNrIG1vdGhlcmZ1Y2sgc2hpdCBiaXRjaCBuaWdnZXIgbmlnZ2EgZmFnZ290IGZhZ2dpdCByZXRhcmQgd2hvcmUgc2x1dCBwZW5pcyBwdXNzeSB2YWdpbmEgZGlsZG8gaml6eiBiaWdvdCBhc3Nob2xlIGFyc2Vob2xlIGRpY2toZWFkIGNvY2tzdWNrIGJhc3RhcmQgd2Fua2VyIHdldGJhY2sgYmVhcm5lciB0b3dlbGhlYWQgcmFnaGVhZCBzaGl0aGVhZCBkdW1iYXNzIGphY2thc3M='), ...EXTRA_BLOCKED].map(w => new RegExp(pattern(w)));
  const alone = list('YXNzIGFyc2UgYXNzZXMgY3VtIGNvY2sgZGljayBkaWNrcyBjdW50IGN1bnRzIHBpc3MgdGl0IHRpdHMgdGl0dGllcyBmYWcgZmFncyBzcGljIGtpa2UgY2hpbmsgZ29vayBjb29uIGR5a2UgdHJhbm55IHBha2kgaG9lIGhvZXMgcmFwZSByYXBpc3QgcG9ybiBzZXggYm9vYiBib29icyBkYW1uIGNyYXAgd3RmIHN0ZnUga3lzIG5hemkgaGl0bGVyIGtraw==').map(w => new RegExp(`^${pattern(w)}s*$`));
  const strong = list('ZnVjayBuaWdnZXIgbmlnZ2EgZmFnZ290').map(w => new RegExp(pattern(w)));

  const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', '$': 's', '!': 'i', '|': 'i' };

  function check(input) {
    const text = ALLOWED.reduce((t, w) => t.split(w).join(' '), input);
    const words = text.split(/[^a-z]+/).filter(Boolean);
    const joined = words.join('');
    const glued = text.replace(/[^a-z]+/g, ' ').replace(/\b([a-z]) (?=[a-z]\b)/g, '$1').split(' ');
    return [...words, ...glued].some(w => anywhere.some(r => r.test(w)) || alone.some(r => r.test(w)))
      || strong.some(r => r.test(joined));
  }

  return (name) => {
    const plain = name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const unleet = plain.replace(/\S+/g, part =>
      /[a-z]/.test(part) ? part.replace(/[0134578@$!|]/g, c => LEET[c]) : part);
    return check(plain) || check(unleet);
  };
})();
