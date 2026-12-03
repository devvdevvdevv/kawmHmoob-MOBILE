# Training a model on the app's Hmong data

_Written 2026-10-30. Read-friendly version: [training-playbook.html](training-playbook.html)
(open it in a browser), or online at https://claude.ai/artifact/4eRUmdfBmCgzyrfQWJcYSo (private
until shared). The annotation-business side of this lives in `Documents/NyobZoo Ai/notes/08-model-training-playbook.md`._

This guide covers turning the Hmong↔English pairs already in `src/data/` into a training set, what
"training" requires beyond the data, and what to build first. Like the other guides here, it's written
for you to implement, not to copy-paste.

---

## 1. What "training" means

| Approach | What changes | Data needed | Fits now? |
|---|---|---|---|
| Prompting with examples | Nothing. You paste 10–50 good pairs and your rules into the prompt. | 10–50 | ✅ Your **baseline**. A trained model has to beat it. |
| **Fine-tuning** | An existing model's weights (all of a small model, or a LoRA adapter on a large one) | 1k–100k pairs | ✅ Our ~4,800 pairs sit at the low end of this range. |
| Pretraining from scratch | Every weight, starting from random | billions of words | ❌ |

**Recommendation:** fine-tune a model that already knows some Hmong. Meta's NLLB-200 includes Hmong
(`hmn_Latn`). Our data's job is to teach it *our* spelling rulings and register, not Hmong from zero.

## 2. What you need

- [x] **Data you have the rights to use.** We have ~4,800 pairs. Get written consent for stories about
      real people: the history shelf's Zong Vang account carries a family's testimony.
- [ ] **Written guidelines.** The rulings in `notes/2026-09-28-process-playbook.md` and in data-file
      comments are guidelines already. Collect them into one document with ✓/✗ examples.
- [ ] **A frozen test set.** About 300–500 reviewed sentences, never trained on and never changed.
- [ ] **A base model.** NLLB-200 600M for translation, or a 7–8B open model (Qwen 2.5, Llama 3.1 or
      newer) for chat-style tasks.
- [ ] **A GPU, or a hosted fine-tuning service.** See §6.
- [ ] **Export and training scripts.** JS export here, Python training notebook (Hugging Face).
- [ ] **An evaluation you trust.** See §7.

## 3. The data today (counted 2026-10-30)

| Source | Pairs | Status | Use |
|---|---:|---|---|
| `vocabulary.js` words | 2,091 | author | Train, but cap the share. Split glosses on `' · '` (separate senses), **never** on `';'` (synonyms). See the header of `vocabulary.js`. |
| `vocabulary.js` `exampleSentence` | 1,540 | author | Train. Best sentence-level data. |
| `stories.js` lines | 888 | author | Train. Hold out a whole story for testing. |
| `pathSentences.js` | 265 | ⚠️ GPT, unreviewed | **Not training data** until a speaker reviews it. Some predate later rulings (`phooj ywg` was written before compounds were joined on 2026-10-20). |
| `pathSentences.js` `was` edits | 44 | reviewed fixes | Preference (DPO) pairs. Use only the edits where the **Hmong** changed; some only fix the English. |
| `lessons/*.js`, `speakLessons.js` | not counted | mixed | Need a custom walker. |

## 4. Record format

Keep **one master JSONL file** (one JSON object per line) and generate every trainer format from it.

```json
{"id": "vocab:animals-dog:ex",
 "hmong": "Kuv tus aub hu ua Pearl.",
 "english": "My dog is named Pearl.",
 "kind": "sentence",
 "source": "kawmhmoob/vocabulary.js",
 "origin": "human",
 "dialect": "unspecified",
 "review": {"status": "reviewed", "by": "author", "date": "2026-09-21"},
 "license": "kawmhmoob-internal",
 "split": "train",
 "release": "2026-10-30"}
```

- `origin`: `human` / `llm-reviewed` / `llm-unreviewed`. Never mix them silently.
- `dialect`: White / Green / unspecified. `aub`/`dev` are regional and both fine, but label the record.
- `split`: assigned once, by **source** (a whole story or unit), never per line.
- `release`: the dated version this record shipped in. Released versions never change.

Formats generated from it:

```json
// Chat fine-tuning (OpenAI, TRL, Unsloth)
{"messages": [{"role": "system", "content": "Translate English to Hmong (RPA). Join compounds: phoojywg, tagkis, naghmo."},
              {"role": "user", "content": "My dog is named Pearl."},
              {"role": "assistant", "content": "Kuv tus aub hu ua Pearl."}]}

// Translation model (NLLB)
{"src_lang": "eng_Latn", "tgt_lang": "hmn_Latn", "src": "My dog is named Pearl.", "tgt": "Kuv tus aub hu ua Pearl."}

// Preference pairs (DPO), from pathSentences `was`
{"prompt": "Translate to Hmong: Thank you for your help.", "chosen": "Ua tsaug rau koj txoj kev pab.", "rejected": "Ua tsaug rau koj kev pab kuv."}
```

## 5. Pipeline: build it in this order

1. **Export.** Write `scripts/export-training-data.mjs`. The data files are ES modules, so reuse the
   trick in `scripts/export-stories.mjs` (lines 21–24): copy the file to `.mjs`, `import()` it,
   delete the copy.
2. **Normalise.** Apply Unicode NFC, straighten curly quotes, collapse spaces, and re-apply later
   rulings to older text (join compounds). **Never strip final letters.** In RPA the last consonant
   is the tone (`b j v s g m d`): `kub` ≠ `kuv`.
3. **Filter.** Only records reviewed by a person go into training. Write unreviewed ones to a
   separate file as an annotation queue.
4. **De-duplicate** on the normalised Hmong and English together.
5. **Split by source.** About 80/10/10, by whole story or unit. Freeze the test set.
6. **Convert** to trainer formats from the master file. Never hand-edit them.
7. **Train a baseline.** A short, cheap first run.
8. **Evaluate** it against the prompting baseline.
9. **Annotate where it fails**, then repeat.

## 6. Compute & cost (rough; recheck prices)

| Route | Hardware | Time | Cost | Trade-off |
|---|---|---|---|---|
| NLLB-200 600M, full fine-tune | Free Colab T4 (16 GB), fp16 | < 1 hr | $0 | Translation only. We own the weights. **Best first experiment.** |
| 7–8B open model, QLoRA | One rented 24 GB GPU (RunPod, Vast.ai, Lambda) | 1–4 hr | ~$1–5/run | Translates, explains, generates. Tools: TRL + PEFT, Unsloth, Axolotl. |
| Hosted fine-tune API | none | minutes–hours | a few $/run | Easiest. No downloadable weights, and the provider's data terms apply. |

Most of the cost is the people checking data and outputs, not the GPU.

## 7. Evaluation

- **chrF++** (`sacrebleu`) on the frozen test set. It compares characters, which suits RPA tone letters.
  On a few hundred sentences, 1–2 points is noise.
- **Ruling checks.** Turn each settled ruling into an automated test and count violations:
  - no `yog` before an adjective: `Nws zoo heev` ✓ / `Nws yog zoo heev` ✗
  - age takes `muaj`: `Kuv muaj 20 xyoo` ✓
  - can't = verb + `tsis tau`: `Kuv mus tsis tau` ✓ / `Kuv tsis mus tau` ✗
  - compounds joined: `phoojywg`, `tagkis`, `naghmo` ✓
- **Human check.** Two speakers rate 100 outputs from 1 to 5 for meaning and naturalness, without
  knowing which system produced each. Mix in the prompting baseline's outputs.

## 8. Pitfalls

- **Test leakage.** Lines from one story in both train and test inflate the score.
- **Training on unreviewed GPT text** teaches GPT's errors (it calls `dev` "White Hmong").
- **2,091 single-word pairs** teach short outputs. Cap them, or repeat sentences more often.
- **`';'` vs `' · '`**: synonyms vs separate senses.
- **Old text, new rulings.** Re-apply rulings during normalisation, or the model learns both forms.
- **Unlabelled dialects** blend White and Green forms.

---

## Try it yourself

1. Write step 1 of the pipeline: export only `vocabulary.js` example sentences to `training/dataset.jsonl`.
   Check: the line count should be 1,540.
2. Add stories and check the total against §3.
3. Write the normaliser and run it on `pathSentences.js`. How many sentences does the
   compounds-joined ruling change?
