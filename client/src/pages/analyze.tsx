import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import * as userStorage from "@/lib/user-storage";
import { Camera, Loader2, Sparkles, Check, Trash2, AlertTriangle, RefreshCw, CheckCircle2, X, ArrowLeft, Settings, Key, Zap } from "lucide-react";

interface MealItem {
  name: string;
  grams: number;
  confidence: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  bbox?: { x: number; y: number; w: number; h: number };
}

interface AnalysisResult {
  name: string;
  items: MealItem[];
  totals: { calories: number; protein: number; carbs: number; fat: number };
  avgConfidence: number;
  aiPowered?: boolean;
  warning?: string;
}

const API_KEY_STORAGE_KEY = "nutriscan_gemini_key";

function getStoredApiKey(): string {
  return localStorage.getItem(API_KEY_STORAGE_KEY) || "";
}

function setStoredApiKey(key: string) {
  if (key) {
    localStorage.setItem(API_KEY_STORAGE_KEY, key);
  } else {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
  }
}

export default function AnalyzePage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const username = user?.username || "";
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [items, setItems] = useState<MealItem[]>([]);
  const [mealType, setMealType] = useState("lunch");
  const [saving, setSaving] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(getStoredApiKey());
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const hasApiKey = !!getStoredApiKey();

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please upload an image file.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
      setResult(null);
      setItems([]);
      setWarningMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const saveApiKey = () => {
    setStoredApiKey(apiKeyInput.trim());
    setShowKeyModal(false);
    toast({
      title: apiKeyInput.trim() ? "API key saved" : "API key removed",
      description: apiKeyInput.trim()
        ? "Your Gemini API key is stored locally. Real AI analysis is now active."
        : "Using demo mode with simulated results.",
    });
  };

  const analyzeImage = async () => {
    if (!imagePreview) return;
    setAnalyzing(true);
    setResult(null);
    setWarningMsg(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageData: imagePreview,
          apiKey: getStoredApiKey() || undefined,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Server error" }));
        throw new Error(err.error || `Server returned ${response.status}`);
      }

      const data: AnalysisResult = await response.json();

      if (data.warning) {
        setWarningMsg(data.warning);
      }

      setResult(data);
      setItems(data.items);
    } catch (err: any) {
      toast({
        title: "Analysis failed",
        description: err.message || "Could not analyze image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const updateItemGrams = (idx: number, newGrams: number) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const ratio = newGrams / item.grams;
        return { ...item, grams: newGrams, calories: item.calories * ratio, protein: item.protein * ratio, carbs: item.carbs * ratio, fat: item.fat * ratio };
      })
    );
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
    setEditingIdx(null);
  };

  const totals = items.reduce(
    (a, it) => ({ calories: a.calories + it.calories, protein: a.protein + it.protein, carbs: a.carbs + it.carbs, fat: a.fat + it.fat }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const saveMeal = async () => {
    if (items.length === 0 || !result) return;
    setSaving(true);
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const avgConf = items.reduce((s, i) => s + i.confidence, 0) / items.length;

    userStorage.createMeal(username, {
      name: result.name,
      date: dateStr,
      time: timeStr,
      mealType,
      calories: Math.round(totals.calories),
      protein: Math.round(totals.protein),
      carbs: Math.round(totals.carbs),
      fat: Math.round(totals.fat),
      fiber: null,
      imageData: null, // Don't store large base64 in localStorage
      source: "ai",
      items,
      avgConfidence: avgConf,
    });

    toast({ title: "Meal saved", description: `${result.name} added to ${mealType}.` });
    setSaving(false);
    setTimeout(() => setLocation("/"), 600);
  };

  const getConfidenceBadge = (conf: number) => {
    if (conf >= 0.85) return { icon: <CheckCircle2 className="h-3 w-3" />, label: "High", classes: "bg-green-50 text-green-600 border-green-200" };
    if (conf >= 0.6) return { icon: <AlertTriangle className="h-3 w-3" />, label: "Medium", classes: "bg-amber-50 text-amber-600 border-amber-200" };
    return { icon: <RefreshCw className="h-3 w-3" />, label: "Low", classes: "bg-red-50 text-red-600 border-red-200" };
  };

  return (
    <div className="max-w-3xl mx-auto px-5 py-6 pb-24" data-testid="page-analyze">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => setLocation("/")} className="w-9 h-9 rounded-full flex items-center justify-center card scale-press">
          <ArrowLeft className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Scan a Meal</h1>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {hasApiKey ? "Gemini AI · real food detection" : "Demo mode · add API key for real AI"}
          </p>
        </div>
        <button
          onClick={() => { setApiKeyInput(getStoredApiKey()); setShowKeyModal(true); }}
          className="w-9 h-9 rounded-full flex items-center justify-center card scale-press relative"
          data-testid="button-api-settings"
          aria-label="API key settings"
        >
          <Settings className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
          {hasApiKey && (
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-500 border-2" style={{ borderColor: "var(--bg-primary)" }} />
          )}
        </button>
      </div>

      {/* ─── API Key Modal ───────────────────────────────────────── */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: "rgba(0,0,0,0.4)" }}>
          <div className="card-elevated rounded-2xl p-6 w-full max-w-md space-y-4 animate-fade-up" style={{ background: "var(--bg-card)" }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-purple flex items-center justify-center">
                <Key className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>Gemini API Key</h2>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>Stored locally in your browser only</p>
              </div>
            </div>

            <div className="space-y-2">
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-4 py-3 rounded-xl text-sm border outline-none transition-all focus:ring-2"
                style={{
                  background: "var(--bg-primary)",
                  borderColor: "var(--border-light)",
                  color: "var(--text-primary)",
                }}
                data-testid="input-api-key"
                autoFocus
              />
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                Get a free key at{" "}
                <a href="https://aistudio.google.com" target="_blank" rel="noreferrer" className="underline" style={{ color: "var(--accent-purple)" }}>
                  aistudio.google.com
                </a>
                {" "}→ Get API key
              </p>
            </div>

            <div className="flex gap-2 pt-1">
              <Button
                onClick={() => setShowKeyModal(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={saveApiKey}
                className="flex-1 gradient-purple border-0 text-white font-semibold"
                style={{ boxShadow: "var(--shadow-purple)" }}
              >
                {apiKeyInput.trim() ? "Save Key" : "Clear Key"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {!imagePreview && (
        <div
          className="relative rounded-2xl border-2 border-dashed cursor-pointer flex flex-col items-center justify-center min-h-[280px] scale-press transition-all"
          style={{ borderColor: "var(--border-light)", background: "var(--bg-card)" }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          data-testid="drop-zone"
        >
          <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} data-testid="input-file" />
          <div className="flex flex-col items-center gap-3 py-10">
            <div className="w-16 h-16 rounded-full gradient-purple flex items-center justify-center" style={{ boxShadow: "var(--shadow-purple)" }}>
              <Camera className="h-7 w-7 text-white" />
            </div>
            <p className="text-base font-medium" style={{ color: "var(--text-primary)" }}>Tap to capture or upload</p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {hasApiKey ? "Gemini AI · real food detection · editable" : "Demo mode · tap ⚙ to add API key"}
            </p>
          </div>
        </div>
      )}

      {imagePreview && (
        <div className="space-y-5">
          <div className="relative rounded-2xl overflow-hidden card-elevated">
            <div className="relative">
              <img src={imagePreview} alt="Meal" className="w-full h-[220px] object-cover" />
              {result && items.map((item, i) => item.bbox && (
                <div key={i} className="absolute border-2 border-dashed rounded-lg"
                  style={{
                    left: `${item.bbox.x}%`, top: `${item.bbox.y}%`, width: `${item.bbox.w}%`, height: `${item.bbox.h}%`,
                    borderColor: item.confidence >= 0.85 ? "#22C55E" : item.confidence >= 0.6 ? "#F59E0B" : "#EF4444",
                  }}
                >
                  <span className="absolute -top-6 left-0 text-[10px] px-2 py-0.5 rounded-full whitespace-nowrap bg-white shadow-sm" style={{ color: "var(--text-primary)" }}>
                    {item.name} · {Math.round(item.confidence * 100)}%
                  </span>
                </div>
              ))}
              <button onClick={() => { setImagePreview(null); setResult(null); setItems([]); setWarningMsg(null); }}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur flex items-center justify-center shadow-sm" data-testid="button-clear">
                <X className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
              </button>
            </div>

            {!result && (
              <div className="p-4 flex items-center gap-3">
                <Select value={mealType} onValueChange={setMealType}>
                  <SelectTrigger className="w-[140px]" data-testid="select-meal-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="breakfast">🌅 Breakfast</SelectItem>
                    <SelectItem value="lunch">☀️ Lunch</SelectItem>
                    <SelectItem value="dinner">🌙 Dinner</SelectItem>
                    <SelectItem value="snack">🍎 Snack</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={analyzeImage} disabled={analyzing} className="flex-1 gradient-purple border-0 text-white font-semibold" style={{ boxShadow: "var(--shadow-purple)" }} data-testid="button-analyze">
                  {analyzing ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Analyzing...</> : <><Sparkles className="h-4 w-4 mr-2" />Analyze</>}
                </Button>
              </div>
            )}
          </div>

          {analyzing && !result && (
            <div className="card-elevated p-8 flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin" style={{ color: "var(--accent-purple)" }} />
              <p className="text-sm" style={{ color: "var(--text-primary)" }}>
                {hasApiKey ? "Analyzing with Gemini AI..." : "Loading demo data..."}
              </p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {hasApiKey ? "Identifying items · estimating portions · calculating macros" : "Simulated analysis"}
              </p>
            </div>
          )}

          {/* Warning banner for demo/error mode */}
          {warningMsg && (
            <div className="card-elevated rounded-xl p-3 flex items-start gap-3" style={{ background: "var(--bg-card)", border: "1px solid #F59E0B33" }}>
              <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" style={{ color: "#F59E0B" }} />
              <div className="flex-1 min-w-0">
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{warningMsg}</p>
                {!hasApiKey && (
                  <button
                    onClick={() => { setApiKeyInput(""); setShowKeyModal(true); }}
                    className="text-xs mt-1 underline flex items-center gap-1"
                    style={{ color: "var(--accent-purple)" }}
                  >
                    <Key className="h-3 w-3" />Add API key
                  </button>
                )}
              </div>
            </div>
          )}

          {/* AI Powered badge */}
          {result && result.aiPowered && !warningMsg && (
            <div className="card-elevated rounded-xl p-3 flex items-center gap-3" style={{ background: "var(--bg-card)", border: "1px solid #22C55E33" }}>
              <Zap className="h-4 w-4 flex-shrink-0" style={{ color: "#22C55E" }} />
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                <span className="font-semibold" style={{ color: "#22C55E" }}>Real AI analysis</span> — Powered by Google Gemini. Results are based on the actual image.
              </p>
            </div>
          )}

          {result && items.length > 0 && (
            <>
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <h2 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>{result.name}</h2>
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {items.length} items · {Math.round(result.avgConfidence * 100)}% avg
                  </span>
                </div>
                <div className="space-y-2">
                  {items.map((item, i) => {
                    const badge = getConfidenceBadge(item.confidence);
                    const isEditing = editingIdx === i;
                    return (
                      <div key={i} className="card-elevated overflow-hidden" data-testid={`item-card-${i}`}>
                        <button onClick={() => setEditingIdx(isEditing ? null : i)} className="w-full px-4 py-3 text-left">
                          <div className="flex items-center gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{item.name}</span>
                                <span className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full border ${badge.classes}`}>
                                  {badge.icon}{badge.label}
                                </span>
                              </div>
                              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>~{Math.round(item.grams)}g</p>
                            </div>
                            <div className="flex items-center gap-3 text-xs tabular-nums flex-shrink-0">
                              <span className="text-gradient-protein font-semibold">P {Math.round(item.protein)}g</span>
                              <span className="text-gradient-carbs font-semibold">C {Math.round(item.carbs)}g</span>
                              <span className="text-gradient-fat font-semibold">F {Math.round(item.fat)}g</span>
                            </div>
                          </div>
                        </button>
                        {isEditing && (
                          <div className="px-4 pb-4 pt-2 space-y-3 animate-fade-up" style={{ borderTop: "1px solid var(--border-light)" }}>
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <label className="text-xs" style={{ color: "var(--text-muted)" }}>Portion size</label>
                                <span className="text-xs font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>{Math.round(item.grams)}g</span>
                              </div>
                              <input type="range" min={10} max={500} value={item.grams} onChange={(e) => updateItemGrams(i, +e.target.value)}
                                className="w-full accent-purple-500" data-testid={`slider-grams-${i}`} />
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>{Math.round(item.calories)} kcal</span>
                              <button onClick={() => removeItem(i)} className="text-xs flex items-center gap-1 hover:underline" style={{ color: "var(--accent-red)" }} data-testid={`button-remove-item-${i}`}>
                                <Trash2 className="h-3 w-3" />Remove
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="sticky bottom-4 glass-strong rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between text-sm flex-wrap gap-2">
                  <span className="text-gradient-calories font-bold text-base tabular-nums">{Math.round(totals.calories)} kcal</span>
                  <div className="flex gap-3 text-xs tabular-nums">
                    <span className="text-gradient-protein font-semibold">P {Math.round(totals.protein)}g</span>
                    <span className="text-gradient-carbs font-semibold">C {Math.round(totals.carbs)}g</span>
                    <span className="text-gradient-fat font-semibold">F {Math.round(totals.fat)}g</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Select value={mealType} onValueChange={setMealType}>
                    <SelectTrigger className="w-[130px]" data-testid="select-meal-type-save"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="breakfast">🌅 Breakfast</SelectItem>
                      <SelectItem value="lunch">☀️ Lunch</SelectItem>
                      <SelectItem value="dinner">🌙 Dinner</SelectItem>
                      <SelectItem value="snack">🍎 Snack</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button onClick={saveMeal} disabled={saving || items.length === 0}
                    className="flex-1 gradient-purple border-0 text-white font-semibold h-11" style={{ boxShadow: "var(--shadow-purple)" }} data-testid="button-save-meal">
                    {saving ? <><Check className="h-4 w-4 mr-2" />Saving...</> : "Save Meal"}
                  </Button>
                </div>
                <p className="text-[10px] text-center" style={{ color: "var(--text-muted)" }}>
                  {result.aiPowered ? "AI estimates based on your actual photo." : "Estimates. Tap any item to adjust portions."}
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
