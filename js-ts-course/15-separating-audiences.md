# 15 — Separating audiences: the app for learners, the app for schools

One day KawmHmong will have two kinds of user who want **different apps from the
same code**:

- a **learner** on their own phone. Free users see a few ads and a paywall; Pro users see neither.
- a **student in a class**. No ads, ever. No paywall (the school paid). No
  public leaderboard with their name on it. Their teacher assigns units.

This lesson is about building that split so it stays **one decision**, not 40
`if` statements spread across the app. Nothing here is built in the app yet;
you'll design it in the practice file, and build it for real when the first
school signs up.

Before starting: Lessons 02 (functions, closures), 03 (objects), 09 (context).

---

## 1. Start from your code

You already have one audience split, between Pro and free. Here is where it's decided,
`src/context/SubscriptionContext.jsx`:

```js
const isPro = MONETIZATION_ENABLED ? derivedPro : true
```

and here is where it's *used*, `src/lib/ads.js`:

```js
const active = Boolean(!isPro && ads() && unitId('rewarded'))
```

Now count how many files read `isPro` directly:

```bash
git grep -l "\bisPro\b" -- app src
```

**40 files.** Each one decides on its own what "Pro" means *for it*: no ads here,
no lock there, no quota there. That works with two audiences. Add a third
(school), and you'd have to visit all 40 files and add `&& !isSchool`, and the
one you forget is the bug: an ad shown to a 10-year-old in class.

You also already have a **second** split that does it better, `src/lib/access.js`:

```js
//   guest      → sample the app, no account            ← this file
//   account    → full free tier, progress syncs        ← AccountGate
//   pro        → paid content (lesson/phrase tier)     ← PaywallGate
```

Notice the idea there: it names the audiences first, then says what each one gets.

---

## 2. The concept: WHO, then WHAT

Picture a hotel key card. The front desk decides once, at check-in, **who you are**
(guest, staff, cleaner). The card doesn't contain "can open room 204, can open the gym,
can't open the kitchen" spread across every door. Each door asks one question, "does
this card's type allow me?", and the answer comes from **one list at the front desk**.

In code that's three small pieces:

```
             ┌───────────────┐      ┌────────────────────┐      ┌──────────────┐
user, isPro ─▶ 1. accountKind │ ───▶ │ 2. POLICY[kind]    │ ───▶ │ 3. one door   │
             │  'guest'       │      │  { ads, paywall,   │      │  useAds reads │
             │  'free' 'pro'  │      │    quota, … }      │      │  caps.ads     │
             │  'school'      │      └────────────────────┘      └──────────────┘
             └───────────────┘
```

1. **Who is this?** One function turns the raw facts (the user, their
   subscription, their school) into **one word**: `'guest' | 'free' | 'pro' |
   'school'`. Every rule about *who* lives here and nowhere else.
2. **What do they get?** One **table** (a plain object) maps each word to its
   **capabilities**: `{ ads: false, paywall: false, … }`. Reading the table *is*
   reading the product decision. Want to know if school students see the
   leaderboard? It's one line.
3. **Each door asks one question.** `useAds` stops asking "is this user Pro?" and asks
   "does this audience get ads?" (`caps.ads`). When schools arrive, **no door
   changes**. Only the table gets a new row.

The words for this: you separate **identity** (who) from **policy** (what) from
**enforcement** (the door). Mixing them is how the 40-file problem happens.

### Order matters in step 1

A student whose parent also bought them Pro on their own phone: are they `'pro'`
or `'school'`? Whichever check comes **first** in `accountKind` wins. Choose on
purpose: **school first**, because the school rules are the strict, legal ones
(no ads, no public data), and Pro can't loosen them. Write the order
down in a comment, because the next person to read it (you, in six months) will
wonder.

### Fail closed

What if the kind is something the table doesn't know, like a typo or a future
`'teacher'` that isn't in the table yet? Two choices:

- **fail open**: unknown → treat like a free user → **ads shown**. Bad if that
  "unknown" was a student.
- **fail closed**: unknown → **the safest row**: no ads, no public data, no
  purchases. Worst case is someone gets a quieter app than they should.

For anything involving children, money or privacy, **fail closed**. It's the
same instinct as the unreviewed-sentence gate: hide by default, show on proof.

---

## 3. Gotchas

1. **The client isn't the wall.** `accountKind` running on the phone is fine
   for *showing* things. But "this user is in a school" must come from the
   **server** (a `school_id` on their Supabase profile, set by the teacher's
   invite, protected by row-level security), never from a setting the user can flip.
   Same lesson as the admin gate: gate the card **and** the route, and the data
   underneath.
2. **Hiding the button isn't enough for ads.** For a school user the ad SDK
   shouldn't even **initialise**: `MobileAds().initialize()` alone reads the
   advertising ID, and that's personal data under COPPA. So the check belongs
   in `ads()` at the top of `ads.js`, before the `require`, not in the
   button's JSX.
3. **The "true for everyone" trap.** `isPro` is `true` for *everyone* while
   `MONETIZATION_ENABLED` is false (read the `realPro` warnings in
   SubscriptionContext). If `accountKind` checks `isPro` before `school`, that
   switch would quietly turn every student into `'pro'`. Another reason for school first.
4. **Don't put the kind in five places.** If `accountKind` is computed in
   `useAds`, again in `QuotaWall`, and again in the leaderboard, they can
   disagree mid-render. Compute it **once**, in a provider (Lesson 09), and
   everyone reads it.
5. **A table of booleans, not a table of `if`s.** Resist making `POLICY` hold
   functions with logic in them. Data you can read at a glance is the whole point.
   If one capability needs logic (pacing, say), keep that logic in the door and
   give it the boolean.

---

## 4. Practice

### 4a. The practice file

```bash
node js-ts-course/practice/p15-audiences.mjs
```

Four groups, each a piece of the diagram:

- **A. Who:** `accountKind()`, with the order rule.
- **B. What:** fill in the `POLICY` table, then `capabilitiesFor()` that fails closed.
- **C. The door:** `shouldShowInterstitial()`, a pure version of the pacing in
  `ads.js`, plus a guard built with a closure.
- **D. Explain it:** a written answer in the file.

### 4b. In the app (read-only design, no shipping)

1. Open `src/lib/ads.js`. Find **every** line that would change if `active`
   came from `caps.ads` instead of `!isPro`. (Hint: it's fewer lines than you'd
   guess. Count the early returns too.)
2. Open `app/_layout.jsx`'s provider staircase. Where would an
   `AudienceProvider` go? Write one line: *what it reads* (which contexts) and
   *who reads it*. Use Lesson 09 §4's rule: below everything it reads from, above
   everything that reads it.
3. Pick **three** of the 40 `isPro` files. For each, write which capability it's
   *really* asking about (ads? paywall? quota? Pro-only content?). You'll
   notice they're not all the same question. That's the finding.

Write your answers to 4b at the bottom of the practice file, in a comment.

---

## You can now…

- [ ] explain WHO → WHAT → DOOR with the hotel key card
- [ ] write an `accountKind` function and defend the order of its checks
- [ ] write a capability table and read a product decision off it
- [ ] explain "fail closed" and when to choose it
- [ ] say why the school check belongs before the ad SDK initialises, not in a button
- [ ] say why "is this user in a school" has to come from the server
