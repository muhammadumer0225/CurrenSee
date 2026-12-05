const { fetchNews } = require("../services/newsService");
const NewsCache = require("../models/NewsCache");

const getNews = async (req, res, next) => {
  try {
    const articles = await fetchNews();

    res.status(200).json({
      success: true,
      count: articles.length,
      data: articles,
    });
  } catch (error) {
    try {
      const cached = await NewsCache.findOne({
        cacheKey: "financial_news",
      }).lean();

      if (cached?.articles?.length) {
        return res.status(200).json({
          success: true,
          stale: true,
          count: cached.articles.length,
          data: cached.articles,
          message: "Showing cached news because the news provider is unavailable.",
        });
      }
    } catch (cacheError) {
      console.error("News cache fallback failed:", cacheError.message);
    }

    next(error);
  }
};

module.exports = { getNews };