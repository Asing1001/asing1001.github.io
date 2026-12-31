'use strict';

function decodeHtmlEntities(str) {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#x([0-9a-f]+);/gi, function (_, hex) {
      return String.fromCharCode(parseInt(hex, 16));
    })
    .replace(/&#(\d+);/g, function (_, dec) {
      return String.fromCharCode(parseInt(dec, 10));
    })
    .replace(/&amp;/gi, '&');
}

function stripHtml(html) {
  if (!html) return '';
  return decodeHtmlEntities(
    String(html)
      // Remove line-number gutters from Hexo code blocks so snippets stay clean
      .replace(/<td class="gutter">[\s\S]*?<\/td>/gi, ' ')
      // Remove script and style blocks
      .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      // Strip remaining HTML tags
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

hexo.extend.generator.register('search', function (locals) {
  var config = this.config;
  var searchConfig = config.search || {};
  var searchPath = searchConfig.path || 'search.json';
  var root = config.root || '/';
  if (root.charAt(root.length - 1) !== '/') {
    root += '/';
  }

  var posts = locals.posts.sort('-date').filter(function (post) {
    return post.published !== false;
  });

  var items = [];
  posts.each(function (post) {
    var tags = [];
    if (post.tags && post.tags.length > 0) {
      post.tags.each(function (tag) {
        if (tag && tag.name) {
          tags.push(tag.name);
        }
      });
    }

    var categories = [];
    if (post.categories && post.categories.length > 0) {
      post.categories.each(function (cat) {
        if (cat && cat.name) {
          categories.push(cat.name);
        }
      });
    }

    var item = {
      title: post.title ? String(post.title).trim() : '',
      url: root + String(post.path || '').replace(/^\/+/, ''),
      content: stripHtml(post.content)
    };

    if (tags.length > 0) {
      item.tags = tags;
    }
    if (categories.length > 0) {
      item.categories = categories;
    }

    items.push(item);
  });

  return {
    path: searchPath,
    data: JSON.stringify(items)
  };
});
