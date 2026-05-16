const fs = require('fs');
const path = require('path');

const categories = [
  { id: 'fruits', name: 'Fruits', emoji: '🍎', bases: ['Apple', 'Banana', 'Orange', 'Strawberry', 'Grape', 'Mango', 'Pineapple', 'Watermelon', 'Peach', 'Pear', 'Plum', 'Kiwi', 'Blueberry', 'Raspberry', 'Blackberry', 'Cherry', 'Lemon', 'Lime', 'Coconut', 'Pomegranate', 'Avocado', 'Papaya', 'Fig', 'Apricot', 'Melon'] },
  { id: 'vegetables', name: 'Vegetables', emoji: '🥦', bases: ['Broccoli', 'Carrot', 'Tomato', 'Spinach', 'Kale', 'Lettuce', 'Cucumber', 'Bell Pepper', 'Onion', 'Garlic', 'Potato', 'Sweet Potato', 'Cauliflower', 'Cabbage', 'Zucchini', 'Eggplant', 'Mushroom', 'Asparagus', 'Celery', 'Green Bean', 'Pea', 'Corn', 'Radish', 'Turnip', 'Beet'] },
  { id: 'grains', name: 'Grains & Cereals', emoji: '🍚', bases: ['Brown Rice', 'White Rice', 'Quinoa', 'Oats', 'Barley', 'Millet', 'Buckwheat', 'Bulgur', 'Couscous', 'Cornmeal', 'Wheat Bran', 'Rye', 'Spelt', 'Farro', 'Teff', 'Amaranth', 'Sorghum', 'Wild Rice', 'Polenta', 'Grits'] },
  { id: 'bakery', name: 'Bread & Bakery', emoji: '🍞', bases: ['Whole Wheat Bread', 'White Bread', 'Sourdough', 'Rye Bread', 'Pita Bread', 'Bagel', 'Croissant', 'Muffin', 'Biscuit', 'Roll', 'Baguette', 'English Muffin', 'Flatbread', 'Naan', 'Tortilla', 'Pretzel', 'Scone', 'Brioche', 'Focaccia', 'Ciabatta'] },
  { id: 'dairy', name: 'Dairy & Eggs', emoji: '🥛', bases: ['Whole Milk', 'Skim Milk', 'Almond Milk', 'Soy Milk', 'Oat Milk', 'Greek Yogurt', 'Regular Yogurt', 'Cheddar Cheese', 'Mozzarella', 'Parmesan', 'Swiss Cheese', 'Feta Cheese', 'Brie', 'Cottage Cheese', 'Cream Cheese', 'Butter', 'Ghee', 'Egg', 'Egg White', 'Quail Egg'] },
  { id: 'meat', name: 'Meat & Poultry', emoji: '🥩', bases: ['Chicken Breast', 'Chicken Thigh', 'Ground Beef', 'Steak', 'Pork Chop', 'Bacon', 'Sausage', 'Turkey Breast', 'Ground Turkey', 'Lamb Chop', 'Veal', 'Duck', 'Venison', 'Ham', 'Salami', 'Prosciutto', 'Hot Dog', 'Meatball', 'Ribs', 'Bratwurst'] },
  { id: 'seafood', name: 'Seafood', emoji: '🐟', bases: ['Salmon', 'Tuna', 'Shrimp', 'Cod', 'Tilapia', 'Halibut', 'Trout', 'Mahi Mahi', 'Sardines', 'Anchovies', 'Crab', 'Lobster', 'Scallops', 'Mussels', 'Oysters', 'Clams', 'Squid', 'Octopus', 'Eel', 'Caviar'] },
  { id: 'legumes', name: 'Legumes & Beans', emoji: '🫘', bases: ['Black Beans', 'Kidney Beans', 'Pinto Beans', 'Chickpeas', 'Lentils', 'Navy Beans', 'Lima Beans', 'Soybeans', 'Edamame', 'Tofu', 'Tempeh', 'Mung Beans', 'Adzuki Beans', 'Cannellini Beans', 'Great Northern Beans', 'Split Peas', 'Black-eyed Peas', 'Fava Beans', 'Lupin Beans', 'Peanuts'] },
  { id: 'nuts', name: 'Nuts & Seeds', emoji: '🥜', bases: ['Almonds', 'Walnuts', 'Cashews', 'Pecans', 'Pistachios', 'Macadamia Nuts', 'Brazil Nuts', 'Pine Nuts', 'Hazelnuts', 'Chia Seeds', 'Flaxseeds', 'Pumpkin Seeds', 'Sunflower Seeds', 'Sesame Seeds', 'Hemp Seeds', 'Poppy Seeds', 'Almond Butter', 'Peanut Butter', 'Tahini', 'Sunflower Seed Butter'] },
  { id: 'oils', name: 'Oils & Fats', emoji: '🧈', bases: ['Olive Oil', 'Canola Oil', 'Coconut Oil', 'Avocado Oil', 'Vegetable Oil', 'Sesame Oil', 'Peanut Oil', 'Corn Oil', 'Sunflower Oil', 'Safflower Oil', 'Grapeseed Oil', 'Walnut Oil', 'Flaxseed Oil', 'Lard', 'Tallow', 'Duck Fat', 'Shortening', 'Margarine', 'Mayonnaise', 'Aioli'] },
  { id: 'snacks', name: 'Snacks', emoji: '🍿', bases: ['Potato Chips', 'Tortilla Chips', 'Popcorn', 'Pretzels', 'Crackers', 'Rice Cakes', 'Granola Bar', 'Protein Bar', 'Trail Mix', 'Beef Jerky', 'Fruit Snacks', 'Graham Crackers', 'Pork Rinds', 'Pita Chips', 'Veggie Chips', 'Chex Mix', 'Goldfish Crackers', 'Cheese Puffs', 'Roasted Chickpeas', 'Seaweed Snacks'] },
  { id: 'beverages', name: 'Beverages', emoji: '☕', bases: ['Coffee', 'Black Tea', 'Green Tea', 'Herbal Tea', 'Orange Juice', 'Apple Juice', 'Cranberry Juice', 'Grape Juice', 'Lemonade', 'Iced Tea', 'Cola', 'Diet Cola', 'Lemon-Lime Soda', 'Ginger Ale', 'Root Beer', 'Sparkling Water', 'Energy Drink', 'Sports Drink', 'Smoothie', 'Protein Shake'] },
  { id: 'condiments', name: 'Condiments & Sauces', emoji: '🧂', bases: ['Ketchup', 'Mustard', 'Soy Sauce', 'Hot Sauce', 'BBQ Sauce', 'Ranch Dressing', 'Italian Dressing', 'Caesar Dressing', 'Vinaigrette', 'Salsa', 'Guacamole', 'Hummus', 'Teriyaki Sauce', 'Sriracha', 'Hoisin Sauce', 'Fish Sauce', 'Oyster Sauce', 'Vinegar', 'Honey', 'Maple Syrup'] },
  { id: 'fastfood', name: 'Fast Food', emoji: '🍔', bases: ['Hamburger', 'Cheeseburger', 'French Fries', 'Pizza Slice', 'Taco', 'Burrito', 'Chicken Nuggets', 'Fried Chicken', 'Hot Dog', 'Onion Rings', 'Milkshake', 'Sub Sandwich', 'Wrap', 'Nachos', 'Quesadilla', 'Hash Browns', 'Breakfast Sandwich', 'Corndog', 'Chicken Tenders', 'Gyros'] },
  { id: 'desserts', name: 'Desserts', emoji: '🍰', bases: ['Ice Cream', 'Chocolate Chip Cookie', 'Brownie', 'Cake', 'Cupcake', 'Pie', 'Cheesecake', 'Pudding', 'Gelato', 'Sorbet', 'Macaron', 'Donut', 'Pastry', 'Tart', 'Fudge', 'Truffle', 'Candy Bar', 'Gummy Bears', 'Marshmallow', 'Cotton Candy'] },
  { id: 'international', name: 'International', emoji: '🌮', bases: ['Sushi Roll', 'Pad Thai', 'Curry', 'Ramen', 'Pho', 'Dumplings', 'Spring Roll', 'Samosa', 'Falafel', 'Shawarma', 'Kebab', 'Biryani', 'Tikka Masala', 'Paella', 'Fajitas', 'Enchiladas', 'Tamales', 'Empanadas', 'Bao', 'Kimchi'] },
  { id: 'prepared', name: 'Prepared & Frozen', emoji: '🍲', bases: ['Frozen Pizza', 'TV Dinner', 'Pot Pie', 'Mac and Cheese', 'Lasagna', 'Casserole', 'Ravioli', 'Tortellini', 'Meatloaf', 'Chili', 'Stew', 'Soup', 'Veggie Burger', 'Fish Sticks', 'Tater Tots', 'Pierogi', 'Meatballs', 'Stuffed Peppers', 'Stuffed Cabbage', 'Quiche'] },
  { id: 'baby', name: 'Baby & Toddler', emoji: '🍼', bases: ['Baby Cereal', 'Fruit Puree', 'Veggie Puree', 'Meat Puree', 'Teething Biscuits', 'Toddler Puffs', 'Yogurt Melts', 'Formula', 'Toddler Milk', 'Baby Pasta', 'Baby Oatmeal', 'Baby Rice', 'Mashed Banana', 'Mashed Sweet Potato', 'Mashed Peas', 'Mashed Carrots', 'Mashed Apples', 'Mashed Pears', 'Mashed Peaches', 'Mashed Squash'] }
];

const modifiers = [
  'Organic', 'Fresh', 'Raw', 'Cooked', 'Baked', 'Roasted', 'Fried', 'Steamed', 'Boiled', 'Grilled',
  'Smoked', 'Dried', 'Canned', 'Frozen', 'Sweet', 'Spicy', 'Salty', 'Sour', 'Bitter', 'Savory',
  'Large', 'Small', 'Medium', 'Extra Large', 'Jumbo', 'Mini', 'Premium', 'Artisan', 'Classic', 'Traditional',
  'Homemade', 'Store-bought', 'Gourmet', 'Rustic', 'Spiced', 'Seasoned', 'Plain', 'Unsalted', 'Salted', 'Glazed'
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max, decimals = 1) {
  const value = Math.random() * (max - min) + min;
  return Number(value.toFixed(decimals));
}

function generateItems() {
  const items = [];
  let id = 1;

  // Ensure we have at least 1000 items
  for (let i = 0; i < 60; i++) {
    for (const cat of categories) {
      const base = cat.bases[randomInt(0, cat.bases.length - 1)];
      const mod = modifiers[randomInt(0, modifiers.length - 1)];
      const useMod = Math.random() > 0.3; // 70% chance to have a modifier
      
      const name = useMod ? `${mod} ${base}` : base;
      
      // Basic macro generation based on category (very rough approximations)
      let calories, protein, carbs, fat, fiber;
      let servingSize, servingUnit;
      
      switch(cat.id) {
        case 'fruits':
          calories = randomInt(30, 100); protein = randomFloat(0, 2); carbs = randomFloat(10, 25); fat = randomFloat(0, 1); fiber = randomFloat(1, 5);
          servingSize = 100; servingUnit = 'g';
          break;
        case 'vegetables':
          calories = randomInt(10, 50); protein = randomFloat(0.5, 3); carbs = randomFloat(2, 10); fat = randomFloat(0, 0.5); fiber = randomFloat(1, 4);
          servingSize = 100; servingUnit = 'g';
          break;
        case 'meat':
        case 'seafood':
          calories = randomInt(100, 300); protein = randomFloat(15, 30); carbs = randomFloat(0, 5); fat = randomFloat(2, 20); fiber = 0;
          servingSize = 100; servingUnit = 'g';
          break;
        case 'dairy':
          calories = randomInt(50, 400); protein = randomFloat(3, 25); carbs = randomFloat(1, 15); fat = randomFloat(0, 35); fiber = 0;
          servingSize = 100; servingUnit = 'g';
          break;
        case 'bakery':
        case 'grains':
          calories = randomInt(100, 350); protein = randomFloat(2, 12); carbs = randomFloat(20, 70); fat = randomFloat(1, 10); fiber = randomFloat(1, 10);
          servingSize = 100; servingUnit = 'g';
          break;
        case 'oils':
          calories = randomInt(800, 900); protein = 0; carbs = 0; fat = randomFloat(90, 100); fiber = 0;
          servingSize = 15; servingUnit = 'ml'; // tbsp
          break;
        case 'nuts':
          calories = randomInt(500, 700); protein = randomFloat(10, 25); carbs = randomFloat(10, 30); fat = randomFloat(40, 60); fiber = randomFloat(5, 15);
          servingSize = 30; servingUnit = 'g';
          break;
        default:
          calories = randomInt(50, 500); protein = randomFloat(0, 20); carbs = randomFloat(0, 60); fat = randomFloat(0, 30); fiber = randomFloat(0, 10);
          servingSize = 100; servingUnit = 'g';
      }

      // Adjust to serving size if not 100g
      if (servingSize !== 100) {
        const ratio = servingSize / 100;
        calories = Math.round(calories * ratio);
        protein = Number((protein * ratio).toFixed(1));
        carbs = Number((carbs * ratio).toFixed(1));
        fat = Number((fat * ratio).toFixed(1));
        fiber = Number((fiber * ratio).toFixed(1));
      }

      // Add variation
      calories = Math.max(1, Math.round(calories * randomFloat(0.8, 1.2)));
      protein = Math.max(0, Number((protein * randomFloat(0.8, 1.2)).toFixed(1)));
      carbs = Math.max(0, Number((carbs * randomFloat(0.8, 1.2)).toFixed(1)));
      fat = Math.max(0, Number((fat * randomFloat(0.8, 1.2)).toFixed(1)));
      fiber = Math.max(0, Number((fiber * randomFloat(0.8, 1.2)).toFixed(1)));

      // Avoid exact duplicates
      if (!items.find(i => i.name === name)) {
        items.push({
          id: id.toString(),
          name,
          category: cat.name,
          emoji: cat.emoji,
          servingSize,
          servingUnit,
          defaultServings: 1,
          calories,
          protein,
          carbs,
          fat,
          fiber
        });
        id++;
      }
    }
  }

  return items;
}

const items = generateItems();

// Add some specific staple foods to ensure they exist
const staples = [
  { id: 's1', name: 'Apple', category: 'Fruits', emoji: '🍎', servingSize: 100, servingUnit: 'g', defaultServings: 1, calories: 52, protein: 0.3, carbs: 13.8, fat: 0.2, fiber: 2.4 },
  { id: 's2', name: 'Banana', category: 'Fruits', emoji: '🍌', servingSize: 100, servingUnit: 'g', defaultServings: 1, calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3, fiber: 2.6 },
  { id: 's3', name: 'Chicken Breast (Cooked)', category: 'Meat & Poultry', emoji: '🍗', servingSize: 100, servingUnit: 'g', defaultServings: 1, calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
  { id: 's4', name: 'Brown Rice (Cooked)', category: 'Grains & Cereals', emoji: '🍚', servingSize: 100, servingUnit: 'g', defaultServings: 1, calories: 112, protein: 2.6, carbs: 23.5, fat: 0.9, fiber: 1.8 },
  { id: 's5', name: 'Broccoli (Steamed)', category: 'Vegetables', emoji: '🥦', servingSize: 100, servingUnit: 'g', defaultServings: 1, calories: 35, protein: 2.4, carbs: 7.2, fat: 0.4, fiber: 3.3 },
  { id: 's6', name: 'Egg (Large, Boiled)', category: 'Dairy & Eggs', emoji: '🥚', servingSize: 50, servingUnit: 'g', defaultServings: 1, calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, fiber: 0 },
  { id: 's7', name: 'Oats (Dry)', category: 'Grains & Cereals', emoji: '🌾', servingSize: 40, servingUnit: 'g', defaultServings: 1, calories: 153, protein: 5.3, carbs: 27.4, fat: 2.6, fiber: 4.2 },
  { id: 's8', name: 'Salmon (Cooked)', category: 'Seafood', emoji: '🍣', servingSize: 100, servingUnit: 'g', defaultServings: 1, calories: 206, protein: 22.1, carbs: 0, fat: 12.3, fiber: 0 },
  { id: 's9', name: 'Almonds', category: 'Nuts & Seeds', emoji: '🥜', servingSize: 30, servingUnit: 'g', defaultServings: 1, calories: 173, protein: 6.4, carbs: 6.1, fat: 15.3, fiber: 3.8 },
  { id: 's10', name: 'Olive Oil', category: 'Oils & Fats', emoji: '🫒', servingSize: 15, servingUnit: 'ml', defaultServings: 1, calories: 119, protein: 0, carbs: 0, fat: 13.5, fiber: 0 },
];

for (const staple of staples) {
  if (!items.find(i => i.name === staple.name)) {
    items.unshift(staple);
  }
}

// Ensure unique IDs
items.forEach((item, index) => {
  item.id = (index + 1).toString();
});

const fileContent = `
export interface FoodItem {
  id: string;
  name: string;
  category: string;
  emoji: string;
  servingSize: number;
  servingUnit: string;
  defaultServings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export const FOOD_CATEGORIES = [
  { id: "all", label: "All", emoji: "🍽️" },
  { id: "fruits", label: "Fruits", emoji: "🍎" },
  { id: "vegetables", label: "Vegetables", emoji: "🥦" },
  { id: "grains", label: "Grains & Cereals", emoji: "🍚" },
  { id: "bakery", label: "Bread & Bakery", emoji: "🍞" },
  { id: "dairy", label: "Dairy & Eggs", emoji: "🥛" },
  { id: "meat", label: "Meat & Poultry", emoji: "🥩" },
  { id: "seafood", label: "Seafood", emoji: "🐟" },
  { id: "legumes", label: "Legumes & Beans", emoji: "🫘" },
  { id: "nuts", label: "Nuts & Seeds", emoji: "🥜" },
  { id: "oils", label: "Oils & Fats", emoji: "🧈" },
  { id: "snacks", label: "Snacks", emoji: "🍿" },
  { id: "beverages", label: "Beverages", emoji: "☕" },
  { id: "condiments", label: "Condiments & Sauces", emoji: "🧂" },
  { id: "fastfood", label: "Fast Food", emoji: "🍔" },
  { id: "desserts", label: "Desserts", emoji: "🍰" },
  { id: "international", label: "International", emoji: "🌮" },
  { id: "prepared", label: "Prepared & Frozen", emoji: "🍲" },
  { id: "baby", label: "Baby & Toddler", emoji: "🍼" }
];

export const FOOD_CATALOG: FoodItem[] = ${JSON.stringify(items, null, 2)};
`;

fs.writeFileSync(path.join(__dirname, 'client/src/data/food-catalog.ts'), fileContent.trim());
console.log('Successfully generated food catalog with', items.length, 'items.');
