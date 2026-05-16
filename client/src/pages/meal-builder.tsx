import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Plus, Search, Trash2, Check } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import * as storage from "@/lib/user-storage";
import { FOOD_CATALOG, FoodItem } from "@/data/food-catalog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface MealBuilderItem extends FoodItem {
  servings: number;
}

export default function MealBuilderPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const username = user?.username || "";
  const { toast } = useToast();
  
  const [mealName, setMealName] = useState("Custom Meal");
  const [mealType, setMealType] = useState("lunch");
  const [items, setItems] = useState<MealBuilderItem[]>([]);
  
  const [isSearching, setIsSearching] = useState(false);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    const query = search.toLowerCase();
    return FOOD_CATALOG.filter(item => 
      item.name.toLowerCase().includes(query)
    ).slice(0, 20); // Limit to 20 results for performance
  }, [search]);

  const addItem = (food: FoodItem) => {
    const existingIdx = items.findIndex(i => i.id === food.id);
    if (existingIdx >= 0) {
      const newItems = [...items];
      newItems[existingIdx].servings += 1;
      setItems(newItems);
    } else {
      setItems([...items, { ...food, servings: 1 }]);
    }
    setSearch("");
    setIsSearching(false);
  };

  const updateServings = (idx: number, delta: number) => {
    const newItems = [...items];
    const newServings = newItems[idx].servings + delta;
    
    if (newServings <= 0) {
      removeItem(idx);
    } else {
      // Limit to max 20 servings to prevent crazy numbers
      newItems[idx].servings = Math.min(newServings, 20);
      setItems(newItems);
    }
  };

  const removeItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const totals = items.reduce((acc, item) => {
    return {
      calories: acc.calories + (item.calories * item.servings),
      protein: acc.protein + (item.protein * item.servings),
      carbs: acc.carbs + (item.carbs * item.servings),
      fat: acc.fat + (item.fat * item.servings),
    };
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const handleSave = () => {
    if (items.length === 0) {
      toast({ title: "Empty Meal", description: "Please add at least one item.", variant: "destructive" });
      return;
    }
    
    setSaving(true);
    
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    
    const dbItems = items.map(item => ({
      name: item.name,
      grams: item.servingSize * item.servings,
      confidence: 1.0, // Manual entry implies high confidence
      calories: item.calories * item.servings,
      protein: item.protein * item.servings,
      carbs: item.carbs * item.servings,
      fat: item.fat * item.servings,
    }));

    storage.createMeal(username, {
      name: mealName.trim() || "Custom Meal",
      date: dateStr,
      time: timeStr,
      mealType,
      calories: Math.round(totals.calories),
      protein: Math.round(totals.protein),
      carbs: Math.round(totals.carbs),
      fat: Math.round(totals.fat),
      fiber: null,
      imageData: null,
      source: "database",
      items: dbItems,
      avgConfidence: 1.0,
    });

    toast({ title: "Meal saved!", description: `${mealName} logged to journal.` });
    setSaving(false);
    setTimeout(() => setLocation("/"), 600);
  };

  return (
    <div className="max-w-3xl mx-auto px-5 py-6 pb-40 min-h-screen relative" data-testid="page-meal-builder">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 mb-6 animate-fade-up">
        <button 
          onClick={() => setLocation("/")} 
          className="w-9 h-9 rounded-full flex items-center justify-center card scale-press"
        >
          <ArrowLeft className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
        </button>
        <div className="flex-1">
          <input 
            type="text" 
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
            className="text-xl font-bold bg-transparent outline-none w-full"
            style={{ color: "var(--text-primary)" }}
            placeholder="Name your meal..."
          />
        </div>
      </div>

      {/* ── Search / Add Bar ── */}
      <div className="relative mb-6 animate-fade-up z-30" style={{ animationDelay: "40ms" }}>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "var(--text-muted)" }} />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setIsSearching(e.target.value.length > 0);
            }}
            onFocus={() => setIsSearching(search.length > 0)}
            placeholder="Search foods to add..."
            className="w-full pl-11 pr-4 py-3.5 rounded-2xl outline-none text-sm font-medium"
            style={{ 
              background: "var(--bg-card)", 
              border: "1px solid var(--border-light)",
              boxShadow: "var(--shadow-sm)",
              color: "var(--text-primary)" 
            }}
          />
        </div>

        {/* Dropdown Results */}
        {isSearching && searchResults.length > 0 && (
          <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl p-2 shadow-lg z-50 max-h-[60vh] overflow-y-auto" style={{ border: "1px solid var(--border-light)" }}>
            {searchResults.map(result => (
              <button 
                key={result.id}
                onClick={() => addItem(result)}
                className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl text-left transition-colors"
              >
                <span className="text-xl">{result.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>{result.name}</p>
                  <div className="flex gap-2 text-[10px]" style={{ color: "var(--text-muted)" }}>
                    <span>{result.calories} kcal</span>
                    <span>•</span>
                    <span>{result.servingSize}{result.servingUnit}</span>
                  </div>
                </div>
                <Plus className="h-4 w-4" style={{ color: "var(--accent-purple)" }} />
              </button>
            ))}
          </div>
        )}
        
        {isSearching && searchResults.length === 0 && search.trim() !== "" && (
          <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl p-6 text-center shadow-lg z-50">
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>No foods match your search.</p>
          </div>
        )}
      </div>

      {/* Backdrop to close search dropdown */}
      {isSearching && (
        <div 
          className="fixed inset-0 z-20"
          onClick={() => setIsSearching(false)}
        />
      )}

      {/* ── Added Items List ── */}
      <div className="space-y-3 animate-fade-up relative z-10" style={{ animationDelay: "80ms" }}>
        {items.length === 0 ? (
          <div className="card border-dashed border-2 bg-transparent flex flex-col items-center justify-center p-12 text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-3" style={{ background: "var(--accent-purple-soft)" }}>
              <Search className="h-6 w-6" style={{ color: "var(--accent-purple)" }} />
            </div>
            <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>Your meal is empty</p>
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Search above to start adding foods.</p>
          </div>
        ) : (
          items.map((item, idx) => (
            <div key={`${item.id}-${idx}`} className="card p-4 flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl flex-shrink-0">{item.emoji}</span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }}>{item.name}</h3>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {Math.round(item.calories * item.servings)} kcal • {item.servingSize * item.servings}{item.servingUnit}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => removeItem(idx)}
                  className="p-1 rounded-full text-red-400 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: "var(--border-light)" }}>
                <div className="flex gap-3 text-[11px] tabular-nums font-medium">
                  <span className="text-gradient-protein">P {Math.round(item.protein * item.servings)}g</span>
                  <span className="text-gradient-carbs">C {Math.round(item.carbs * item.servings)}g</span>
                  <span className="text-gradient-fat">F {Math.round(item.fat * item.servings)}g</span>
                </div>
                
                <div className="serving-stepper flex items-center gap-3 bg-gray-50 rounded-full p-1 border" style={{ borderColor: "var(--border-light)" }}>
                  <button 
                    onClick={() => updateServings(idx, -0.5)}
                    className="w-6 h-6 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500 hover:text-black transition-colors"
                  >
                    -
                  </button>
                  <span className="text-xs font-bold w-4 text-center">{item.servings}</span>
                  <button 
                    onClick={() => updateServings(idx, 0.5)}
                    className="w-6 h-6 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500 hover:text-black transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Sticky Bottom Save Bar ── */}
      <div className="meal-builder-total fixed bottom-0 left-0 right-0 z-40 bg-white shadow-[0_-8px_30px_rgba(0,0,0,0.08)] pb-[env(safe-area-inset-bottom)] animate-slide-up">
        <div className="max-w-2xl mx-auto px-5 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>Total Nutrition</p>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-black tabular-nums leading-none text-gradient-calories">{Math.round(totals.calories)}</span>
                <span className="text-sm font-semibold mb-0.5" style={{ color: "var(--text-secondary)" }}>kcal</span>
              </div>
            </div>
            
            <div className="flex gap-4 text-xs tabular-nums font-semibold text-right">
              <div className="flex flex-col">
                <span style={{ color: "var(--text-muted)" }}>Protein</span>
                <span className="text-gradient-protein">{Math.round(totals.protein)}g</span>
              </div>
              <div className="flex flex-col">
                <span style={{ color: "var(--text-muted)" }}>Carbs</span>
                <span className="text-gradient-carbs">{Math.round(totals.carbs)}g</span>
              </div>
              <div className="flex flex-col">
                <span style={{ color: "var(--text-muted)" }}>Fat</span>
                <span className="text-gradient-fat">{Math.round(totals.fat)}g</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 h-12">
            <Select value={mealType} onValueChange={setMealType}>
              <SelectTrigger className="w-1/3 h-full rounded-xl" style={{ border: "1px solid var(--border-light)", background: "var(--bg-secondary)" }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="breakfast">🌅 Breakfast</SelectItem>
                <SelectItem value="lunch">☀️ Lunch</SelectItem>
                <SelectItem value="dinner">🌙 Dinner</SelectItem>
                <SelectItem value="snack">🍎 Snack</SelectItem>
              </SelectContent>
            </Select>

            <button 
              onClick={handleSave}
              disabled={saving || items.length === 0}
              className="flex-1 h-full rounded-xl text-white font-bold flex items-center justify-center gap-2 transition-all scale-press"
              style={{ 
                background: items.length === 0 ? "var(--text-muted)" : "linear-gradient(135deg, #7C5CFC 0%, #A78BFA 100%)",
                boxShadow: items.length === 0 ? "none" : "var(--shadow-purple)",
                opacity: items.length === 0 ? 0.7 : 1
              }}
            >
              {saving ? (
                <>Saving...</>
              ) : (
                <><Check className="h-5 w-5" /> Save Meal</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
