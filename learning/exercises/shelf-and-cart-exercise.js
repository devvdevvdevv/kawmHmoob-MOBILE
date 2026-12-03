// SHELF & CART: a mini exercise for the chip logic in ComprehensionStep.jsx
// Added 2026-11-22. Plain JavaScript, no React, no app.
//
// RUN IT (from the kawmHmoob-MOBILE folder):
//     node learning/exercises/shelf-and-cart-exercise.js
// Every check prints ✅ or ❌. Fill in the TODOs until everything is ✅.
//
// THE STORY: the same logic as your chips, in different clothes.
//   shelf  = every item in the store (never changes)    ← shuffledChips
//   cart   = what the shopper picked, in pick order      ← placed
//   left   = shelf items NOT in the cart (CALCULATED)    ← pool
//
// RULES (the same ones React needs):
//   • never change an array in place: no .push, no .splice
//   • always return a NEW array
//   • compare items by .id
//
// No peeking at ComprehensionStep.jsx until you're stuck. Try first.

// ── 1 · Strings → objects with ids ──────────────────────────────────────────
// 'milk eggs bread' → [{ id: 0, name: 'milk' }, { id: 1, name: 'eggs' }, …]
// Hint: split on spaces, then .map with (name, i).
function makeShelf(list) {
  // TODO
}

// ── 2 · Add to the cart ─────────────────────────────────────────────────────
// Return a NEW cart with `item` on the end.
function addToCart(cart, item) {
  // TODO
}

// ── 3 · Remove from the cart ────────────────────────────────────────────────
// Return a NEW cart without `item` (match by id).
function removeFromCart(cart, item) {
  // TODO
}

// ── 4 · What's left on the shelf ────────────────────────────────────────────
// Every shelf item whose id is NOT in the cart. Keep the shelf's order.
// Hint: .filter on the shelf, with .some on the cart inside.
function leftOnShelf(shelf, cart) {
  // TODO
}

// ── 5 · Is the cart ready to check out? ─────────────────────────────────────
// true when every shelf item is in the cart. (Your Check button's disabled rule.)
function isFull(shelf, cart) {
  // TODO
}

// ── 6 · Did they pick in the right order? ───────────────────────────────────
// Compare the cart's names, joined into one string, with `answer`.
// 'milk eggs bread' vs a cart of milk, eggs, bread → true
function isRightOrder(cart, answer) {
  // TODO
}

// ── ⭐ Bonus · duplicates ───────────────────────────────────────────────────
// makeShelf('eggs eggs milk') gives two items named 'eggs'.
// Removing ONE of them from the cart must leave the other.
// If that check fails, which function compared by name instead of id?

// ═══════════════════════════════════════════════════════════════════════════
// Checks. Don't edit below this line.
// ═══════════════════════════════════════════════════════════════════════════
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected)
  console.log(`${ok ? '✅' : '❌'} ${label}`)
  if (!ok) console.log('     got:     ', JSON.stringify(actual), '\n     expected:', JSON.stringify(expected))
}

const shelf = makeShelf('milk eggs bread')
check('1 makeShelf', shelf, [{ id: 0, name: 'milk' }, { id: 1, name: 'eggs' }, { id: 2, name: 'bread' }])

if (Array.isArray(shelf) && shelf.length === 3) {
  const [milk, eggs, bread] = shelf

  const empty = []
  const c1 = addToCart(empty, eggs)
  check('2 addToCart adds', c1, [eggs])
  check('2 addToCart did not change the old cart', empty, [])
  const c2 = addToCart(c1, milk)
  check('2 addToCart keeps pick order', c2, [eggs, milk])

  const c3 = removeFromCart(c2, eggs)
  check('3 removeFromCart removes', c3, [milk])
  check('3 removeFromCart did not change the old cart', c2, [eggs, milk])

  check('4 leftOnShelf, empty cart = whole shelf', leftOnShelf(shelf, []), shelf)
  check('4 leftOnShelf, after picking eggs', leftOnShelf(shelf, [eggs]), [milk, bread])
  check('4 leftOnShelf, everything picked', leftOnShelf(shelf, [bread, milk, eggs]), [])

  check('5 isFull, not yet', isFull(shelf, [milk]), false)
  check('5 isFull, yes', isFull(shelf, [bread, milk, eggs]), true)

  check('6 isRightOrder, right', isRightOrder([milk, eggs, bread], 'milk eggs bread'), true)
  check('6 isRightOrder, wrong', isRightOrder([eggs, milk, bread], 'milk eggs bread'), false)

  const dup = makeShelf('eggs eggs milk')
  if (Array.isArray(dup) && dup.length === 3) {
    const [eggsA, eggsB] = dup
    check('⭐ remove one of two eggs', removeFromCart([eggsA, eggsB], eggsA), [eggsB])
    check('⭐ the other eggs stays on the shelf', leftOnShelf(dup, [eggsA]), [eggsB, dup[2]])
  }
} else {
  console.log('   (finish makeShelf first; the other checks need it)')
}
