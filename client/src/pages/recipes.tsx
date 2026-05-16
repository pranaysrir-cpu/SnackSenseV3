import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { Search, Bell, Bookmark, Flame } from "lucide-react";
import { ALL_RECIPES } from "./recipe-detail";

// Category data with thumbnail images
const CATEGORIES = [
  { key: "all", label: "All", image: "/images/grilled_chicken.png" },
  { key: "vegan", label: "Vegan", image: "/images/vegan_bowl.png" },
  { key: "vegetarian", label: "Vegetarian", image: "/images/avocado_toast.png" },
  { key: "low-cal", label: "Low Calorie", image: "/images/smoothie_bowl.png" },
  { key: "high-protein", label: "High Protein", image: "/images/salmon.png" },
];

// Map recipes to meal type categories
function getRecipesByMealType() {
  const groups: Record<string, typeof ALL_RECIPES> = {};
  ALL_RECIPES.forEach((r) => {
    const type = r.mealType.charAt(0).toUpperCase() + r.mealType.slice(1);
    groups[type] = groups[type] || [];
    groups[type].push(r);
  });
  return groups;
}

export default function RecipesPage() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activePref, setActivePref] = useState<"all" | "preferences">("all");
  const [favorites, setFavorites] = useState<Set<number>>(new Set());

  const toggleFavorite = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filtered = useMemo(() => {
    return ALL_RECIPES.filter((r) => {
      const matchesSearch =
        !search ||
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.description.toLowerCase().includes(search.toLowerCase());

      // Category filtering
      let matchesCat = true;
      if (activeCategory === "vegan") matchesCat = r.fat.pct < 30;
      else if (activeCategory === "vegetarian") matchesCat = !r.name.toLowerCase().includes("chicken") && !r.name.toLowerCase().includes("salmon");
      else if (activeCategory === "low-cal") matchesCat = r.calories < 300;
      else if (activeCategory === "high-protein") matchesCat = r.protein.pct > 30;

      return matchesSearch && matchesCat;
    });
  }, [search, activeCategory]);

  const grouped = useMemo(() => {
    const groups: Record<string, typeof ALL_RECIPES> = {};
    filtered.forEach((r) => {
      const type = r.mealType.charAt(0).toUpperCase() + r.mealType.slice(1);
      groups[type] = groups[type] || [];
      groups[type].push(r);
    });
    return groups;
  }, [filtered]);

  const mealTypeOrder = ["Breakfast", "Lunch", "Dinner"];

  return (
    <div className="max-w-2xl mx-auto pt-6 pb-32" data-testid="page-recipes">
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-5 mb-5 animate-fade-up">
        <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
          Recipes
        </h1>
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 rounded-full flex items-center justify-center card hover-lift">
            <Search className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
          </button>
          <button className="w-9 h-9 rounded-full flex items-center justify-center card hover-lift">
            <Bell className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
          </button>
          <button className="w-9 h-9 rounded-full flex items-center justify-center card hover-lift">
            <Bookmark className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
          </button>
        </div>
      </div>

      {/* ── Search bar ── */}
      <div className="relative px-5 mb-5 animate-fade-up" style={{ animationDelay: "40ms" }}>
        <Search className="absolute left-9 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "var(--text-muted)" }} />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search healthy recipe.."
          className="input-search"
          data-testid="input-search-recipes"
        />
      </div>

      {/* ── Category filter row with thumbnails ── */}
      <div className="scroll-row px-5 mb-5 animate-fade-up" style={{ animationDelay: "60ms" }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`category-pill ${activeCategory === cat.key ? "active" : ""}`}
            data-testid={`category-${cat.key}`}
          >
            <img
              src={cat.image}
              alt={cat.label}
              className="category-pill-img"
            />
            <span className="category-pill-label">{cat.label}</span>
          </button>
        ))}
      </div>

      {/* ── My Preferences / All toggle ── */}
      <div className="px-5 mb-5 animate-fade-up" style={{ animationDelay: "80ms" }}>
        <div className="pref-toggle">
          <button
            className={`pref-toggle-btn ${activePref === "preferences" ? "active" : ""}`}
            onClick={() => setActivePref("preferences")}
          >
            My Preferences
          </button>
          <button
            className={`pref-toggle-btn ${activePref === "all" ? "active" : ""}`}
            onClick={() => setActivePref("all")}
          >
            All
          </button>
        </div>
      </div>

      {/* ── Recipe sections by meal type ── */}
      {mealTypeOrder.map((mealType, sectionIdx) => {
        const recipes = grouped[mealType];
        if (!recipes || recipes.length === 0) return null;

        return (
          <div key={mealType} className="mb-6 animate-fade-up" style={{ animationDelay: `${100 + sectionIdx * 40}ms` }}>
            <div className="flex items-center justify-between px-5 mb-3">
              <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                {mealType}
              </h2>
              <button className="text-xs font-medium" style={{ color: "var(--accent-green)" }}>
                See All
              </button>
            </div>

            {/* Horizontally scrollable card row */}
            <div className="scroll-row px-5">
              {recipes.map((recipe) => (
                <div
                  key={recipe.id}
                  className="recipe-browse-card scale-press"
                  onClick={() => setLocation(`/recipes/${recipe.id}`)}
                  data-testid={`recipe-${recipe.id}`}
                >
                  <div className="relative">
                    <img src={recipe.image} alt={recipe.name} />

                    {/* Bookmark button */}
                    <button
                      onClick={(e) => toggleFavorite(recipe.id, e)}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center"
                      style={{ background: "rgba(255,255,255,0.7)", backdropFilter: "blur(8px)" }}
                    >
                      <Bookmark
                        className={`h-3 w-3 ${favorites.has(recipe.id) ? "fill-purple-500 text-purple-500" : ""}`}
                        style={{ color: favorites.has(recipe.id) ? "#7C5CFC" : "var(--text-secondary)" }}
                      />
                    </button>

                    {/* Serving badge */}
                    <div
                      className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                      style={{
                        background: "rgba(255,255,255,0.85)",
                        backdropFilter: "blur(8px)",
                        color: "var(--text-primary)",
                      }}
                    >
                      🍽 {recipe.serves}
                    </div>
                  </div>

                  <div className="p-3">
                    <h3 className="text-xs font-semibold line-clamp-2 mb-1.5" style={{ color: "var(--text-primary)" }}>
                      {recipe.name}
                    </h3>
                    <div className="flex items-center gap-1">
                      <Flame className="h-3 w-3" style={{ color: "#F97316" }} />
                      <span className="text-[11px] font-medium tabular-nums" style={{ color: "var(--text-secondary)" }}>
                        {recipe.calories} kcal
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Empty state */}
      {Object.keys(grouped).length === 0 && (
        <div className="px-5">
          <div className="card-elevated p-8 text-center animate-fade-up">
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              No recipes found. Try a different search or category.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
