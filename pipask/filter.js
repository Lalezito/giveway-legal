// Same rules as Core/Sources/PipAskCore/WordFilter.swift (the Swift tests are the reference; web/filter_test.js checks parity).
(function (root) {
  var LEET = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s", "€": "e" };
  function fold(s) { return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(); }
  function tokenize(text) {
    var f = fold(text), cleaned = "";
    for (var ch of f) {
      if (LEET[ch]) cleaned += LEET[ch];
      else if (/\p{L}|'/u.test(ch)) cleaned += ch;
      else cleaned += " ";
    }
    cleaned = cleaned.replace(/'/g, "");
    var raw = cleaned.split(" ").filter(Boolean), out = [], glue = "";
    raw.forEach(function (t) {
      if ([...t].length === 1) glue += t;
      else { if (glue) { out.push(glue); glue = ""; } out.push(t); }
    });
    if (glue) out.push(glue);
    return out;
  }
  function collapse(s) { var o = ""; for (var c of s) if (o[o.length - 1] !== c) o += c; return o; }
  function longRun(s) { return /(.)\1\1/u.test(s); }
  function linkOrContact(text) {
    var l = text.toLowerCase();
    if (/[a-z0-9._%+-]+@[a-z0-9.-]+/.test(l)) return "contact";
    if (/https?:\/\//.test(l) || /www\./.test(l) || /\b[a-z0-9-]+\.(com|net|org|io|me|co|ly|gg|tv|app|xyz|link|page|ru|cn|info|biz|us|mx|es|ar)\b/.test(l)) return "link";
    if (/(^|\s)@[a-z0-9_.]{2,}/.test(l)) return "contact";
    var digits = l.replace(/\D/g, "");
    if (digits.length >= 7 && /\+?\d[\d\s().-]{5,}\d/.test(l)) return "contact";
    return null;
  }
  function check(text, W) {
    var t = (text || "").trim();
    if (!t) return "empty";
    if ([...t].length > 280) return "tooLong";
    var lc = linkOrContact(t); if (lc) return lc;
    var tokens = tokenize(t), joined = " " + tokens.join(" ") + " ";
    for (var p of W.phrases) if (joined.indexOf(" " + p + " ") >= 0) return "phrase";
    var order = ["slur", "threat", "selfHarm", "sexual", "profanity", "insult"];
    for (var tok of tokens) for (var cat of order) {
      var set = W[cat], cands = [tok];
      if (tok.endsWith("es")) cands.push(tok.slice(0, -2));
      if (tok.endsWith("s")) cands.push(tok.slice(0, -1));
      for (var c of cands) {
        if (set.indexOf(c) >= 0) return cat;
        if (longRun(c)) { var cc = collapse(c); if (set.some(function (w) { return collapse(w) === cc; })) return cat; }
      }
    }
    return null;
  }
  root.PipFilter = { check: check, tokenize: tokenize };
  if (typeof module !== "undefined") module.exports = root.PipFilter;
})(typeof window !== "undefined" ? window : globalThis);
