const SITE = "https://www.huastock.com";
const LOGO = `${SITE}/assets/img/icon-512.png`;

function clean(obj) {
  return JSON.parse(JSON.stringify(obj, (_, v) => v === undefined || v === "" ? undefined : v));
}

export function orgLd() {
  return clean({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "华股网",
    alternateName: "HUASTOCK",
    url: SITE,
    logo: LOGO,
    description: "面向A股投资者的财经资讯门户，提供策略研判、行业纵深、解盘视频与投资者问答。",
    sameAs: []
  });
}

export function websiteLd() {
  return clean({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "华股网",
    alternateName: "HUASTOCK.COM",
    url: SITE,
    inLanguage: "zh-CN",
    publisher: { "@type": "Organization", name: "华股网", logo: { "@type": "ImageObject", url: LOGO } },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string"
    }
  });
}

export function articleLd(a, category) {
  const url = `${SITE}/article/${a.slug}`;
  const img = a.featured ? `${SITE}/assets/img/hero-lead.png` : `${SITE}/assets/img/og-cover.png`;
  return clean({
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: a.title,
    description: a.excerpt,
    image: [img],
    datePublished: a.publishedAt,
    dateModified: a.publishedAt,
    inLanguage: "zh-CN",
    wordCount: (a.blocks || []).reduce((n, b) => n + String(b.text || "").length, 0),
    author: { "@type": "Person", name: a.authorInfo?.name || "华股网编辑部", jobTitle: a.authorInfo?.role || "" },
    publisher: { "@type": "Organization", name: "华股网", logo: { "@type": "ImageObject", url: LOGO, width: 512, height: 512 } },
    articleSection: category?.name || "财经",
    keywords: (a.tags || []).join(", "),
    isAccessibleForFree: true
  });
}

export function breadcrumbLd(items) {
  return clean({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url ? `${SITE}${it.url}` : undefined
    }))
  });
}

export function videoLd(v) {
  const url = `${SITE}/video/${v.id}`;
  const thumb = v.kind === "recipe" ? `${SITE}/assets/img/og-cover.png` : `${SITE}/assets/img/hero-ext.png`;
  return clean({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.desc || v.title,
    thumbnailUrl: [thumb],
    uploadDate: v.publishedAt,
    duration: `PT${Math.floor((v.durationSec || 60) / 60)}M${(v.durationSec || 60) % 60}S`,
    contentUrl: url,
    embedUrl: url,
    publisher: { "@type": "Organization", name: "华股网", logo: { "@type": "ImageObject", url: LOGO } },
    inLanguage: "zh-CN",
    isAccessibleForFree: true
  });
}

export function faqLd(questions) {
  const answered = questions.filter((q) => q.status === "answered" && q.answer);
  if (!answered.length) return null;
  return clean({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: answered.slice(0, 10).map((q) => ({
      "@type": "Question",
      name: q.text,
      acceptedAnswer: { "@type": "Answer", text: q.answer }
    }))
  });
}

export function videoListLd(videos) {
  if (!videos?.length) return null;
  return clean({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "华股网解盘视频",
    itemListElement: videos.map((v, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "VideoObject",
        name: v.title,
        description: v.desc || v.title,
        thumbnailUrl: [`${SITE}/assets/img/og-cover.png`],
        uploadDate: v.publishedAt,
        duration: `PT${Math.floor((v.durationSec || 60) / 60)}M${(v.durationSec || 60) % 60}S`,
        contentUrl: `${SITE}/video/${v.id}`,
        embedUrl: `${SITE}/video/${v.id}`,
        inLanguage: "zh-CN",
        isAccessibleForFree: true
      }
    }))
  });
}

export function renderLd(...objs) {
  return objs
    .filter(Boolean)
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`)
    .join("\n");
}
