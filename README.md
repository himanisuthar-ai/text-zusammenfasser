# Text-Zusammenfasser

**Demo:** https://himanisuthar-ai.github.io/text-zusammenfasser/

Lange E-Mails, Briefe oder Artikel schnell verstehen. Das Werkzeug wählt die wichtigsten Sätze aus, findet Schlüsselwörter sowie Termine und Fristen. Deutsch und Englisch werden automatisch erkannt.

*Understand long emails, letters or articles quickly: key sentences, keywords, dates and deadlines. German and English are detected automatically.*

## Wie es funktioniert (extraktive Zusammenfassung)
1. Text in Sätze teilen. Abkürzungen wie „z.B.“ oder Datumsangaben wie „14. Januar“ beenden keinen Satz.
2. Stoppwörter entfernen (der, die, und, …) und zählen, wie oft jedes Wort vorkommt.
3. Jeder Satz bekommt eine Punktzahl aus der Häufigkeit seiner Wörter. Sätze mit Zahlen oder Aufforderungen („Bitte …“, „bis zum …“) bekommen einen Bonus.
4. Die besten Sätze werden in der ursprünglichen Reihenfolge angezeigt. Die Länge ist einstellbar.

**KI-Modus (optional):** Mit eigenem Anthropic-API-Schlüssel erklärt Claude den Text in einfacher Sprache: Worum geht es, was muss ich tun, welche Fristen gibt es, schwierige Wörter.

## Technik
HTML · CSS · JavaScript · Worthäufigkeit (NLP-Grundlagen) · reguläre Ausdrücke · Claude API

## Was ich gelernt habe
- Unterschied zwischen extraktiver (Sätze auswählen) und abstraktiver Zusammenfassung (KI schreibt neu)
- Warum Satztrennung im Deutschen schwierig ist (Ordinalzahlen, Abkürzungen)
- Datenschutz: sensible Texte nur lokal verarbeiten
