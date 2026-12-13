---
title: "Japanese pitch accent numbers: what [0], [1], [2] and [3] mean"
description: "How to read the pitch accent numbers in Japanese dictionaries and flashcards: what 0, 1, 2 and 3 mean, how to count morae, and how to turn any number into highs and lows."
slug: japanese-pitch-accent-numbers
route: /koinori/guides/japanese-pitch-accent-numbers
app: koinori
primaryKeyword: japanese pitch accent numbers
secondaryKeywords: [pitch accent numbers, japanese pitch accent notation, pitch accent 0 meaning, japanese accent dictionary numbers, how to read pitch accent]
campaign: guide-pitch-numbers
howTo: true
status: draft
updated: 2026-12-13
review: "Every Japanese example needs a native speaker's check before publishing (same reviewer as koinori K21). Accent numbers are from UniDic 2.1.2 (unidic-lite 1.0.8), looked up by script on 13 Dec 2026, including the two accents UniDic lists for 卵."
imageSlots:
  - "Beside \"Step 3\": a worked diagram of くだもの [2], one dot per mora, the drop after the second dot and the particle low."
sources:
  - title: "NINJAL: UniDic, the electronic dictionary the accent numbers on this page come from"
    url: https://clrd.ninjal.ac.jp/unidic/
    checked: 2026-12-13
  - title: "unidic-lite (UniDic 2.1.2 packaged for Python), the copy used for the lookups"
    url: https://github.com/polm/unidic-lite
    checked: 2026-12-13
  - title: "CiNii Books: NHK日本語発音アクセント新辞典 (NHK Broadcasting Culture Research Institute, 2016)"
    url: https://ci.nii.ac.jp/ncid/BB21277659
    checked: 2026-12-13
  - title: "OJAD, the Online Japanese Accent Dictionary (University of Tokyo)"
    url: https://www.gavo.t.u-tokyo.ac.jp/ojad/eng/pages/home
    checked: 2026-12-13
  - title: "Wikipedia: Japanese pitch accent (initial lowering)"
    url: https://en.wikipedia.org/wiki/Japanese_pitch_accent
    checked: 2026-12-13
---

# Japanese pitch accent numbers: what [0], [1], [2] and [3] mean

Look a word up in a Japanese accent dictionary, or in many flashcard decks and dictionary apps, and you will see a small number next to it: 橋 [2], 箸 [1], 端 [0]. That number is the whole of the word's pitch accent, packed into one digit. Once you can read it, you can say any word you look up with the right melody.

## What the number means

The number says **after which mora the pitch falls**.

- **0**: it never falls. The word is flat (heiban), and a particle after it stays high.
- **1**: it falls after the first mora (atamadaka).
- **2, 3, 4 and so on**: it falls after that mora. If the number is **smaller** than the word's length in morae, the drop is inside the word (nakadaka). If it **equals** the length, the drop comes after the word, on the particle (odaka).

That is all. The rest of the melody follows from two rules of standard Tokyo Japanese: the first and second morae differ in pitch, and once the pitch falls it stays low.

## Step 1: count the morae

A mora is one beat. Count one for each kana, with three adjustments:

- a small ゃ, ゅ or ょ joins the kana before it: きょ is one mora;
- ん counts as one mora on its own;
- the small っ counts as one mora, and so does the second half of a long vowel.

So くだもの is four morae (ku-da-mo-no) and みずうみ is four (mi-zu-u-mi).

## Step 2: mark the drop

Find the mora with the number you were given, and put a mark after it. With [0], put no mark at all.

## Step 3: fill in the highs and lows

1. Everything after the mark is low, including the particle.
2. If the mark is after the first mora, that mora is high. Otherwise the first mora is low.
3. Every other mora before the mark is high.
4. With [0], the first mora is low and everything after it is high, particle included.

## Worked examples

These come from UniDic, the dictionary of Japan's National Institute for Japanese Language and Linguistics, shown with が after each word. ↓ marks the drop.

| Word | Reading | Morae | Number | Pattern | With が | Pitch |
|---|---|---|---|---|---|---|
| 桜 (cherry blossom) | さくら | 3 | 0 | heiban | さくらが | LHH-H |
| 猫 (cat) | ねこ | 2 | 1 | atamadaka | ね↓こが | HL-L |
| 家族 (family) | かぞく | 3 | 1 | atamadaka | か↓ぞくが | HLL-L |
| 果物 (fruit) | くだもの | 4 | 2 | nakadaka | くだ↓ものが | LHLL-L |
| 湖 (lake) | みずうみ | 4 | 3 | nakadaka | みずう↓みが | LHHL-L |
| 山 (mountain) | やま | 2 | 2 | odaka | やま↓が | LH-L |
| 男 (man) | おとこ | 3 | 3 | odaka | おとこ↓が | LHH-L |
| 弟 (younger brother) | おとうと | 4 | 4 | odaka | おとうと↓が | LHHH-L |

Look at 山 [2] and 男 [3]: the number equals the length, so the word itself rises and stays up, and the drop only lands on が. Said alone, they sound flat. That is why it pays to practise nouns with a particle.

## Other ways the same thing is written

Not every source uses numbers. You may also meet:

- **circled numbers**, such as ⓪ or ②, which mean the same as [0] and [2];
- **a line over the kana** that steps down where the pitch falls (the University of Tokyo's free Online Japanese Accent Dictionary, OJAD, draws it this way);
- **a mark after the accented mora**, such as ↓, ꜜ or ＼, placed exactly where our tables put ↓;
- **H and L letters**, as in our Pitch column.

They all carry the same information: where, if anywhere, the pitch falls.

## When a word has two numbers

Some entries list more than one, such as 卵 (egg), which UniDic gives as both 0 and 2. That means both are in use. Pick one, usually the first listed, and stick with it; you will be understood with either.

## Where the numbers come from

A widely used printed source is the NHK accent dictionary (NHK日本語発音アクセント新辞典, edited by NHK's Broadcasting Culture Research Institute and published in 2016), made with broadcast Japanese in mind. Electronic dictionaries such as UniDic, and the tools built on them, carry accent data too. Sources occasionally disagree on a word, and accents drift over time, so treat a number as a strong guide rather than a law.

## Put it to use

The fastest way to make the numbers stick is to note the number every time you add a word to your flashcards, then say the word with が once, out loud. For words that differ only by their number, try our [pitch accent minimal pairs](/koinori/guides/japanese-pitch-accent-minimal-pairs). For the patterns themselves, see [the four patterns, explained](/koinori/guides/japanese-pitch-accent-beginners-guide).

## Numbers you can hear in Koinori

[Koinori](/koinori), the Japanese course we are building for iPhone, shows the pitch of any word you tap, and when you say a word it draws your pitch over a reference and marks any mora that went the other way. It is not out yet; join the waitlist to hear when it is.
