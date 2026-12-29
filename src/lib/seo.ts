const SITE = "Naneghat Gramparyatan";

/** Per-route head() content. */
export function seo(title: string, description: string) {
  const full = title === SITE ? title : `${title} | ${SITE}`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

export function noindex(title: string) {
  return { meta: [{ title: `${title} | ${SITE}` }, { name: "robots", content: "noindex" }] };
}
