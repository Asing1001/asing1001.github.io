'use strict';

hexo.extend.filter.register('after_render:html', function (html) {
  if (!html) return html;
  return html.replace(/<img\b([^>]*?)(\s*\/?)>/gi, function (match, attrs, closing) {
    // Keep above-the-fold sidebar avatar eager
    if (/\bsite-author-image\b/i.test(attrs)) {
      return match;
    }
    var updated = attrs;
    if (!/\bloading\s*=/i.test(updated)) {
      updated += ' loading="lazy"';
    }
    if (!/\bdecoding\s*=/i.test(updated)) {
      updated += ' decoding="async"';
    }
    return '<img' + updated + closing + '>';
  });
});
