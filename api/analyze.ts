import { GoogleGenAI, Type } from "@google/genai";
import type { VercelRequest, VercelResponse } from "@vercel/node";

export interface AnalyzedItem {
  name: string;
  grams: number;
  confidence: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  bbox: { x: number; y: number; w: number; h: number };
}

export interface AnalysisResult {
  name: string;
  items: AnalyzedItem[];
  totals: { calories: number; protein: number; carbs: number; fat: number };
  avgConfidence: number;
  aiPowered: boolean;
}

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    name: {
      type: Type.STRING,
      description: "A short descriptive name for the overall meal/plate, e.g. 'Chicken Rice Bowl' or 'Breakfast Plate'",
    },
    items: {
      type: Type.ARRAY,
      description: "Each distinct food item visible in the image",
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: "Name of the food item, e.g. 'Grilled Chicken Breast'",
          },
          grams: {
            type: Type.NUMBER,
            description: "Estimated weight in grams",
          },
          confidence: {
            type: Type.NUMBER,
            description: "Your confidence in the identification, from 0.0 to 1.0",
          },
          calories: {
            type: Type.NUMBER,
            description: "Estimated calories (kcal) for this portion",
          },
          protein: {
            type: Type.NUMBER,
            description: "Estimated protein in grams",
          },
          carbs: {
            type: Type.NUMBER,
            description: "Estimated carbohydrates in grams",
          },
          fat: {
            type: Type.NUMBER,
            description: "Estimated fat in grams",
          },
          bbox_x: {
            type: Type.NUMBER,
            description: "Bounding box left position as a percentage (0-100) of image width",
          },
          bbox_y: {
            type: Type.NUMBER,
            description: "Bounding box top position as a percentage (0-100) of image height",
          },
          bbox_w: {
            type: Type.NUMBER,
            description: "Bounding box width as a percentage (0-100) of image width",
          },
          bbox_h: {
            type: Type.NUMBER,
            description: "Bounding box height as a percentage (0-100) of image height",
          },
        },
        required: ["name", "grams", "confidence", "calories", "protein", "carbs", "fat", "bbox_x", "bbox_y", "bbox_w", "bbox_h"],
      },
    },
  },
  required: ["name", "items"],
};

const ANALYSIS_PROMPT = `You are a professional nutritionist and food recognition AI. Analyze this food image carefully.

For EACH distinct food item visible in the image:
1. Identify what the food is (be specific, e.g. "Grilled Chicken Breast" not just "Chicken")
2. Estimate the portion size in grams based on visual cues (plate size, utensils for scale)
3. Calculate accurate macronutrients for that portion size using USDA nutritional data
4. Estimate your confidence (0.0 to 1.0) — use lower confidence for partially obscured items or ambiguous foods
5. Estimate a bounding box for where this item appears in the image (as percentages of image width/height)

Be thorough — identify sauces, garnishes, and side items too. Be accurate with the nutritional values.
If you cannot identify any food in the image, return a single item named "Unidentified Food" with your best estimate.`;

async function analyzeWithGemini(
  apiKey: string,
  imageBase64: string,
  mimeType: string,
): Promise<AnalysisResult> {
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        role: "user",
        parts: [
          { text: ANALYSIS_PROMPT },
          {
            inlineData: {
              data: imageBase64,
              mimeType,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  const text = response.text ?? "";
  const parsed = JSON.parse(text);

  const items: AnalyzedItem[] = (parsed.items || []).map((item: any) => ({
    name: item.name,
    grams: Math.round(item.grams),
    confidence: Math.min(1, Math.max(0, item.confidence)),
    calories: Math.round(item.calories),
    protein: +item.protein.toFixed(1),
    carbs: +item.carbs.toFixed(1),
    fat: +item.fat.toFixed(1),
    bbox: {
      x: Math.round(item.bbox_x),
      y: Math.round(item.bbox_y),
      w: Math.round(item.bbox_w),
      h: Math.round(item.bbox_h),
    },
  }));

  const totals = items.reduce(
    (a, it) => ({
      calories: a.calories + it.calories,
      protein: +(a.protein + it.protein).toFixed(1),
      carbs: +(a.carbs + it.carbs).toFixed(1),
      fat: +(a.fat + it.fat).toFixed(1),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  const avgConfidence =
    items.length > 0
      ? items.reduce((s, i) => s + i.confidence, 0) / items.length
      : 0;

  return {
    name: parsed.name || "Detected Meal",
    items,
    totals,
    avgConfidence,
    aiPowered: true,
  };
}

function getMockAnalysis(): AnalysisResult {
  const plateTemplates = [
    {
      name: "Chicken Rice Bowl",
      items: [
        { name: "Grilled Chicken Breast", grams: 185, confidence: 0.92, calories: 305, protein: 57, carbs: 0, fat: 6.7, bbox: { x: 12, y: 18, w: 42, h: 38 } },
        { name: "Brown Rice", grams: 150, confidence: 0.85, calories: 166, protein: 3.9, carbs: 34.6, fat: 1.4, bbox: { x: 48, y: 25, w: 40, h: 45 } },
        { name: "Steamed Broccoli", grams: 100, confidence: 0.88, calories: 35, protein: 2.4, carbs: 7, fat: 0.4, bbox: { x: 10, y: 58, w: 35, h: 32 } },
      ],
    },
    {
      name: "Breakfast Plate",
      items: [
        { name: "Scrambled Eggs", grams: 120, confidence: 0.91, calories: 186, protein: 12.6, carbs: 1.4, fat: 14.3, bbox: { x: 8, y: 15, w: 45, h: 40 } },
        { name: "Whole Wheat Toast", grams: 60, confidence: 0.87, calories: 162, protein: 8, carbs: 28, fat: 2.2, bbox: { x: 56, y: 20, w: 38, h: 32 } },
        { name: "Avocado Slices", grams: 68, confidence: 0.88, calories: 114, protein: 1.3, carbs: 6, fat: 10.5, bbox: { x: 12, y: 58, w: 40, h: 34 } },
      ],
    },
    {
      name: "Salmon Quinoa Plate",
      items: [
        { name: "Salmon Fillet", grams: 165, confidence: 0.94, calories: 343, protein: 33, carbs: 0, fat: 21.5, bbox: { x: 10, y: 20, w: 45, h: 40 } },
        { name: "Quinoa", grams: 120, confidence: 0.81, calories: 144, protein: 5.3, carbs: 25.3, fat: 2.3, bbox: { x: 55, y: 22, w: 38, h: 38 } },
        { name: "Avocado", grams: 60, confidence: 0.89, calories: 100, protein: 1.2, carbs: 5.3, fat: 9.2, bbox: { x: 14, y: 62, w: 32, h: 30 } },
      ],
    },
  ];

  const template = plateTemplates[Math.floor(Math.random() * plateTemplates.length)];
  const variance = 0.88 + Math.random() * 0.24;
  const items: AnalyzedItem[] = template.items.map((it) => ({
    ...it,
    grams: Math.round(it.grams * variance),
    calories: Math.round(it.calories * variance),
    protein: +(it.protein * variance).toFixed(1),
    carbs: +(it.carbs * variance).toFixed(1),
    fat: +(it.fat * variance).toFixed(1),
    confidence: Math.min(0.99, Math.max(0.45, it.confidence + (Math.random() - 0.5) * 0.1)),
  }));

  const totals = items.reduce(
    (a, it) => ({
      calories: a.calories + it.calories,
      protein: +(a.protein + it.protein).toFixed(1),
      carbs: +(a.carbs + it.carbs).toFixed(1),
      fat: +(a.fat + it.fat).toFixed(1),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
  const avgConfidence = items.reduce((s, i) => s + i.confidence, 0) / items.length;

  return { name: template.name, items, totals, avgConfidence, aiPowered: false };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { imageData, apiKey } = req.body || {};
  if (!imageData) return res.status(400).json({ error: "No image data provided" });

  if (!apiKey) {
    const mock = getMockAnalysis();
    return res.status(200).json({ ...mock, warning: "No API key provided — showing demo data. Add your Gemini API key for real analysis." });
  }

  try {
    const match = imageData.match(/^data:(image\\/\\w+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: "Invalid image data format. Expected a base64 data URL." });
    }
    const mimeType = match[1];
    const base64Data = match[2];

    const result = await analyzeWithGemini(apiKey, base64Data, mimeType);
    return res.status(200).json(result);
  } catch (err: any) {
    console.error("Gemini analysis error:", err.message || err);

    const mock = getMockAnalysis();
    const errorMsg = err.message?.includes("API_KEY")
      ? "Invalid API key. Please check your Gemini API key in settings."
      : \`AI analysis failed: \${err.message || "Unknown error"}. Showing demo data instead.\`;
    return res.status(200).json({ ...mock, warning: errorMsg });
  }
}
