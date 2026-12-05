const Parser = require("rss-parser");
const NewsCache = require("../models/NewsCache");

const parser = new Parser({
  timeout: 15000,
  headers: {
    "User-Agent": "CurrenSee/1.0",
  },
});

const CACHE_DURATION = 30 * 60 * 1000;

const NEWS_FEED_URL =
  "https://news.google.com/rss/search?q=currency+OR+forex+OR+exchange+rates+OR+central+bank&hl=en-US&gl=US&ceid=US:en";

const extractImage = (item) => {
  if (item.enclosure?.url) return item.enclosure.url;

  const media = item["media:content"] || item["media:thumbnail"];

  if (media?.$?.url) return media.$.url;

  const imageMatch = item.content?.match(/<img[^>]+src=["']([^"']+)["']/i);

  return imageMatch ? imageMatch[1] : null;
};

const fetchNews = async () => {
  const cached = await NewsCache.findOne({
    cacheKey: "financial_news",
  }).lean();

if (
  cached &&
  Date.now() - new Date(cached.fetchedAt).getTime() < CACHE_DURATION &&
  cached.articles.every(
    (article) => article.publisher && !article.publisher.includes("Google News")
  )
) {
    return cached.articles;
  }

  const feed = await parser.parseURL(NEWS_FEED_URL);

  const articles = feed.items.slice(0, 30).map((item) => ({
    title: item.title || "Untitled",
    link: item.link || "",
    publisher:
  item.source?.title ||
  (item.title?.includes(" - ")
    ? item.title.split(" - ").pop().trim()
    : item.creator || "Google News"),
    publishedAt: item.isoDate || item.pubDate || null,
    image: extractImage(item),
    description: (item.contentSnippet || item.content || "")
      .replace(/<[^>]*>/g, "")
      .slice(0, 500),
  }));

  await NewsCache.findOneAndUpdate(
    { cacheKey: "financial_news" },
    {
      $set: {
        articles,
        fetchedAt: new Date(),
        expiresAt: new Date(Date.now() + CACHE_DURATION),
      },
    },
    { upsert: true, new: true }
  );

  return articles;
};

module.exports = { fetchNews };
