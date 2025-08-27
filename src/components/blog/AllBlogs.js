"use client";
import { fetchAllNews, fetchNewsForCategory } from "@/services/newsService";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import BlogCard from "./BlogCard";
import CategoryTabs from "./CategoryTabs";

const CATEGORIES = [
  // "All",
  "Environment Protection",
  "Green Initiatives",
  // "Language and Culture",
  "Healthy Living",
  // "Science & Technology",
  // "Community Stories",
  // "Global Awareness",
];

// Enhanced keywords mapping for better article classification
const CATEGORY_KEYWORDS = {
  "Environment Protection": [
    "environment",
    "climate",
    "pollution",
    "conservation",
    "ecosystem",
    "biodiversity",
    "wildlife",
    "environmental policy",
    "clean air",
    "clean water",
  ],
  "Green Initiatives": [
    "renewable",
    "sustainable",
    "green",
    "eco-friendly",
    "recycling",
    "solar power",
    "wind energy",
    "zero waste",
  ],
  "Language and Culture": [
    "language",
    "culture",
    "linguistics",
    "heritage",
    "traditions",
    "diversity",
    "cultural exchange",
    "multilingual",
  ],
  "Healthy Living": [
    "health",
    "wellness",
    "fitness",
    "nutrition",
    "mental health",
    "exercise",
    "diet",
    "lifestyle",
  ],
  "Science & Technology": [
    "technology",
    "science",
    "innovation",
    "research",
    "digital",
    "AI",
    "robotics",
    "space",
  ],
  "Community Stories": [
    "community",
    "local",
    "neighborhood",
    "social impact",
    "grassroots",
    "volunteering",
    "civic",
  ],
  "Global Awareness": [
    "global",
    "international",
    "world issues",
    "cross-cultural",
    "global citizenship",
    "cultural awareness",
  ],
};

const BlogSection = () => {
  const [selectedCategory, setSelectedCategory] = useState("Environment Protection");
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchArticles(1);
  }, [selectedCategory]);

  const fetchArticles = async (page = 1) => {
    try {
      setLoading(true);
      let fetchedArticles;

      if (selectedCategory === "All") {
        fetchedArticles = await fetchAllNews();
      } else {
        fetchedArticles = await fetchNewsForCategory(selectedCategory);
      }

      // Process and set articles
      const processedArticles = combineContent(fetchedArticles);

      if (page === 1) {
        setArticles(processedArticles);
      } else {
        setArticles((prev) => [...prev, ...processedArticles]);
      }

      setHasMore(processedArticles.length > 0);
      setCurrentPage(page);
    } catch (error) {
      console.error("Error fetching articles:", error);
      toast.error("Failed to fetch articles");
    } finally {
      setLoading(false);
    }
  };

  const combineContent = (apiArticles) => {
    return apiArticles.map((article) => ({
      ...article,
      category: article.category || "Uncategorized",
    }));
  };

  const handleSeeMore = () => {
    const nextPage = currentPage + 1;
    fetchArticles(nextPage);
  };

  const handleArticleClick = (article) => {
    if (typeof window !== "undefined") {
      window.open(`${article.url}`, '_blank');
    }
  };


  return (
    <div className="container mx-auto px-4 py-8">
      {/* Category Tabs */}
      <CategoryTabs
        categories={CATEGORIES}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* Articles Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(24)].map((_, index) => (
            <BlogCardLoader key={index} />
          ))}
        </div>
      ) : articles.length === 0 ? (
        // Show message if not loading and no articles
        <div className="text-center text-gray-500 text-lg mt-12">
          No Blog found{selectedCategory && selectedCategory !== "All" && (
            <> for <span className="font-semibold">{selectedCategory}</span></>
          )}.
        </div>

      ) : (
        // Show articles
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article, index) => (
              <div
                key={index}
                onClick={() => handleArticleClick(article)}
                className="cursor-pointer !min-h-[368px]"
              >
                <BlogCard
                  category={article.category}
                  title={article.title}
                  description={article.description}
                  image={article.image}
                />
              </div>
            ))}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="text-center mt-8">
              <button
                onClick={handleSeeMore}
                className="bg-blue-500 text-white px-6 py-2 rounded-full hover:bg-blue-600 transition-colors duration-300"
                disabled={loading}
              >
                {loading ? "Loading..." : "Load More"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BlogSection;

const BlogCardLoader = () => {
  return (
    <div className="relative bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 animate-pulse">
      <div className="relative h-48 bg-gray-200"></div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
          <div className="h-4 w-12 bg-gray-200 rounded"></div>
        </div>

        <div className="h-5 w-3/4 bg-gray-200 rounded"></div>
        <div className="h-4 w-full bg-gray-200 rounded"></div>
        <div className="h-4 w-5/6 bg-gray-200 rounded"></div>
        <div className="h-4 w-2/3 bg-gray-200 rounded"></div>
      </div>
    </div>
  );
};
