// Both metadata export paths use confirmed scene tags. The per-image
// columns contain model predictions and can only disambiguate a confirmed list.
(function (global) {
  'use strict';

  function _clean(value) {
    return String(value == null ? '' : value).trim();
  }

  // The reviewed tag list for an image's scene, or null when the scene has not
  // been reviewed. `scenes` is the scenedata `scenes` map; `sceneId` is the
  // row's scene_count.
  function reviewedTagsForScene(scenes, sceneId) {
    if (!scenes || typeof scenes !== 'object') return null;
    const entry = scenes[String(sceneId)];
    if (!entry || typeof entry !== 'object') return null;
    const tags = entry.user_tags;
    if (!tags || typeof tags !== 'object' || tags.finalized !== true) return null;
    return tags;
  }

  // A single confirmed value applies to the whole scene. With several,
  // export only a match and keep the spelling from the confirmed list.
  function resolveTag(rowValue, reviewedList) {
    if (!Array.isArray(reviewedList)) return '';
    const reviewed = reviewedList.filter(t => typeof t === 'string').map(_clean).filter(Boolean);
    if (reviewed.length === 1) return reviewed[0];
    const current = _clean(rowValue).toLowerCase();
    return reviewed.find(t => t.toLowerCase() === current) || '';
  }

  function resolveRowTags(scenes, row) {
    const tags = reviewedTagsForScene(scenes, row?.scene_count);
    if (!tags) return { species: '', family: '' };
    return {
      species: resolveTag(row.species, tags.species),
      family: resolveTag(row.family, tags.families),
    };
  }

  global.KestrelReviewedTags = {
    reviewedTagsForScene,
    resolveTag,
    resolveRowTags,
  };
})(typeof window !== 'undefined' ? window : globalThis);
