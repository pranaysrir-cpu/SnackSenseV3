import { useState } from "react";
import { useLocation } from "wouter";
import { MacroDonut } from "@/components/macro-donut";
import { ArrowLeft, Bookmark, Flame, Clock, UtensilsCrossed } from "lucide-react";

// Full recipe data store
export const ALL_RECIPES = [
  {
    id: 1,
    name: "Spaghetti alla Carbonara",
    image: "/images/carbonara.png",
    calories: 273,
    time: "10 min",
    serves: 5,
    protein: { pct: 9, grams: 8 },
    carbs: { pct: 13, grams: 45 },
    fat: { pct: 78, grams: 23.2 },
    mealType: "lunch",
    description:
      "Transform your culinary experience with this authentic Italian carbonara. Made with perfectly al dente spaghetti, crispy guanciale, a velvety egg sauce enriched with Pecorino Romano, and finished with freshly cracked black pepper. This Roman classic brings the heart of Italy to your table.",
    ingredients: [
      "400g spaghetti",
      "200g guanciale or pancetta",
      "4 large egg yolks + 2 whole eggs",
      "100g Pecorino Romano, finely grated",
      "Freshly cracked black pepper",
      "Salt for pasta water",
    ],
    instructions: [
      "Bring a large pot of salted water to a rolling boil. Cook spaghetti to al dente.",
      "Cut guanciale into small strips and cook in a large skillet over medium heat until crispy.",
      "In a bowl, whisk together egg yolks, whole eggs, and Pecorino Romano.",
      "Add hot pasta to the guanciale pan (off heat). Toss to coat.",
      "Pour egg mixture over pasta, tossing quickly to create a creamy sauce.",
      "Serve immediately with extra Pecorino and black pepper.",
    ],
  },
  {
    id: 2,
    name: "Avocado Toast with Poached Egg",
    image: "/images/avocado_toast.png",
    calories: 310,
    time: "15 min",
    serves: 2,
    protein: { pct: 18, grams: 14 },
    carbs: { pct: 40, grams: 31 },
    fat: { pct: 42, grams: 14.5 },
    mealType: "breakfast",
    description:
      "A modern brunch classic featuring perfectly ripe avocado mashed on artisan sourdough bread, topped with a golden poached egg, fresh microgreens, cherry tomatoes, and a sprinkle of everything bagel seasoning.",
    ingredients: [
      "2 slices sourdough bread",
      "1 ripe avocado",
      "2 fresh eggs",
      "Cherry tomatoes, halved",
      "Microgreens",
      "Red pepper flakes, sesame seeds",
      "Lemon juice, salt, pepper",
    ],
    instructions: [
      "Toast sourdough bread until golden and crispy.",
      "Mash avocado with lemon juice, salt, and pepper.",
      "Poach eggs in simmering water with a splash of vinegar for 3-4 minutes.",
      "Spread avocado on toast, top with poached egg, tomatoes, and microgreens.",
      "Finish with red pepper flakes and sesame seeds.",
    ],
  },
  {
    id: 3,
    name: "Grilled Chicken Salad",
    image: "/images/grilled_chicken.png",
    calories: 380,
    time: "25 min",
    serves: 3,
    protein: { pct: 45, grams: 42 },
    carbs: { pct: 20, grams: 19 },
    fat: { pct: 35, grams: 14.8 },
    mealType: "lunch",
    description:
      "A hearty grilled chicken breast served over a bed of mixed greens with roasted vegetables, crumbled feta, red onion, and a light balsamic vinaigrette.",
    ingredients: [
      "2 chicken breasts",
      "Mixed greens",
      "Roasted vegetables (zucchini, carrots, tomatoes)",
      "Feta cheese",
      "Red onion, sliced",
      "Balsamic vinaigrette",
    ],
    instructions: [
      "Season chicken breasts with herbs and grill until cooked through.",
      "Roast vegetables at 400°F for 20 minutes.",
      "Assemble salad with greens, sliced chicken, and roasted veggies.",
      "Top with feta and red onion, drizzle with balsamic vinaigrette.",
    ],
  },
  {
    id: 4,
    name: "Acai Smoothie Bowl",
    image: "/images/smoothie_bowl.png",
    calories: 240,
    time: "10 min",
    serves: 1,
    protein: { pct: 12, grams: 7 },
    carbs: { pct: 68, grams: 41 },
    fat: { pct: 20, grams: 5.3 },
    mealType: "breakfast",
    description:
      "A vibrant acai smoothie bowl packed with antioxidants, topped with fresh berries, banana slices, crunchy granola, coconut flakes, and chia seeds. A beautiful and nutritious start to your day.",
    ingredients: [
      "2 acai packets, frozen",
      "1 banana",
      "½ cup mixed berries",
      "¼ cup granola",
      "Coconut flakes, chia seeds",
      "Honey to drizzle",
    ],
    instructions: [
      "Blend frozen acai packets with half a banana and a splash of almond milk until thick and smooth.",
      "Pour into a bowl.",
      "Top with sliced banana, berries, granola, coconut flakes, and chia seeds.",
      "Drizzle with honey and serve immediately.",
    ],
  },
  {
    id: 5,
    name: "Vegan Buddha Bowl",
    image: "/images/vegan_bowl.png",
    calories: 420,
    time: "30 min",
    serves: 2,
    protein: { pct: 15, grams: 16 },
    carbs: { pct: 55, grams: 58 },
    fat: { pct: 30, grams: 14 },
    mealType: "lunch",
    description:
      "A colorful and nutrient-dense vegan bowl featuring quinoa, roasted sweet potato, crispy chickpeas, fresh avocado, kale, and a creamy tahini dressing.",
    ingredients: [
      "1 cup quinoa",
      "1 sweet potato, cubed",
      "1 can chickpeas, drained",
      "1 avocado",
      "2 cups kale, chopped",
      "Tahini, lemon juice, garlic",
    ],
    instructions: [
      "Cook quinoa according to package directions.",
      "Roast sweet potato and chickpeas at 425°F for 25 minutes until crispy.",
      "Massage kale with olive oil and a pinch of salt.",
      "Assemble bowls with quinoa, roasted veggies, kale, and sliced avocado.",
      "Whisk tahini with lemon juice, garlic, and water. Drizzle over bowls.",
    ],
  },
  {
    id: 6,
    name: "Salmon with Herb & Garlic",
    image: "/images/salmon.png",
    calories: 320,
    time: "20 min",
    serves: 2,
    protein: { pct: 52, grams: 42 },
    carbs: { pct: 8, grams: 6.4 },
    fat: { pct: 40, grams: 14.2 },
    mealType: "dinner",
    description:
      "Perfectly pan-seared salmon fillet topped with a fragrant herb and garlic butter, served with tender asparagus and baby potatoes.",
    ingredients: [
      "2 salmon fillets",
      "Fresh herbs (dill, parsley, thyme)",
      "4 cloves garlic, minced",
      "Butter",
      "Asparagus spears",
      "Baby potatoes",
      "Lemon wedges",
    ],
    instructions: [
      "Season salmon with salt and pepper.",
      "Sear skin-side down in a hot pan with oil for 4 minutes.",
      "Flip and cook 3 more minutes. Add butter, garlic, and herbs to the pan.",
      "Baste salmon with the herb butter.",
      "Serve with roasted asparagus and potatoes, garnish with lemon.",
    ],
  },
  {
    id: 7,
    name: "Morning Oatmeal Bowl",
    image: "/images/morning_meal.png",
    calories: 225,
    time: "8 min",
    serves: 1,
    protein: { pct: 14, grams: 8 },
    carbs: { pct: 65, grams: 37 },
    fat: { pct: 21, grams: 5.3 },
    mealType: "breakfast",
    description:
      "A warm and comforting oatmeal bowl topped with fresh blueberries, banana slices, honey drizzle, and crunchy nuts. The perfect wholesome start to your day.",
    ingredients: [
      "1 cup rolled oats",
      "1½ cups milk or almond milk",
      "Fresh blueberries",
      "1 banana, sliced",
      "Mixed nuts (almonds, walnuts)",
      "Honey, chia seeds",
    ],
    instructions: [
      "Cook oats with milk over medium heat, stirring occasionally, for 5 minutes.",
      "Transfer to a bowl.",
      "Top with blueberries, banana slices, nuts, and chia seeds.",
      "Drizzle with honey and serve warm.",
    ],
  },
  {
    id: 8,
    name: "Pasta Pomodoro",
    image: "/images/olive_garden.png",
    calories: 450,
    time: "20 min",
    serves: 4,
    protein: { pct: 14, grams: 16 },
    carbs: { pct: 60, grams: 68 },
    fat: { pct: 26, grams: 13 },
    mealType: "dinner",
    description:
      "Classic Italian pasta with a rich, slow-simmered tomato sauce, fresh basil, and generous Parmesan. Simple ingredients, extraordinary flavor.",
    ingredients: [
      "400g pasta (fettuccine or penne)",
      "800g San Marzano tomatoes",
      "4 cloves garlic",
      "Fresh basil leaves",
      "Parmesan cheese",
      "Olive oil, red pepper flakes",
    ],
    instructions: [
      "Cook pasta in salted water to al dente.",
      "Sauté garlic in olive oil, add crushed tomatoes and simmer 15 minutes.",
      "Season with salt, pepper, and red pepper flakes.",
      "Toss pasta in the sauce, add torn basil.",
      "Serve with grated Parmesan.",
    ],
  },
];

export default function RecipeDetailPage({ params }: { params: { id: string } }) {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"description" | "ingredients" | "instructions">("description");
  const [bookmarked, setBookmarked] = useState(false);

  const recipeId = parseInt(params.id);
  const recipe = ALL_RECIPES.find((r) => r.id === recipeId);

  if (!recipe) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
        <p style={{ color: "var(--text-muted)" }}>Recipe not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "#FFFFFF" }} data-testid="page-recipe-detail">
      {/* ── Hero image ── */}
      <div className="relative" style={{ height: "16rem" }}>
        <img
          src={recipe.image}
          alt={recipe.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, transparent 40%)" }} />

        {/* Back arrow */}
        <button
          onClick={() => setLocation("/recipes")}
          className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/30 backdrop-blur-md flex items-center justify-center"
        >
          <ArrowLeft className="h-4 w-4 text-white" />
        </button>

        {/* Bookmark */}
        <button
          onClick={() => setBookmarked(!bookmarked)}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/30 backdrop-blur-md flex items-center justify-center"
        >
          <Bookmark
            className={`h-4 w-4 ${bookmarked ? "text-white fill-white" : "text-white"}`}
          />
        </button>
      </div>

      {/* ── White card panel ── */}
      <div
        className="relative bg-white rounded-t-3xl -mt-6 px-5 pt-6 pb-32"
        style={{ boxShadow: "0 -4px 20px rgba(0,0,0,0.08)" }}
      >
        {/* Recipe title */}
        <h1 className="text-xl font-bold mb-4 animate-fade-up" style={{ color: "var(--text-primary)" }}>
          {recipe.name}
        </h1>

        {/* Info chips */}
        <div className="flex gap-3 mb-6 animate-fade-up" style={{ animationDelay: "40ms" }}>
          <div className="info-chip">
            <Flame className="h-3.5 w-3.5" style={{ color: "#F97316" }} />
            <span>{recipe.calories} kcal</span>
          </div>
          <div className="info-chip">
            <Clock className="h-3.5 w-3.5" style={{ color: "#7C5CFC" }} />
            <span>{recipe.time}</span>
          </div>
          <div className="info-chip">
            <UtensilsCrossed className="h-3.5 w-3.5" style={{ color: "#22C55E" }} />
            <span>Serves {recipe.serves}</span>
          </div>
        </div>

        {/* Circular macro charts */}
        <div className="flex justify-around mb-6 animate-fade-up" style={{ animationDelay: "80ms" }}>
          <MacroDonut
            label="Protein"
            percentage={recipe.protein.pct}
            grams={recipe.protein.grams}
            color="#FF4D6D"
            bgColor="#FFE0E6"
          />
          <MacroDonut
            label="Carbs"
            percentage={recipe.carbs.pct}
            grams={recipe.carbs.grams}
            color="#22C55E"
            bgColor="#DCFCE7"
          />
          <MacroDonut
            label="Fat"
            percentage={recipe.fat.pct}
            grams={recipe.fat.grams}
            color="#F97316"
            bgColor="#FEF3C7"
          />
        </div>

        {/* Tabbed navigation */}
        <div className="tab-nav mb-4 animate-fade-up" style={{ animationDelay: "120ms" }}>
          <button
            className={`tab-nav-item ${activeTab === "description" ? "active" : ""}`}
            onClick={() => setActiveTab("description")}
          >
            Description
          </button>
          <button
            className={`tab-nav-item ${activeTab === "ingredients" ? "active" : ""}`}
            onClick={() => setActiveTab("ingredients")}
          >
            Ingredients
          </button>
          <button
            className={`tab-nav-item ${activeTab === "instructions" ? "active" : ""}`}
            onClick={() => setActiveTab("instructions")}
          >
            Instructions
          </button>
        </div>

        {/* Tab content */}
        <div className="animate-fade-up" style={{ animationDelay: "160ms" }}>
          {activeTab === "description" && (
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {recipe.description}
            </p>
          )}

          {activeTab === "ingredients" && (
            <ul className="space-y-3">
              {recipe.ingredients.map((ing, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5"
                    style={{ background: "var(--accent-purple)" }}
                  />
                  <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
                    {ing}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {activeTab === "instructions" && (
            <ol className="space-y-4">
              {recipe.instructions.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <div
                    className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-[11px] font-bold text-white"
                    style={{ background: "var(--accent-purple)" }}
                  >
                    {i + 1}
                  </div>
                  <p className="text-sm leading-relaxed pt-0.5" style={{ color: "var(--text-secondary)" }}>
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
