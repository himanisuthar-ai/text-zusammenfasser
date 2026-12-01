// Extractive summarizer: picks the most important sentences from a text.
// Method (word frequency): 1) split into sentences, 2) count meaningful words,
// 3) score each sentence by the frequency of its words, 4) keep the best ones
// in their original order.

const STOP_DE = new Set(`aber alle allem allen aller alles als also am an ander andere anderen auch auf aus bei beim bin bis bitte bist da damit dann das dass dem den denn der des dessen die dies diese diesem diesen dieser dieses doch dort du durch ein eine einem einen einer eines er es etwa euch für gegen hat hatte haben hier hin ich ihr ihre ihrem ihren ihrer im in ist ja jede jedem jeden jeder jedes jetzt kann kein keine können man mehr mein meine mit muss müssen nach nicht noch nun nur ob oder ohne sehr sein seine sich sie sind so soll sollen sowie über um und uns unser unsere unter vom von vor war waren was weil wenn wer werden wie wir wird wo zu zum zur zwischen ihnen bzw ca usw unserem unseren unserer unseres möchten gerne gern sehr geehrte geehrter geehrten liebe lieber freundlichen grüßen etwa`.split(/\s+/));
const STOP_EN = new Set(`a about after all also an and any are as at be been but by can could do does for from had has have he her his how i if in into is it its may more most must no not of on or our out she should so some such than that the their them then there these they this to under up was we were what when which who will with would you your`.split(/\s+/));

// Abbreviations that end with a dot but do not end a sentence.
const ABBR = /\b(z\.B|u\.a|d\.h|bzw|usw|ca|Nr|Dr|Str|Abs|ggf|inkl|zzgl|vgl|e\.g|i\.e|etc|Mr|Mrs|St)\.$/i;

export function splitSentences(text) {
  const parts = text.replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9„"])/);
  const out = [];
  for (const p of parts) {
    if (out.length && (ABBR.test(out[out.length - 1]) || /\b\d{1,2}\.$/.test(out[out.length - 1]))) out[out.length - 1] += " " + p;
    else out.push(p);
  }
  return out.filter((s) => s.length > 2);
}

const words = (s) => (s.toLowerCase().match(/[\p{L}\p{N}-]+/gu) || []).filter((w) => w.length > 2);

export function detectLanguage(text) {
  const w = words(text);
  const de = w.filter((x) => STOP_DE.has(x)).length;
  const en = w.filter((x) => STOP_EN.has(x)).length;
  return de >= en ? "de" : "en";
}

export function summarize(text, ratio = 0.3) {
  const lang = detectLanguage(text);
  const stop = lang === "de" ? STOP_DE : STOP_EN;
  const sentences = splitSentences(text);

  // word frequencies without stop words
  const freq = new Map();
  for (const w of words(text)) if (!stop.has(w)) freq.set(w, (freq.get(w) || 0) + 1);
  const max = Math.max(1, ...freq.values());

  const scored = sentences.map((s, i) => {
    const ws = words(s).filter((w) => !stop.has(w));
    const sum = ws.reduce((a, w) => a + (freq.get(w) || 0) / max, 0);
    let score = ws.length ? sum / Math.sqrt(ws.length) : 0; // long sentences are not automatically better
    if (i === 0) score *= 1.2; // the first sentence often names the topic
    if (/\d/.test(s)) score *= 1.1; // dates, amounts and deadlines matter
    if (/\b(bitte|bis zum|frist|spätestens|please|deadline)\b/i.test(s)) score *= 1.3; // things the reader must do
    return { s, i, score };
  });

  const n = Math.max(1, Math.min(sentences.length, Math.round(sentences.length * ratio)));
  const summary = [...scored].sort((a, b) => b.score - a.score).slice(0, n).sort((a, b) => a.i - b.i).map((x) => x.s);

  // keywords: frequent words, longer words first on ties (German compounds carry meaning)
  const keywords = [...freq.entries()]
    .filter(([w]) => w.length > 3 && !/^\d+$/.test(w))
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, 8).map(([w]) => w);

  // dates like 15.01.2027 or "15. Januar"
  const dates = [...new Set(text.match(/\b\d{1,2}\.\s?(?:\d{1,2}\.\d{2,4}|(?:Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)(?:\s\d{4})?)/g) || [])];

  const wordCount = (text.match(/\S+/g) || []).length;
  return {
    lang, summary, keywords, dates,
    stats: { sentences: sentences.length, words: wordCount, minutes: Math.max(1, Math.round(wordCount / 200)), kept: n },
  };
}

// Invented example letter for the demo (no real person or office).
export const SAMPLE_TEXT = `Sehr geehrte Frau Muster,

vielen Dank für Ihre Bewerbung um die Stelle als IT-Support-Mitarbeiterin in unserem Unternehmen. Wir haben Ihre Unterlagen mit großem Interesse gelesen. Gerne möchten wir Sie persönlich kennenlernen und laden Sie zu einem Vorstellungsgespräch ein.

Das Gespräch findet am 14. Januar 2027 um 10:00 Uhr in unserem Büro in der Beispielstraße 12 in Berlin statt. Bitte melden Sie sich am Empfang im Erdgeschoss. Das Gespräch dauert etwa 45 Minuten. Sie sprechen mit Frau Schmidt aus der IT-Abteilung und Herrn Weber aus der Personalabteilung.

Bitte bringen Sie einen gültigen Ausweis sowie Kopien Ihrer Zeugnisse mit. Falls Sie eine Anerkennung Ihres ausländischen Abschlusses haben, bringen Sie diese bitte ebenfalls mit. Im Gespräch möchten wir auch kurz testen, wie Sie ein typisches Problem im IT-Support lösen würden. Dafür brauchen Sie keine Vorbereitung.

Bitte bestätigen Sie den Termin bis zum 8. Januar 2027 per E-Mail. Wenn Sie an diesem Tag keine Zeit haben, nennen Sie uns bitte zwei andere Termine. Die Fahrtkosten können wir leider nicht erstatten. Das Büro erreichen Sie gut mit der S-Bahn, Haltestelle Rathaus Steglitz.

Wir freuen uns auf das Gespräch mit Ihnen.

Mit freundlichen Grüßen
Musterfirma Digital GmbH, Personalabteilung`;
