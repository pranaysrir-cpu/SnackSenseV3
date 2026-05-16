import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { Search, ArrowLeft, Plus } from "lucide-react";
import { FOOD_CATALOG, FOOD_CATEGORIES, FoodItem } from "@/data/food-catalog";

export default function FoodCatalogPage() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [sortBy, setSortBy] = useState<"name" | "calories" | "protein">("name");

  const filteredAndSorted = useMemo(() => {
    let result = FOOD_CATALOG.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === "all" || item.category === FOOD_CATEGORIES.find(c => c.id === activeCategory)?.label;
      return matchesSearch && matchesCategory;
    });

    result.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "calories") return a.calories - b.calories;
      if (sortBy === "protein") return b.protein - a.protein;
      return 0;
    });

    return result;
  }, [search, activeCategory, sortBy]);

  const handleQuickAdd = (item: FoodItem) => {
    // Navigate to meal builder with this item pre-selected via state or query param
    // For now, simply navigate to meal builder
    setLocation("/meal-builder");
  };

  return (
    <div className="max-w-2xl mx-auto pt-6 pb-32" data-testid="page-food-catalog">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 px-5 mb-5 animate-fade-up">
        <button
          onClick={() => setLocation("/")}
          className="w-9 h-9 rounded-full flex items-center justify-center card scale-press"
        >
          <ArrowLeft className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
        </button>
        <div>
          <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
            Food Catalog
          </h1>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Browse over 1,000 foods
          </p>
        </div>
      </div>

      {/* ── Search bar ── */}
      <div className="relative px-5 mb-5 animate-fade-up" style={{ animationDelay: "40ms" }}>
        <Search className="absolute left-9 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "var(--text-muted)" }} />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search foods..."
          className="input-search"
        />
      </div>

      {/* ── Category filters ── */}
      <div className="scroll-row px-5 mb-5 animate-fade-up" style={{ animationDelay: "60ms" }}>
        {FOOD_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`category-emoji-pill ${activeCategory === cat.id ? "active" : ""}`}
          >
            <span className="text-xl mb-1">{cat.emoji}</span>
            <span className="text-[10px] font-medium whitespace-nowrap">{cat.label}</span>
          </button>
        ))}
      </div>

      {/* ── Sort Options ── */}
      <div className="px-5 mb-4 flex items-center justify-between animate-fade-up" style={{ animationDelay: "80ms" }}>
        <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
          {filteredAndSorted.length} items found
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setSortBy("name")}
            className={`text-[10px] px-2.5 py-1 rounded-full border ${sortBy === "name" ? "bg-gray-100 border-gray-300 font-semibold" : "border-transparent text-gray-500"}`}
          >
            A-Z
          </button>
          <button
            onClick={() => setSortBy("calories")}
            className={`text-[10px] px-2.5 py-1 rounded-full border ${sortBy === "calories" ? "bg-orange-50 text-orange-600 border-orange-200 font-semibold" : "border-transparent text-gray-500"}`}
          >
            Calories
          </button>
          <button
            onClick={() => setSortBy("protein")}
            className={`text-[10px] px-2.5 py-1 rounded-full border ${sortBy === "protein" ? "bg-purple-50 text-purple-600 border-purple-200 font-semibold" : "border-transparent text-gray-500"}`}
          >
            Protein
          </button>
        </div>
      </div>

      {/* ── Food List ── */}
      <div className="px-5 space-y-3 animate-fade-up" style={{ animationDelay: "100ms" }}>
        {filteredAndSorted.length === 0 ? (
          <div className="card-elevated p-8 text-center">
            <span className="text-4xl mb-3 block">🔍</span>
            <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>No foods found</p>
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Try adjusting your search or category</p>
          </div>
        ) : (
          filteredAndSorted.slice(0, 100).map((item) => ( // Render first 100 to maintain performance
            <div key={item.id} className="food-card scale-press" onClick={() => handleQuickAdd(item)}>
              <div className="flex items-center gap-3 w-full">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "var(--bg-secondary)" }}>
                  <span className="text-2xl">{item.emoji}</span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }}>
                    {item.name}
                  </h3>
                  <p className="text-[11px] mb-1" style={{ color: "var(--text-secondary)" }}>
                    {item.servingSize}{item.servingUnit}
                  </p>
                  
                  <div className="flex items-center gap-2 text-[10px] tabular-nums font-medium">
                    <span className="text-gradient-calories">{item.calories} kcal</span>
                    <span className="text-gray-300">•</span>
                    <span className="text-gradient-protein">P: {item.protein}g</span>
                    <span className="text-gray-300">•</span>
                    <span className="text-gradient-carbs">C: {item.carbs}g</span>
                    <span className="text-gray-300">•</span>
                    <span className="text-gradient-fat">F: {item.fat}g</span>
                  </div>
                </div>

                <button 
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--accent-purple-soft)", color: "var(--accent-purple)" }}
                  onClick={(e) => { e.stopPropagation(); handleQuickAdd(item); }}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
        {filteredAndSorted.length > 100 && (
          <div className="text-center py-4 text-xs" style={{ color: "var(--text-muted)" }}>
            Showing 100 of {filteredAndSorted.length} items. Refine search to see more.
          </div>
        )}
      </div>
    </div>
  );
}
