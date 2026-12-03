// STORY PICTURES — the require() map. Added 2026-11-22 (first story: Zong Vang).
// Guide: learning/reading/04-story-images-and-lightbox-guide.md (Decision 2).
//
// ⚠️ ONLY THE require() LIVES HERE. Where a picture goes, its alt text, caption and
// credit live on the story itself (`illustrations` in src/data/stories.js), because
// stories.js is also read by plain Node (scripts/check-reading.mjs,
// export-stories.mjs) and Node can't require a .jpg. Same split as storyCovers.js.
//
// ⚠️ TWO PLACES, ONE FACT: a story naming an image this map lacks renders nothing
// and warns in dev (see the reader's `picsUnder`). Add both halves together.
//
// Files: assets/stories/<story-id>/<image-id>.jpg, a folder per story named by its id,
// JPEG, at most 1200px on the long edge (resized 2026-11-22; total ~1.2 MB here).

export const STORY_IMAGES = {
  'story-zong-vang': {
    zong: require('../../assets/stories/story-zong-vang/zong.jpg'),
    begged: require('../../assets/stories/story-zong-vang/begged.jpg'),
    charged: require('../../assets/stories/story-zong-vang/charged.jpg'),
    'separate-trial': require('../../assets/stories/story-zong-vang/separate-trial.jpg'),
    father: require('../../assets/stories/story-zong-vang/father.jpg'),
    mother: require('../../assets/stories/story-zong-vang/mother.jpg'),
    sentenced: require('../../assets/stories/story-zong-vang/sentenced.jpg'),
    'good-brother': require('../../assets/stories/story-zong-vang/good-brother.jpg'),
    'kind-boy': require('../../assets/stories/story-zong-vang/kind-boy.jpg'),
    // DOC mugshots, added 2026-11-22 (author asked). Cropped to name + photos + date.
    'crapeau-doc': require('../../assets/stories/story-zong-vang/crapeau-doc.jpg'),
    'ninham-doc': require('../../assets/stories/story-zong-vang/ninham-doc.jpg'),
  },
}

/** The bundled picture for one story image, or null if the map doesn't have it. */
export function storyImage(storyId, imageId) {
  // `?.`: a story with no pictures has no entry at all.
  return STORY_IMAGES[storyId]?.[imageId] ?? null
}
