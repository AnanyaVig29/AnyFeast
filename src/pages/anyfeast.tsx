/**
 * AnyFeast Onboarding & Dashboard Page
 * 
 * This file contains:
 * - Multi-step onboarding flow with kitchen garden theme
 * - Interactive maze-style progress visualization
 * - TopNav component with search, voice, camera, and navigation modals
 * - Gamification features (badges, confetti, streak tracking)
 * - LocalStorage-based state persistence
 * - Dashboard view showing personalized meal plan results
 */

// React core imports
import { useState, useEffect, useMemo, useRef } from "react";

// Routing
import { useLocation } from "wouter";

// Icon library
import {
  Search, Mic, ShoppingBag, Camera, ShoppingCart, ArrowLeft,
  Target, Scale, Zap, Activity, UtensilsCrossed, Award,
  ChefHat, Clock, Calendar as CalendarIcon, AlertCircle,
  Trophy, Star, Crown, Flame, Sparkles, Sprout, Leaf,
  Carrot, Flower, Utensils, Fish, Mountain, Sun,
  ShieldCheck, Home, Coffee, TrendingDown, TrendingUp, BookOpen,
  User
} from "lucide-react";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/** Onboarding steps in sequential order */
type Step = "country" | "gender" | "birthday" | "measurements" | "goal" | "target-weight" | "pace" | "activity" | "diet" | "preferences" | "cooking" | "dashboard";

/** Country configuration for localization */
type Country = {
  id: "india" | "uk";
  name: string;
  currency: string;
  flag: string;
};

// ============================================================================
// KITCHEN GARDEN MAZE COMPONENTS
// ============================================================================

/**
 * MazeMap - Visual progress tracker with animated path
 * 
 * Displays a winding garden path showing user's progress through onboarding.
 * Features:
 * - SVG-based path animation (grows as user progresses)
 * - Nodes for each step with completion states
 * - Kitchen garden theme with plant emojis
 * - Responsive positioning
 * 
 * @param currentStep - The active onboarding step
 * @param steps - Array of all onboarding step names
 */
function MazeMap({ currentStep, steps }: { currentStep: Step, steps: Step[] }) {
  const currentIndex = steps.indexOf(currentStep);

  // Node positions for S-shaped winding path (percentage-based for responsiveness)
  // Format: {x: horizontal%, y: vertical%}
  const positions = [
    { x: 10, y: 30 }, // Country
    { x: 30, y: 30 }, // Gender
    { x: 50, y: 30 }, // Birthday
    { x: 70, y: 30 }, // Measurements
    { x: 90, y: 45 }, // Goal (Turn)
    { x: 70, y: 60 }, // Target Weight
    { x: 50, y: 60 }, // Pace
    { x: 30, y: 60 }, // Activity
    { x: 10, y: 75 }, // Diet (Turn)
    { x: 20, y: 85 }, // Preferences
    { x: 40, y: 90 }, // Cooking
    { x: 70, y: 90 }, // Dashboard (End)
  ];

  return (
    <div className="w-full bg-transparent sticky top-16 z-40 overflow-hidden h-60 md:h-68 transition-all duration-500">
      <div className="mx-auto w-full max-w-3xl px-6 py-6 relative h-full">
        {/* SVG Maze Path */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <filter id="ink-filter">
              <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" />
            </filter>
          </defs>

          {/* Path Background (Faint Sketch) */}
          <path
            d={`M ${positions[0].x} ${positions[0].y} 
               L ${positions[1].x} ${positions[1].y} 
               L ${positions[2].x} ${positions[2].y} 
               L ${positions[3].x} ${positions[3].y} 
               Q ${positions[4].x} ${positions[4].y} ${positions[4].x} ${positions[4].y}
               L ${positions[5].x} ${positions[5].y}
               L ${positions[6].x} ${positions[6].y}
               L ${positions[7].x} ${positions[7].y}
               Q ${positions[8].x} ${positions[8].y} ${positions[8].x} ${positions[8].y}
               L ${positions[9].x} ${positions[9].y}
               L ${positions[10].x} ${positions[10].y}`}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="2"
            strokeDasharray="5 2"
            className="af-sketch-path"
          />

          {/* Active Path (Growing Vine) */}
          <path
            d={`M ${positions[0].x} ${positions[0].y} 
               ${currentIndex >= 1 ? `L ${positions[1].x} ${positions[1].y}` : ''} 
               ${currentIndex >= 2 ? `L ${positions[2].x} ${positions[2].y}` : ''} 
               ${currentIndex >= 3 ? `L ${positions[3].x} ${positions[3].y}` : ''} 
               ${currentIndex >= 4 ? `Q ${positions[4].x} ${positions[4].y} ${positions[4].x} ${positions[4].y}` : ''}
               ${currentIndex >= 5 ? `L ${positions[5].x} ${positions[5].y}` : ''}
               ${currentIndex >= 6 ? `L ${positions[6].x} ${positions[6].y}` : ''}
               ${currentIndex >= 7 ? `L ${positions[7].x} ${positions[7].y}` : ''}
               ${currentIndex >= 8 ? `Q ${positions[8].x} ${positions[8].y} ${positions[8].x} ${positions[8].y}` : ''}
               ${currentIndex >= 9 ? `L ${positions[9].x} ${positions[9].y}` : ''}
               ${currentIndex >= 10 ? `L ${positions[10].x} ${positions[10].y}` : ''}`}
            fill="none"
            stroke="#84cc16"
            strokeWidth="1"
            strokeLinecap="round"
            className="af-vine-grow drop-shadow-sm"
          />
        </svg>

        {/* Maze Nodes (Plots) */}
        {steps.map((s, idx) => {
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const pos = positions[idx];

          return (
            <div
              key={s}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 z-10 transition-all duration-500`}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            >
              <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center border-2 af-sketch-border transition-all duration-300 ${isCompleted ? "bg-green-100 border-green-500 text-green-600 scale-100" :
                isCurrent ? "bg-white border-green-600 text-green-600 scale-125 shadow-lg af-sketch-animate z-20" :
                  "bg-gray-50 border-gray-300 text-gray-300 scale-90"
                }`}>
                {isCompleted ? (
                  <Sprout size={16} className="af-bounce-in" />
                ) : isCurrent ? (
                  <span className="text-xs font-black">{idx + 1}</span>
                ) : (
                  <span className="text-[10px]">🔒</span>
                )}
              </div>

              {/* Plot Label */}
              {isCurrent && (
                <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-white/90 px-3 py-1 rounded-lg text-[10px] font-bold shadow-sm whitespace-nowrap border border-gray-200 af-fade-in z-30">
                  Plot {idx + 1}
                </div>
              )}
            </div>
          );
        })}

        {/* Moving Gardener (Avatar) */}
        <div
          className="absolute z-20 transition-all duration-1000 ease-out pointer-events-none"
          style={{
            left: `${positions[currentIndex].x}%`,
            top: `${positions[currentIndex].y}%`,
            transform: 'translate(-50%, -50%) marginTop: -20px'
          }}
        >
          <div className="relative">
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 af-bounce">
              <div className="h-10 w-10 bg-white rounded-full border-2 border-green-600 shadow-lg flex items-center justify-center text-xl">
                👨‍🌾
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Confetti - Celebration particle animation
 * 
 * Creates falling petal/leaf particles when a badge is unlocked.
 * Uses random colors, sizes, shapes, and animation delays for natural effect.
 * 
 * @param active - Whether the animation should be visible
 */
function Confetti({ active }: { active: boolean }) {
  if (!active) return null;

  const particles = Array.from({ length: 40 });

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((_, i) => (
        <div
          key={i}
          className="af-confetti"
          style={{
            left: `${Math.random() * 100}%`,
            backgroundColor: ['#a3e635', '#fcd34d', '#f87171', '#60a5fa'][Math.floor(Math.random() * 4)],
            width: `${Math.random() * 10 + 5}px`,
            height: `${Math.random() * 10 + 5}px`,
            borderRadius: Math.random() > 0.5 ? '50% 0 50% 0' : '50%', // Leaf/Petal shapes
            animationDuration: `${Math.random() * 3 + 2}s`,
            animationDelay: `${Math.random() * 0.5}s`
          }}
        />
      ))}
    </div>
  );
}

/**
 * BadgeUnlock - Achievement unlock modal
 * 
 * Displays when user completes an onboarding step.
 * Shows badge icon, name, description with garden-themed styling.
 * 
 * @param badge - Badge data (null when hidden)
 * @param onClose - Callback to dismiss and proceed to next step
 */
function BadgeUnlock({ badge, onClose }: { badge: { name: string, icon: string, desc: string } | null, onClose: () => void }) {
  if (!badge) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center af-fade-in" onClick={onClose}>
      <div className="bg-white/95 backdrop-blur-xl rounded-[3rem] p-10 max-w-sm w-full mx-4 text-center af-bounce-in relative overflow-hidden af-sketch-border af-mesh-gradient border-white/60 shadow-premium" onClick={e => e.stopPropagation()}>
        <div className="absolute inset-0 bg-sketch-garden opacity-20 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="h-28 w-28 mx-auto bg-green-100 rounded-full flex items-center justify-center text-6xl shadow-2xl mb-8 af-badge-unlock ring-8 ring-green-50/50 border-2 border-green-200 border-dashed animate-float">
            {badge.icon}
          </div>
          <h2 className="text-2xl font-black text-green-700 mb-2 tracking-tight">HARVEST UNLOCKED!</h2>
          <h3 className="text-xl font-bold text-stone-800 mb-3">{badge.name}</h3>
          <p className="text-stone-600 text-[15px] mb-8 font-medium italic opacity-80">"{badge.desc}"</p>
          <button
            onClick={onClose}
            className="w-full py-4 rounded-2xl bg-green-600 text-white font-black shadow-xl shadow-green-200 hover:bg-green-700 active:scale-95 af-hover-lift transition-all text-sm uppercase tracking-widest flex items-center justify-center gap-3"
          >
            <Leaf size={20} /> Collect Harvest
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * TopNav - Main navigation header component
 * 
 * Sticky header with branding, navigation, and action buttons.
 * 
 * Features:
 * - Brand logo and navigation links (Recipe, Shop, Festivals, Blog, Our Story)
 * - Action buttons:
 *   • Search: Recipe/ingredient search with popular suggestions
 *   • Voice Search: AI-powered voice input
 *   • Food Scanner: Camera-based food recognition
 *   • Shopping Bag: Quick access to saved items
 *   • Profile: User authentication (redirects to /auth or /profile)
 *   • Cart: Shopping cart with item count badge
 * 
 * Modals:
 * - Each action button triggers a modal overlay
 * - Navigation links open full-screen content modals
 * - All modals can be dismissed by clicking backdrop or close button
 * 
 * Authentication:
 * - State persisted in localStorage (isLoggedIn, userName, userEmail)
 * - Profile icon routes to /auth for login/signup or /profile if authenticated
 */
function TopNav() {
  const [, setLocation] = useLocation();

  // ============================================
  // STATE MANAGEMENT
  // ============================================

  // Feature Toggles - Modal visibility for action buttons
  const [showSearch, setShowSearch] = useState(false);          // Search modal
  const [showVoiceSearch, setShowVoiceSearch] = useState(false); // Voice search modal
  const [showScanner, setShowScanner] = useState(false);        // Food scanner modal

  // Navigation Modals - Content/info modals from navbar links
  const [showRecipes, setShowRecipes] = useState(false);    // Recipe catalog
  const [showShop, setShowShop] = useState(false);          // Ingredient shop
  const [showFestivals, setShowFestivals] = useState(false); // Occasions & events
  const [showBlog, setShowBlog] = useState(false);          // Blog articles
  const [showStory, setShowStory] = useState(false);        // About us / story

  // Authentication State - Synced with localStorage for persistence
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [userName, setUserName] = useState(() => localStorage.getItem('userName') || "");
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('userEmail') || "");

  // UI State
  const [searchQuery, setSearchQuery] = useState("");  // Search input value
  const [cartCount] = useState(0);                     // Shopping cart item count

  return (
    <>
      <header className="w-full af-mesh-gradient af-glass-accent border-b border-white/40 sticky top-0 z-50">
        <div className="mx-auto w-full max-w-350 px-4">
          <div className="h-16 flex items-center justify-between">
            {/* Brand & Nav */}
            <div className="flex items-center gap-8 min-w-0">
              <a href="#" className="flex items-center gap-3 group min-w-0" data-testid="brand-anyfeast">
                <img
                  src="https://media.licdn.com/dms/image/v2/D4E0BAQHaJsgmbk3tOQ/company-logo_200_200/B4EZbgJuH5HAAI-/0/1747517370002/anyfeast_logo?e=2147483647&v=beta&t=H49UQf9ZANtQxPpN3gVF18V0FmfdGyqWbuectEGVMug"
                  alt="AnyFeast Logo"
                  className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl object-contain bg-white border border-black/10 shadow"
                  data-testid="img-logo"
                  style={{ background: 'white' }}
                />
                <span className="text-2xl font-extrabold tracking-tight text-neutral-900 group-hover:text-red-700 transition-colors whitespace-nowrap" style={{ fontFamily: 'Inter, sans-serif' }} data-testid="text-appname">
                  AnyFeast
                </span>
              </a>
              <nav className="hidden md:flex items-center gap-6 text-[16px] text-black font-semibold ml-6">
                <a className="hover:text-red-600 transition-colors cursor-pointer" onClick={() => setShowRecipes(true)} data-testid="link-recipe">Recipe</a>
                <a className="hover:text-red-600 transition-colors cursor-pointer" onClick={() => setShowShop(true)} data-testid="link-shop">Shop</a>
                <a className="hover:text-red-600 transition-colors cursor-pointer" onClick={() => setShowFestivals(true)} data-testid="link-festivals">Festivals & Occasions</a>
                <a className="hover:text-red-600 transition-colors cursor-pointer" onClick={() => setShowBlog(true)} data-testid="link-blog">Blog</a>
                <a className="hover:text-red-600 transition-colors cursor-pointer" onClick={() => setShowStory(true)} data-testid="link-ourstory">Our Story</a>
              </nav>
            </div>
            {/* Actions */}
            <div className="flex items-center gap-2 sm:gap-3 text-black/70">
              <button onClick={() => setShowSearch(true)} className="h-10 w-10 rounded-full hover:bg-black/10 transition flex items-center justify-center" data-testid="button-search" aria-label="Search">
                <Search className="h-5.5 w-5.5" strokeWidth={2} />
              </button>
              <button onClick={() => setShowVoiceSearch(true)} className="h-10 w-10 rounded-full hover:bg-black/10 transition flex items-center justify-center relative" data-testid="button-mic" aria-label="Voice Search">
                <Mic className="h-5.5 w-5.5" strokeWidth={2} />
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">●</span>
              </button>
              <button onClick={() => setShowScanner(true)} className="h-10 w-10 rounded-full hover:bg-black/10 transition flex items-center justify-center relative" data-testid="button-camera" aria-label="Camera">
                <Camera className="h-5.5 w-5.5" strokeWidth={2} />
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-orange-400 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">●</span>
              </button>
              <button className="h-10 w-10 rounded-full hover:bg-black/10 transition flex items-center justify-center relative" data-testid="button-bag" aria-label="Shopping Bag">
                <ShoppingBag className="h-5.5 w-5.5" strokeWidth={2} />
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-green-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">●</span>
              </button>
              <div className="relative">
                <button onClick={() => isLoggedIn ? setLocation('/profile') : setLocation('/auth')} className="h-10 w-10 rounded-full hover:bg-black/10 transition flex items-center justify-center group" aria-label="User">
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-black/70 group-hover:text-red-600 transition">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c0-4 8-4 8-4s8 0 8 4" />
                  </svg>
                </button>
              </div>
              <button className="relative h-11 w-11 rounded-full bg-red-600 text-white hover:bg-red-700 transition flex items-center justify-center shadow ml-1" data-testid="button-cart" aria-label="Cart">
                <ShoppingCart className="h-5.5 w-5.5" strokeWidth={2.2} />
                <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-white text-red-600 text-[11px] font-bold flex items-center justify-center shadow" data-testid="badge-cartcount">{cartCount}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ========================================
          ACTION MODALS - Triggered by action buttons
          ======================================== */}

      {/* Search Modal - Recipe/ingredient search */}
      {showSearch && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-20" onClick={() => setShowSearch(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Search className="text-gray-400" size={24} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search recipes, ingredients, cuisines..."
                  className="flex-1 text-lg outline-none"
                  autoFocus
                />
                <button onClick={() => setShowSearch(false)} className="text-gray-400 hover:text-gray-600">
                  ✕
                </button>
              </div>
              <div className="space-y-3">
                <p className="text-sm text-gray-500">Popular Searches</p>
                <div className="flex flex-wrap gap-2">
                  {["Paneer Tikka", "Biryani", "Pasta", "Healthy Meals", "Quick Recipes"].map((tag) => (
                    <button key={tag} className="px-4 py-2 bg-gray-100 rounded-full text-sm hover:bg-gray-200 transition">
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Voice Search Modal - AI-powered voice input */}
      {showVoiceSearch && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setShowVoiceSearch(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6">
              <div className="w-20 h-20 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-4 animate-pulse">
                <Mic className="text-red-600" size={40} />
              </div>
              <h3 className="text-xl font-bold mb-2">AI Voice Search</h3>
              <p className="text-gray-600">Say what you're looking for...</p>
            </div>
            <div className="mb-6">
              <p className="text-sm text-gray-500 italic">"Show me healthy breakfast recipes"</p>
            </div>
            <button onClick={() => setShowVoiceSearch(false)} className="w-full py-3 bg-gray-100 rounded-xl font-semibold hover:bg-gray-200 transition">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Food Scanner Modal - Camera-based food recognition */}
      {showScanner && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setShowScanner(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6">
              <div className="w-20 h-20 mx-auto bg-orange-100 rounded-full flex items-center justify-center mb-4">
                <Camera className="text-orange-600" size={40} />
              </div>
              <h3 className="text-xl font-bold mb-2">AI Food Scanner</h3>
              <p className="text-gray-600">Get recipes + nutrition in one scan</p>
            </div>
            <div className="mb-6 p-6 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">📸 Point your camera at any food item</p>
              <p className="text-sm text-gray-500 mt-2">Get instant nutrition info & recipes</p>
            </div>
            <button onClick={() => setShowScanner(false)} className="w-full py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition">
              Open Camera
            </button>
            <button onClick={() => setShowScanner(false)} className="w-full py-3 mt-2 bg-gray-100 rounded-xl font-semibold hover:bg-gray-200 transition">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ========================================
          NAVIGATION MODALS - Content from navbar links
          ======================================== */}

      {/* Recipes Modal - Browse recipes by cuisine */}
      {showRecipes && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setShowRecipes(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Explore Recipes</h2>
              <button onClick={() => setShowRecipes(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ×
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {["Indian", "Chinese", "Italian", "Japanese", "Mexican", "Thai", "Korean", "Mediterranean"].map((cuisine) => (
                  <button key={cuisine} className="p-4 border-2 border-gray-200 rounded-xl hover:border-red-500 hover:bg-red-50 transition">
                    <div className="text-2xl mb-2">🍽️</div>
                    <div className="font-semibold">{cuisine}</div>
                  </button>
                ))}
              </div>
              <div className="space-y-4">
                <h3 className="font-bold text-lg">Popular Recipes</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {["Paneer Tikka Recipe Kit", "Biryani Masala Kit", "Pasta Carbonara Kit", "Pad Thai Kit"].map((recipe) => (
                    <div key={recipe} className="border rounded-xl p-4 hover:shadow-lg transition cursor-pointer">
                      <div className="w-full h-32 bg-gray-200 rounded-lg mb-3"></div>
                      <h4 className="font-semibold">{recipe}</h4>
                      <p className="text-sm text-gray-600 mt-1">Serves 2-3 • 30 min</p>
                      <p className="text-red-600 font-bold mt-2">₹150</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shop Modal - Browse and purchase ingredients */}
      {showShop && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setShowShop(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Shop Ingredients</h2>
              <button onClick={() => setShowShop(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ×
              </button>
            </div>
            <div className="p-6">
              <div className="mb-6">
                <h3 className="font-bold text-lg mb-4">Shop by Cuisine</h3>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {["Indian", "Italian", "Korean", "Mexican", "Thai", "Japanese", "British"].map((cuisine) => (
                    <div key={cuisine} className="flex-shrink-0 text-center cursor-pointer hover:opacity-80 transition">
                      <div className="w-20 h-20 bg-gray-200 rounded-full mb-2"></div>
                      <p className="text-sm font-medium">{cuisine}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="font-bold text-lg">Featured Products</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {["Garam Masala", "Olive Oil", "Soy Sauce", "Pasta", "Rice", "Quinoa", "Herbs Mix", "Spice Kit"].map((product) => (
                    <div key={product} className="border rounded-xl p-3 hover:shadow-lg transition cursor-pointer">
                      <div className="w-full h-24 bg-gray-200 rounded-lg mb-2"></div>
                      <h4 className="font-semibold text-sm">{product}</h4>
                      <p className="text-red-600 font-bold mt-1">₹{Math.floor(Math.random() * 200 + 50)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Festivals Modal - Special occasion recipes and meal kits */}
      {showFestivals && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setShowFestivals(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Festivals & Occasions</h2>
              <button onClick={() => setShowFestivals(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ×
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { name: "Diwali Special", emoji: "🪔", desc: "Traditional sweets and savory dishes" },
                  { name: "Christmas Feast", emoji: "🎄", desc: "Holiday cooking made easy" },
                  { name: "Birthday Parties", emoji: "🎂", desc: "Party food and desserts" },
                  { name: "Wedding Catering", emoji: "💒", desc: "Grand feast preparations" },
                  { name: "New Year Celebration", emoji: "🎆", desc: "Start the year deliciously" },
                  { name: "Valentine's Day", emoji: "❤️", desc: "Romantic dinner ideas" }
                ].map((occasion) => (
                  <div key={occasion.name} className="border-2 border-gray-200 rounded-xl p-6 hover:border-red-500 hover:bg-red-50 transition cursor-pointer">
                    <div className="text-4xl mb-3">{occasion.emoji}</div>
                    <h3 className="font-bold text-lg mb-2">{occasion.name}</h3>
                    <p className="text-gray-600 text-sm">{occasion.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Blog Modal - Articles, tips, and cooking guides */}
      {showBlog && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setShowBlog(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">AnyFeast Blog</h2>
              <button onClick={() => setShowBlog(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ×
              </button>
            </div>
            <div className="p-6 space-y-6">
              {[
                { title: "10 Easy Weeknight Dinner Ideas", date: "Jan 28, 2026", category: "Recipes" },
                { title: "Health Benefits of Indian Spices", date: "Jan 25, 2026", category: "Nutrition" },
                { title: "How to Meal Prep Like a Pro", date: "Jan 22, 2026", category: "Tips" },
                { title: "Exploring Asian Street Food", date: "Jan 20, 2026", category: "Culture" },
                { title: "Sustainable Cooking Practices", date: "Jan 18, 2026", category: "Environment" }
              ].map((post) => (
                <div key={post.title} className="border rounded-xl p-5 hover:shadow-lg transition cursor-pointer">
                  <div className="flex items-start gap-4">
                    <div className="w-32 h-24 bg-gray-200 rounded-lg flex-shrink-0"></div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-3 py-1 bg-red-100 text-red-600 rounded-full text-xs font-semibold">{post.category}</span>
                        <span className="text-xs text-gray-500">{post.date}</span>
                      </div>
                      <h3 className="font-bold text-lg mb-2">{post.title}</h3>
                      <p className="text-gray-600 text-sm">Discover amazing recipes and cooking tips from our experts...</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Our Story Modal - Company mission and values */}
      {showStory && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setShowStory(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Our Story</h2>
              <button onClick={() => setShowStory(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                ×
              </button>
            </div>
            <div className="p-8">
              <div className="text-center mb-8">
                <div className="w-24 h-24 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Utensils className="text-red-600" size={40} />
                </div>
                <h3 className="text-2xl font-bold mb-4">World Flavours Delivered,<br />Kitchen Convenience Guaranteed</h3>
              </div>
              <div className="space-y-4 text-gray-700">
                <p>
                  At AnyFeast, we believe cooking should be an adventure, not a chore. Our mission is to bring global cuisines to your kitchen with perfectly curated recipe kits and fresh ingredients.
                </p>
                <p>
                  Founded with a passion for authentic flavors and sustainable practices, we've partnered with local vendors and international suppliers to deliver restaurant-quality ingredients right to your doorstep.
                </p>
                <p className="font-semibold text-gray-900">
                  🌍 Explore 50+ cuisines from around the world<br />
                  🥘 1000+ recipes powered by AI personalization<br />
                  🚚 Fresh ingredients delivered daily<br />
                  ♻️ Eco-friendly, sustainable packaging
                </p>
                <p>
                  Join thousands of home chefs who are transforming their kitchens into global culinary destinations. With AnyFeast, every meal is an opportunity to create memories and explore new cultures.
                </p>
              </div>
              <div className="mt-8 p-6 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl text-center">
                <p className="text-sm font-semibold text-gray-800">Team up with our vendors and partners to bring global recipes to life, right at home.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * ChatPill - Animated chat bubble for onboarding guidance
 * 
 * Displays contextual help messages during onboarding flow.
 * Features slide-in animation and floating icon.
 * 
 * @param icon - React node (emoji or icon component)
 * @param text - Help text to display
 */
function ChatPill({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-3 af-slide-in-left">
      <div className="h-12 w-12 rounded-full bg-white shadow-md flex items-center justify-center text-[24px] af-float border-2 border-green-100 text-green-600">
        {icon}
      </div>
      <div className="rounded-2xl rounded-tl-none bg-white shadow-sm border border-green-100 px-6 py-4 text-[14px] text-gray-700 font-medium relative af-sketch-border">
        {text}
      </div>
    </div>
  );
}

/**
 * TipBar - Informational tip banner
 * 
 * Shows helpful tips and information during onboarding.
 * Garden-themed styling with decorative plant icon.
 * 
 * @param text - Tip text to display
 */
function TipBar({ text }: { text: string }) {
  return (
    <div className="mx-auto w-full max-w-195 rounded-2xl border border-green-200 bg-green-50/80 backdrop-blur px-5 py-3 af-fade-in relative overflow-hidden af-sketch-border shadow-sm">
      <div className="absolute -right-4 -top-4 text-green-200 opacity-50 transform rotate-12">
        <Sprout size={60} />
      </div>
      <div className="flex items-center gap-3 relative z-10">
        <div className="h-7 w-7 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-sm font-bold shadow-sm">🌿</div>
        <p className="text-[12px] text-gray-800 font-medium font-serif italic">{text}</p>
      </div>
    </div>
  );
}

/**
 * SurfaceCard - Paper-textured content container
 * 
 * Wraps onboarding step content with sketch-style border and paper texture.
 * Provides consistent styling across all onboarding steps.
 * 
 * @param children - Step content to display
 */
function SurfaceCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-225 rounded-[3rem] bg-[#fffefb] af-glass af-mesh-gradient border-white/60 shadow-2xl af-fade-in relative z-10 af-sketch-border overflow-hidden">
      {/* Paper Texture Overlay - Softened */}
      <div className="absolute inset-0 bg-sketch-garden opacity-10 pointer-events-none"></div>
      <div className="px-12 py-12 relative z-20">{children}</div>
    </div>
  );
}

/**
 * OnboardingReplica - Main onboarding and dashboard component
 * 
 * Features:
 * - 12-step onboarding flow collecting user preferences
 * - State persistence via localStorage
 * - Badge/achievement system with confetti animations
 * - Final dashboard showing personalized meal plan
 * 
 * Onboarding Steps:
 * 1. Country selection (for currency/localization)
 * 2. Gender identification
 * 3. Birthday (for metabolism calculation)
 * 4. Height & weight measurements
 * 5. Health goal (lose/maintain/gain weight)
 * 6. Target weight
 * 7. Progress pace (slow to maximum)
 * 8. Activity level & preferred exercises
 * 9. Diet type (vegetarian, vegan, keto, etc.)
 * 10. Food preferences (allergies, dislikes, cuisines)
 * 11. Cooking habits (time, equipment, frequency, budget)
 * 12. Dashboard (final results)
 */
export default function OnboardingReplica() {
  // ============================================
  // STATE INITIALIZATION (with localStorage persistence)
  // ============================================

  // Track current user to detect when user changes
  const [currentUser, setCurrentUser] = useState(() =>
    localStorage.getItem('anyfeast_currentUser') || ''
  );

  // Helper function to check if onboarding is complete
  const checkOnboardingComplete = () => {
    if (typeof window !== 'undefined') {
      const hasCountry = localStorage.getItem('onboarding_country');
      const hasGender = localStorage.getItem('onboarding_gender');
      const hasDay = localStorage.getItem('onboarding_day');
      const hasMonth = localStorage.getItem('onboarding_month');
      const hasYear = localStorage.getItem('onboarding_year');
      const hasHeight = localStorage.getItem('onboarding_height');
      const hasWeight = localStorage.getItem('onboarding_weight');
      const hasGoal = localStorage.getItem('onboarding_goal');
      const hasTargetWeight = localStorage.getItem('onboarding_targetWeight');
      const hasPace = localStorage.getItem('onboarding_pace');
      const hasActivity = localStorage.getItem('onboarding_activity');
      const hasDietType = localStorage.getItem('onboarding_dietType');
      const hasCuisines = localStorage.getItem('onboarding_cuisines');
      const hasCookingTime = localStorage.getItem('onboarding_cookingTime');
      const hasKitchenSetup = localStorage.getItem('onboarding_kitchenSetup');
      const hasHeavyMeal = localStorage.getItem('onboarding_heavyMeal');
      const hasCookingFrequency = localStorage.getItem('onboarding_cookingFrequency');

      // Check if all required fields are filled
      return hasCountry && hasGender && hasDay && hasMonth && hasYear &&
        hasHeight && hasWeight && hasGoal && hasTargetWeight && hasPace &&
        hasActivity && hasDietType && hasCuisines && hasCookingTime &&
        hasKitchenSetup && hasHeavyMeal && hasCookingFrequency;
    }
    return false;
  };

  // Current onboarding step - auto-load dashboard if onboarding is complete
  const [step, setStep] = useState<Step>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('onboarding_step');
      // If user has completed onboarding, load dashboard directly
      if (checkOnboardingComplete()) {
        return "dashboard";
      }
      return (saved as Step) || "country";
    }
    return "country";
  });

  const [country, setCountry] = useState<Country["id"] | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('onboarding_country');
      return (saved as Country["id"]) || null;
    }
    return null;
  });

  const [gender, setGender] = useState<string | null>(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('onboarding_gender');
    return null;
  });

  const [day, setDay] = useState(() => localStorage.getItem('onboarding_day') || "");
  const [month, setMonth] = useState(() => localStorage.getItem('onboarding_month') || "");
  const [year, setYear] = useState(() => localStorage.getItem('onboarding_year') || "");
  const [height, setHeight] = useState(() => localStorage.getItem('onboarding_height') || "");
  const [weight, setWeight] = useState(() => localStorage.getItem('onboarding_weight') || "");
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('onboarding_unitSystem');
      return (saved as 'metric' | 'imperial') || 'metric';
    }
    return 'metric';
  });

  const [goal, setGoal] = useState<string | null>(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('onboarding_goal');
    return null;
  });

  const [targetWeight, setTargetWeight] = useState(() => localStorage.getItem('onboarding_targetWeight') || "");

  const [pace, setPace] = useState<string | null>(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('onboarding_pace');
    return null;
  });

  const [activity, setActivity] = useState<string | null>(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('onboarding_activity');
    return null;
  });

  const [selectedActivities, setSelectedActivities] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('onboarding_selectedActivities');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [dietType, setDietType] = useState<string>(() => localStorage.getItem('onboarding_dietType') || "");

  const [allergies, setAllergies] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('onboarding_allergies');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [customAllergy, setCustomAllergy] = useState("");

  const [dislikes, setDislikes] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('onboarding_dislikes');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [customDislike, setCustomDislike] = useState("");

  const [cuisines, setCuisines] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('onboarding_cuisines');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [healthGoals, setHealthGoals] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('onboarding_healthGoals');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [cookingTime, setCookingTime] = useState<string>(() => localStorage.getItem('onboarding_cookingTime') || "");
  const [kitchenSetup, setKitchenSetup] = useState<string>(() => localStorage.getItem('onboarding_kitchenSetup') || "");
  const [heavyMeal, setHeavyMeal] = useState<string>(() => localStorage.getItem('onboarding_heavyMeal') || "");
  const [cookingFrequency, setCookingFrequency] = useState<string>(() => localStorage.getItem('onboarding_cookingFrequency') || "");

  const [cookingDays, setCookingDays] = useState<{ day: string, type: string }[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('onboarding_cookingDays');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [weeklyBudget, setWeeklyBudget] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('onboarding_weeklyBudget');
      return saved ? parseInt(saved) : 1500;
    }
    return 1500;
  });

  // ============================================
  // GAMIFICATION STATE
  // ============================================

  const [showConfetti, setShowConfetti] = useState(false);  // Confetti animation trigger
  const [unlockedBadge, setUnlockedBadge] = useState<{ name: string, icon: string, desc: string } | null>(null);  // Currently displayed badge

  // Streak tracking state - Initialize from user data immediately
  const [dayStreak, setDayStreak] = useState(() => {
    const currentUserEmail = localStorage.getItem('anyfeast_currentUser');
    if (currentUserEmail) {
      const rawUsers = localStorage.getItem('anyfeast_users');
      const storedUsers = (rawUsers && rawUsers !== "undefined") ? JSON.parse(rawUsers) : {};
      const userData = storedUsers[currentUserEmail];
      if (userData?.dayStreak) {
        return userData.dayStreak;
      }
    }
    return 1;
  });

  const [bestStreak, setBestStreak] = useState(() => {
    const currentUserEmail = localStorage.getItem('anyfeast_currentUser');
    if (currentUserEmail) {
      const rawUsers = localStorage.getItem('anyfeast_users');
      const storedUsers = (rawUsers && rawUsers !== "undefined") ? JSON.parse(rawUsers) : {};
      const userData = storedUsers[currentUserEmail];
      if (userData?.bestStreak) {
        return userData.bestStreak;
      }
    }
    return 1;
  });

  const [lastLoginDate, setLastLoginDate] = useState<string | null>(() => {
    const currentUserEmail = localStorage.getItem('anyfeast_currentUser');
    if (currentUserEmail) {
      const rawUsers = localStorage.getItem('anyfeast_users');
      const storedUsers = (rawUsers && rawUsers !== "undefined") ? JSON.parse(rawUsers) : {};
      const userData = storedUsers[currentUserEmail];
      if (userData?.lastLoginDate) {
        return userData.lastLoginDate;
      }
    }
    return null;
  });
  const [milestoneBadge, setMilestoneBadge] = useState<{ name: string, icon: string, desc: string } | null>(null);

  const countries: Country[] = [
    { id: "india", name: "India", currency: "INR", flag: "https://img.freepik.com/free-vector/illustration-india-flag_53876-27130.jpg?semt=ais_hybrid&w=740&q=80" },
    { id: "uk", name: "United Kingdom", currency: "GBP", flag: "https://img.freepik.com/free-vector/illustration-uk-flag_53876-18166.jpg?semt=ais_hybrid&w=740&q=80" },
  ];

  const steps: Step[] = ["country", "gender", "birthday", "measurements", "goal", "target-weight", "pace", "activity", "diet", "preferences", "cooking", "dashboard"];

  // Save user data to their account in users database
  const saveToUserAccount = () => {
    const currentUserEmail = localStorage.getItem('anyfeast_currentUser');
    if (!currentUserEmail) return;

    const rawUsers = localStorage.getItem('anyfeast_users');
    const storedUsers = (rawUsers && rawUsers !== "undefined") ? JSON.parse(rawUsers) : {};
    if (!storedUsers[currentUserEmail]) return;

    const onboardingData: Record<string, string> = {};
    const onboardingKeys = [
      'onboarding_step', 'onboarding_country', 'onboarding_gender',
      'onboarding_day', 'onboarding_month', 'onboarding_year',
      'onboarding_height', 'onboarding_weight', 'onboarding_unitSystem',
      'onboarding_goal', 'onboarding_targetWeight', 'onboarding_pace',
      'onboarding_activity', 'onboarding_selectedActivities', 'onboarding_dietType',
      'onboarding_allergies', 'onboarding_dislikes', 'onboarding_cuisines',
      'onboarding_healthGoals', 'onboarding_cookingTime', 'onboarding_kitchenSetup',
      'onboarding_heavyMeal', 'onboarding_cookingFrequency', 'onboarding_cookingDays',
      'onboarding_weeklyBudget'
    ];

    onboardingKeys.forEach(key => {
      const value = localStorage.getItem(key);
      if (value) {
        onboardingData[key] = value;
      }
    });

    storedUsers[currentUserEmail].onboardingData = onboardingData;
    storedUsers[currentUserEmail].lastLoginDate = lastLoginDate;
    storedUsers[currentUserEmail].dayStreak = dayStreak;
    storedUsers[currentUserEmail].bestStreak = bestStreak;

    console.log('💾 Saving to database:', {
      user: currentUserEmail,
      dayStreak,
      bestStreak,
      lastLoginDate
    });

    localStorage.setItem('anyfeast_users', JSON.stringify(storedUsers));
  };

  // Initialize streak tracking on component mount AND when user changes
  useEffect(() => {
    const currentUserEmail = localStorage.getItem('anyfeast_currentUser');
    if (!currentUserEmail) {
      console.log('⚠️ No current user email found');
      return;
    }

    // Update current user state to detect changes
    setCurrentUser(currentUserEmail);

    console.log('🔄 Loading data for user:', currentUserEmail);

    // Reload all state from localStorage to ensure fresh data
    const loadedCountry = localStorage.getItem('onboarding_country');
    const loadedGender = localStorage.getItem('onboarding_gender');
    const loadedDay = localStorage.getItem('onboarding_day');
    const loadedMonth = localStorage.getItem('onboarding_month');
    const loadedYear = localStorage.getItem('onboarding_year');
    const loadedHeight = localStorage.getItem('onboarding_height');
    const loadedWeight = localStorage.getItem('onboarding_weight');
    const loadedUnitSystem = localStorage.getItem('onboarding_unitSystem');
    const loadedGoal = localStorage.getItem('onboarding_goal');
    const loadedTargetWeight = localStorage.getItem('onboarding_targetWeight');
    const loadedPace = localStorage.getItem('onboarding_pace');
    const loadedActivity = localStorage.getItem('onboarding_activity');
    const loadedSelectedActivities = localStorage.getItem('onboarding_selectedActivities');
    const loadedDietType = localStorage.getItem('onboarding_dietType');
    const loadedAllergies = localStorage.getItem('onboarding_allergies');
    const loadedDislikes = localStorage.getItem('onboarding_dislikes');
    const loadedCuisines = localStorage.getItem('onboarding_cuisines');
    const loadedHealthGoals = localStorage.getItem('onboarding_healthGoals');
    const loadedCookingTime = localStorage.getItem('onboarding_cookingTime');
    const loadedKitchenSetup = localStorage.getItem('onboarding_kitchenSetup');
    const loadedHeavyMeal = localStorage.getItem('onboarding_heavyMeal');
    const loadedCookingFrequency = localStorage.getItem('onboarding_cookingFrequency');
    const loadedCookingDays = localStorage.getItem('onboarding_cookingDays');
    const loadedWeeklyBudget = localStorage.getItem('onboarding_weeklyBudget');

    console.log('📦 Loaded onboarding data:', {
      country: loadedCountry,
      gender: loadedGender,
      goal: loadedGoal,
      dietType: loadedDietType,
      cuisines: loadedCuisines ? JSON.parse(loadedCuisines).length : 0,
      healthGoals: loadedHealthGoals ? JSON.parse(loadedHealthGoals).length : 0
    });

    // Update all state with loaded values
    if (loadedCountry) setCountry(loadedCountry as Country["id"]);
    if (loadedGender) setGender(loadedGender);
    if (loadedDay) setDay(loadedDay);
    if (loadedMonth) setMonth(loadedMonth);
    if (loadedYear) setYear(loadedYear);
    if (loadedHeight) setHeight(loadedHeight);
    if (loadedWeight) setWeight(loadedWeight);
    if (loadedUnitSystem) setUnitSystem(loadedUnitSystem as 'metric' | 'imperial');
    if (loadedGoal) setGoal(loadedGoal);
    if (loadedTargetWeight) setTargetWeight(loadedTargetWeight);
    if (loadedPace) setPace(loadedPace);
    if (loadedActivity) setActivity(loadedActivity);
    if (loadedSelectedActivities) setSelectedActivities(JSON.parse(loadedSelectedActivities));
    if (loadedDietType) setDietType(loadedDietType);
    if (loadedAllergies) setAllergies(JSON.parse(loadedAllergies));
    if (loadedDislikes) setDislikes(JSON.parse(loadedDislikes));
    if (loadedCuisines) setCuisines(JSON.parse(loadedCuisines));
    if (loadedHealthGoals) setHealthGoals(JSON.parse(loadedHealthGoals));
    if (loadedCookingTime) setCookingTime(loadedCookingTime);
    if (loadedKitchenSetup) setKitchenSetup(loadedKitchenSetup);
    if (loadedHeavyMeal) setHeavyMeal(loadedHeavyMeal);
    if (loadedCookingFrequency) setCookingFrequency(loadedCookingFrequency);
    if (loadedCookingDays) setCookingDays(JSON.parse(loadedCookingDays));
    if (loadedWeeklyBudget) setWeeklyBudget(parseInt(loadedWeeklyBudget));

    console.log('✅ All state updated from localStorage');

    // Handle streak tracking
    const storedUsers = JSON.parse(localStorage.getItem('anyfeast_users') || '{}');
    const userData = storedUsers[currentUserEmail];

    if (!userData) {
      console.log('⚠️ No user data found for:', currentUserEmail);
      return;
    }

    const today = new Date().toDateString();
    const lastLogin = userData.lastLoginDate;
    const previousStreak = userData.dayStreak || 1;
    const previousBest = userData.bestStreak || 1;

    console.log('📊 Loaded Streak Data:', {
      user: currentUserEmail,
      today,
      lastLogin,
      currentStreak: previousStreak,
      bestStreak: previousBest
    });

    if (!lastLogin) {
      // First login ever
      console.log('✨ First login - setting streak to 1');
      setDayStreak(1);
      setBestStreak(1);
      setLastLoginDate(today);
      // Save the updated data
      setTimeout(() => saveToUserAccount(), 100);
    } else if (lastLogin === today) {
      // Same day login - keep existing streak (already loaded from state initialization)
      console.log('✅ Same day login - keeping streak:', previousStreak, 'best:', previousBest);
      // Update state with existing values
      setDayStreak(previousStreak);
      setBestStreak(previousBest);
      setLastLoginDate(lastLogin);
    } else {
      // Check if consecutive day
      const lastDate = new Date(lastLogin);
      const todayDate = new Date(today);
      const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      console.log('📅 Days since last login:', diffDays);

      if (diffDays === 1) {
        // Consecutive day - increment streak
        const newStreak = previousStreak + 1;
        const newBest = Math.max(newStreak, previousBest);
        console.log('🔥 Consecutive day! Updating streak:', previousStreak, '→', newStreak, 'best:', newBest);
        setDayStreak(newStreak);
        setBestStreak(newBest);

        // Check for milestones
        const milestones = [3, 7, 14, 30, 50, 100];
        if (milestones.includes(newStreak)) {
          setMilestoneBadge({
            name: `${newStreak} Day Streak!`,
            icon: "🔥",
            desc: "You're on fire! Keep the momentum going!"
          });
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 5000);
        }
        setLastLoginDate(today);
        // Save the updated data
        setTimeout(() => saveToUserAccount(), 100);
      } else {
        // Streak broken - reset to 1
        console.log('💔 Streak broken! Resetting to 1. Best remains:', previousBest);
        setDayStreak(1);
        setBestStreak(previousBest);
        setLastLoginDate(today);
        // Save the updated data
        setTimeout(() => saveToUserAccount(), 100);
      }
    }
  }, [currentUser]); // Re-run when currentUser changes

  // Watch for user changes in localStorage (e.g., when logging in)
  useEffect(() => {
    const checkForUserChange = () => {
      const newUser = localStorage.getItem('anyfeast_currentUser');
      if (newUser && newUser !== currentUser) {
        console.log('👤 User changed from', currentUser, 'to', newUser);
        setCurrentUser(newUser);
      }
    };

    // Check every 100ms for user changes
    const interval = setInterval(checkForUserChange, 100);

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, [currentUser]);

  // Save state to localStorage whenever it changes
  useEffect(() => { localStorage.setItem('onboarding_step', step); saveToUserAccount(); }, [step]);
  useEffect(() => { if (country) localStorage.setItem('onboarding_country', country); saveToUserAccount(); }, [country]);
  useEffect(() => { if (gender) localStorage.setItem('onboarding_gender', gender); saveToUserAccount(); }, [gender]);
  useEffect(() => { localStorage.setItem('onboarding_day', day); saveToUserAccount(); }, [day]);
  useEffect(() => { localStorage.setItem('onboarding_month', month); saveToUserAccount(); }, [month]);
  useEffect(() => { localStorage.setItem('onboarding_year', year); saveToUserAccount(); }, [year]);
  useEffect(() => { localStorage.setItem('onboarding_height', height); saveToUserAccount(); }, [height]);
  useEffect(() => { localStorage.setItem('onboarding_weight', weight); saveToUserAccount(); }, [weight]);
  useEffect(() => { localStorage.setItem('onboarding_unitSystem', unitSystem); saveToUserAccount(); }, [unitSystem]);
  useEffect(() => { if (goal) localStorage.setItem('onboarding_goal', goal); saveToUserAccount(); }, [goal]);
  useEffect(() => { localStorage.setItem('onboarding_targetWeight', targetWeight); saveToUserAccount(); }, [targetWeight]);
  useEffect(() => { if (pace) localStorage.setItem('onboarding_pace', pace); saveToUserAccount(); }, [pace]);
  useEffect(() => { if (activity) localStorage.setItem('onboarding_activity', activity); saveToUserAccount(); }, [activity]);
  useEffect(() => { localStorage.setItem('onboarding_selectedActivities', JSON.stringify(selectedActivities)); saveToUserAccount(); }, [selectedActivities]);
  useEffect(() => { localStorage.setItem('onboarding_dietType', dietType); saveToUserAccount(); }, [dietType]);
  useEffect(() => { localStorage.setItem('onboarding_allergies', JSON.stringify(allergies)); saveToUserAccount(); }, [allergies]);
  useEffect(() => { localStorage.setItem('onboarding_dislikes', JSON.stringify(dislikes)); saveToUserAccount(); }, [dislikes]);
  useEffect(() => { localStorage.setItem('onboarding_cuisines', JSON.stringify(cuisines)); saveToUserAccount(); }, [cuisines]);
  useEffect(() => { localStorage.setItem('onboarding_healthGoals', JSON.stringify(healthGoals)); saveToUserAccount(); }, [healthGoals]);
  useEffect(() => { localStorage.setItem('onboarding_cookingTime', cookingTime); saveToUserAccount(); }, [cookingTime]);
  useEffect(() => { localStorage.setItem('onboarding_kitchenSetup', kitchenSetup); saveToUserAccount(); }, [kitchenSetup]);
  useEffect(() => { localStorage.setItem('onboarding_heavyMeal', heavyMeal); saveToUserAccount(); }, [heavyMeal]);
  useEffect(() => { localStorage.setItem('onboarding_cookingFrequency', cookingFrequency); saveToUserAccount(); }, [cookingFrequency]);
  useEffect(() => { localStorage.setItem('onboarding_cookingDays', JSON.stringify(cookingDays)); saveToUserAccount(); }, [cookingDays]);
  useEffect(() => { localStorage.setItem('onboarding_weeklyBudget', weeklyBudget.toString()); saveToUserAccount(); }, [weeklyBudget]);

  // Save streak data whenever it changes (but skip initial mount)
  useEffect(() => {
    if (dayStreak > 0 || bestStreak > 0) {
      saveToUserAccount();
    }
  }, [dayStreak, bestStreak, lastLoginDate]);

  // ============================================
  // BADGE DEFINITIONS - Kitchen garden themed achievements
  // ============================================

  // Each step completion unlocks a badge with garden/farming metaphor
  const badges = {
    country: { name: "Rooted", icon: "🌱", desc: "You've planted your first seed!" },
    gender: { name: "The Gardener", icon: "👨‍🌾", desc: "Gardener profile established." },
    birthday: { name: "Seasoned", icon: "🌞", desc: "Growth cycles synchronized." },
    measurements: { name: "Plot Sized", icon: "📏", desc: "Garden dimensions calibrated." },
    goal: { name: "The Harvest", icon: "🥕", desc: "Crop yield targets set!" },
    "target-weight": { name: "Pruned", icon: "✂️", desc: "Trimming targets defined." },
    pace: { name: "Growth Rate", icon: "📈", desc: "Fertilizer schedule set." },
    activity: { name: "Daily Tending", icon: "💧", desc: "Watering routine planned." },
    diet: { name: "Soil Type", icon: "🥗", desc: "Nutrient preferences saved." },
    preferences: { name: "Taste Master", icon: "😋", desc: "Flavor preferences set!" },
    cooking: { name: "Head Chef", icon: "👨‍🍳", desc: "Kitchen skills verified!" },
  };

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  /**
   * Triggers badge unlock celebration
   * Shows confetti for 3 seconds and displays badge modal
   */
  const unlockBadge = (currentStep: Step) => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
    // @ts-ignore
    const badge = badges[currentStep];
    if (badge) {
      setUnlockedBadge(badge);
    }
  };

  /**
   * Navigates to the next onboarding step
   * Scrolls to top for better UX
   */
  const nextStep = (current: Step) => {
    const idx = steps.indexOf(current);
    if (idx < steps.length - 1) {
      setStep(steps[idx + 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /**
   * proceedToNextStep - Dismiss badge modal and advance
   * 
   * Called when user clicks "Continue" on the badge unlock modal.
   * Hides confetti, clears badge state, and moves to next step.
   * 
   * Flow: Badge shown → User clicks Continue → This function → Next step loads
   */
  const proceedToNextStep = () => {
    setUnlockedBadge(null);
    const idx = steps.indexOf(step);
    if (idx < steps.length - 1) {
      setStep(steps[idx + 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = (current: Step) => {
    const idx = steps.indexOf(current);
    if (idx > 0) {
      setStep(steps[idx - 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /**
   * Toggles activity in selected activities list
   * Users can select multiple exercise types
   */
  // ============================================
  // HELPER FUNCTIONS - Multi-select toggles
  // ============================================

  // Toggle activity selection (multiple allowed)
  const toggleActivity = (act: string) => {
    setSelectedActivities(prev =>
      prev.includes(act) ? prev.filter(a => a !== act) : [...prev, act]
    );
  };

  /**
   * Toggles allergy in allergies list
   * Users can mark multiple food allergies
   */
  const toggleAllergy = (allergy: string) => {
    setAllergies(prev =>
      prev.includes(allergy) ? prev.filter(a => a !== allergy) : [...prev, allergy]
    );
  };

  /**
   * addCustomAllergy - Add custom allergy to list
   * Validates input and prevents duplicates
   */
  const addCustomAllergy = () => {
    if (customAllergy.trim() && !allergies.includes(customAllergy.trim())) {
      setAllergies([...allergies, customAllergy.trim()]);
      setCustomAllergy("");
    }
  };

  /**
   * toggleDislike - Toggle disliked food selection
   * Users can mark multiple foods they don't like
   */
  const toggleDislike = (item: string) => {
    setDislikes(prev =>
      prev.includes(item) ? prev.filter(d => d !== item) : [...prev, item]
    );
  };

  /**
   * addCustomDislike - Add custom disliked food
   * Allows users to add foods not in predefined list
   */
  const addCustomDislike = () => {
    if (customDislike.trim() && !dislikes.includes(customDislike.trim())) {
      setDislikes([...dislikes, customDislike.trim()]);
      setCustomDislike("");
    }
  };

  /**
   * removeAllergy - Remove allergy from selected list
   * Called when user clicks X on allergy chip
   */
  const removeAllergy = (allergy: string) => {
    setAllergies(prev => prev.filter(a => a !== allergy));
  };

  /**
   * removeDislike - Remove disliked item from list
   * Called when user clicks X on dislike chip
   */
  const removeDislike = (item: string) => {
    setDislikes(prev => prev.filter(d => d !== item));
  };

  /**
   * toggleCuisine - Toggle cuisine preference
   * Users can select multiple favorite cuisines
   */
  const toggleCuisine = (cuisine: string) => {
    setCuisines(prev =>
      prev.includes(cuisine) ? prev.filter(c => c !== cuisine) : [...prev, cuisine]
    );
  };

  /**
   * toggleHealthGoal - Toggle health goal selection
   * Users can select multiple health objectives
   */
  const toggleHealthGoal = (goal: string) => {
    setHealthGoals(prev =>
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  /**
   * toggleCookingDay - Toggle day in cooking schedule
   * Manages weekly cooking days with meal type
   */
  const toggleCookingDay = (day: string) => {
    const existing = cookingDays.find(d => d.day === day);
    if (existing) {
      // Toggle type
      setCookingDays(prev =>
        prev.map(d => d.day === day ? { ...d, type: d.type === 'veg' ? 'non-veg' : 'veg' } : d)
      );
    } else {
      // Add new day
      setCookingDays(prev => [...prev, { day, type: 'non-veg' }]);
    }
  };

  /**
   * removeCookingDay - Remove day from cooking schedule
   * Removes a previously selected cooking day
   */
  const removeCookingDay = (day: string) => {
    setCookingDays(prev => prev.filter(d => d.day !== day));
  };

  // ============================================
  // COMPUTED VALUES
  // ============================================

  /**
   * BMI Calculation - Body Mass Index
   * Calculates BMI from height (cm) and weight (kg)
   * Formula: weight / (height_in_meters)²
   */
  const bmi = useMemo(() => {
    if (unitSystem === 'metric') {
      const h = parseFloat(height) / 100;
      const w = parseFloat(weight);
      if (h > 0 && w > 0) {
        return (w / (h * h)).toFixed(1);
      }
    } else {
      // Imperial: BMI = (weight_lbs / height_inches²) × 703
      const heightInches = Math.floor(parseFloat(height)) * 12 + (parseFloat(height) % 1) * 10;
      const w = parseFloat(weight);
      if (heightInches > 0 && w > 0) {
        return ((w / (heightInches * heightInches)) * 703).toFixed(1);
      }
    }
    return "0";
  }, [height, weight, unitSystem]);

  // Get BMI status category
  const bmiStatus = useMemo(() => {
    const bmiValue = parseFloat(bmi);
    if (bmiValue === 0) return "N/A";
    if (bmiValue < 18.5) return "Underweight";
    if (bmiValue < 25) return "Normal";
    if (bmiValue < 30) return "Overweight";
    return "Obese";
  }, [bmi]);

  // Calculate age from birthday
  const age = useMemo(() => {
    if (!day || !month || !year) return 25; // Default age
    const today = new Date();
    const birthDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }, [day, month, year]);

  // Calculate BMR (Basal Metabolic Rate) using Mifflin-St Jeor Equation
  const bmr = useMemo(() => {
    let w = parseFloat(weight);
    let h = parseFloat(height);

    // Convert to metric if imperial
    if (unitSystem === 'imperial') {
      w = w * 0.453592; // lbs to kg
      const heightInches = Math.floor(h) * 12 + (h % 1) * 10;
      h = heightInches * 2.54; // inches to cm
    }

    if (w > 0 && h > 0) {
      // BMR = 10 × weight(kg) + 6.25 × height(cm) - 5 × age + s
      // s = +5 for males, -161 for females
      const s = gender === 'male' ? 5 : gender === 'female' ? -161 : -80;
      return 10 * w + 6.25 * h - 5 * age + s;
    }
    return 1500; // Default
  }, [weight, height, age, gender, unitSystem]);

  // Calculate TDEE (Total Daily Energy Expenditure) = BMR × Activity Multiplier
  const tdee = useMemo(() => {
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      intense: 1.725
    };
    const multiplier = activity ? activityMultipliers[activity as keyof typeof activityMultipliers] : 1.2;
    return bmr * multiplier;
  }, [bmr, activity]);

  // Calculate daily calorie target based on goal and pace
  const dailyCalories = useMemo(() => {
    if (!goal || !pace) return tdee;

    // Calorie adjustments per pace (weekly rate)
    // 1 kg fat = ~7700 calories, 1 lb fat = ~3500 calories
    const paceCalories = {
      slow: unitSystem === 'metric' ? 275 : 250,    // 0.25kg or 0.5lb per week
      moderate: unitSystem === 'metric' ? 550 : 500, // 0.5kg or 1lb per week
      aggressive: unitSystem === 'metric' ? 825 : 750, // 0.75kg or 1.5lb per week
      maximum: unitSystem === 'metric' ? 1100 : 1000  // 1kg or 2lb per week
    };

    const adjustment = paceCalories[pace as keyof typeof paceCalories] || 0;

    if (goal === 'lose') {
      return tdee - adjustment;
    } else if (goal === 'gain') {
      return tdee + adjustment;
    }
    return tdee; // maintain
  }, [tdee, goal, pace, unitSystem]);

  // Calculate daily protein target (g)
  // 1.6-2.2g per kg body weight for muscle gain/maintenance
  // 1.2-1.6g per kg for weight loss
  const dailyProtein = useMemo(() => {
    let w = parseFloat(weight);
    if (unitSystem === 'imperial') {
      w = w * 0.453592; // lbs to kg
    }

    let proteinPerKg = 1.6; // Default
    if (goal === 'gain') proteinPerKg = 2.0;
    else if (goal === 'lose') proteinPerKg = 1.8; // Higher protein for weight loss to preserve muscle
    else proteinPerKg = 1.6;

    return Math.round(w * proteinPerKg);
  }, [weight, goal, unitSystem]);

  // Format goal text
  const goalText = useMemo(() => {
    if (!goal) return "Not Set";
    if (goal === 'lose') return "Lose Weight";
    if (goal === 'gain') return "Gain Weight";
    return "Maintain Weight";
  }, [goal]);

  // Format weight range text
  const weightRangeText = useMemo(() => {
    const currentW = parseFloat(weight);
    const targetW = parseFloat(targetWeight);
    const unit = unitSystem === 'metric' ? 'kg' : 'lbs';

    if (currentW > 0 && targetW > 0) {
      return `${currentW}${unit} → ${targetW}${unit}`;
    }
    return "Not Set";
  }, [weight, targetWeight, unitSystem]);

  // Get currency symbol
  const currencySymbol = useMemo(() => {
    const selectedCountry = countries.find(c => c.id === country);
    if (selectedCountry?.currency === 'GBP') return '£';
    if (selectedCountry?.currency === 'INR') return '₹';
    return '$';
  }, [country]);

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen w-full bg-transparent selection:bg-green-100 selection:text-green-900 overflow-x-hidden font-sans text-stone-800 relative">
      {/* Dynamic Background Animation - Subtle & Immersive */}
      <div className="fixed inset-0 pointer-events-none select-none z-[-1] overflow-hidden">
        <img
          src="https://media.giphy.com/media/E6mb9j2z4TRLhaLR97/giphy.gif"
          alt="Background Animation"
          className="w-full h-full object-cover opacity-80 transition-opacity duration-1000"
        />
        {/* Creative Overlay for focus and readability */}
        <div className="absolute inset-0 bg-white/40 backdrop-blur-[3px]" />
      </div>
      {/* Navigation Header - sticky at top */}
      <TopNav />

      {/* Progress Maze - hidden on dashboard */}
      {step !== "dashboard" && <MazeMap currentStep={step} steps={steps} />}

      {/* Celebration Effects */}
      <Confetti active={showConfetti} />
      <BadgeUnlock badge={unlockedBadge} onClose={proceedToNextStep} />

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-300 px-6 pb-20 pt-80 md:pt-88 relative">
        {/* Onboarding Steps Container */}
        {step !== "dashboard" && (
          <div className="flex flex-col gap-6">
            {/* Contextual help chat bubble - changes per step */}
            <ChatPill
              icon={
                step === "country" ? <Leaf className="text-green-600" size={24} /> :
                  step === "gender" ? <User className="text-blue-600" size={24} /> :
                    step === "birthday" ? <Clock className="text-purple-600" size={24} /> :
                      step === "measurements" ? <Scale className="text-emerald-600" size={24} /> :
                        step === "goal" ? <Target className="text-red-600" size={24} /> :
                          step === "target-weight" ? <Flame className="text-orange-600" size={24} /> :
                            step === "pace" ? <Zap className="text-yellow-600" size={24} /> :
                              step === "activity" ? <Activity className="text-indigo-600" size={24} /> :
                                step === "diet" ? <UtensilsCrossed className="text-green-700" size={24} /> :
                                  step === "cooking" ? <ChefHat className="text-orange-700" size={24} /> : <Sparkles className="text-yellow-500" size={24} />
              }
              text={
                step === "country" ? "Let's start your meal planning journey!" :
                  step === "gender" ? "Tell me about yourself!" :
                    step === "birthday" ? "When's your birthday?" :
                      step === "measurements" ? "Let's get your measurements!" :
                        step === "goal" ? "What's your health goal?" :
                          step === "target-weight" ? "What's your target weight?" :
                            step === "pace" ? "How fast do you want to reach your goal?" :
                              step === "activity" ? "How active are you?" :
                                step === "diet" ? "What are your dietary preferences?" :
                                  step === "cooking" ? "Tell us about your cooking habits!" : "Almost there!"
              }
            />
            {/* Educational tip banner - changes per step */}
            <TipBar
              text={
                step === "country" ? "We'll personalize recipes and pricing for your region!" :
                  step === "gender" ? "This helps us calculate your metabolism and nutritional needs." :
                    step === "birthday" ? "Age affects your metabolism - we'll factor that in!" :
                      step === "measurements" ? "Accurate measurements help us create perfect meal plans." :
                        step === "goal" ? "We'll customize your meal plan to match your goal!" :
                          step === "target-weight" ? "Slow and steady wins the race - sustainable progress is key!" :
                            step === "pace" ? "We'll adjust your calorie targets based on your chosen pace." :
                              step === "activity" ? "More active lifestyles need more fuel - we've got you covered!" :
                                step === "diet" ? "We'll exclude foods you don't eat from your meal plan." :
                                  "Your cooking skills help us recommend the right recipes!"
              }
            />

            {/* Paper-textured card containing step content */}
            <SurfaceCard>
              {/* ========================================
                  ONBOARDING STEP 1: COUNTRY SELECTION
                  ======================================== */}
              {step === "country" && (
                <div className="space-y-8">
                  <div className="text-center space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 text-green-700 text-[11px] font-black uppercase tracking-widest border border-green-100 mb-2">
                      <Leaf size={12} /> Step 1
                    </div>
                    <h2 className="text-3xl font-black text-stone-800 tracking-tight">Select Your Country</h2>
                    <p className="text-sm text-gray-500 max-w-sm mx-auto">Get personalized recipes and pricing for your region</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {countries.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setCountry(c.id)}
                        className={`relative flex items-center gap-5 px-8 py-6 rounded-2xl border-2 transition-all duration-200 text-left ${country === c.id
                          ? "border-blue-400 bg-blue-50 shadow-lg scale-105"
                          : "border-gray-200 bg-white hover:border-blue-200"
                          }`}
                      >
                        <img src={c.flag} alt={c.name} className="w-20 h-14 object-cover rounded-lg shadow-sm" />
                        <div className="flex-1">
                          <div className="font-bold text-lg text-stone-800">{c.name}</div>
                          <div className="text-xs text-gray-500 font-medium">Currency: {c.currency}</div>
                        </div>
                        {country === c.id && (
                          <div className="h-8 w-8 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-sm">✓</div>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col items-center gap-6 pt-6">
                    <button onClick={() => nextStep("country")} className="h-14 px-16 rounded-xl bg-green-600 text-white text-[16px] font-bold shadow-lg shadow-green-200 hover:scale-105 active:scale-95 transition-all">Continue</button>
                    <button onClick={() => window.history.back()} className="flex items-center gap-2 text-[12px] text-gray-400 font-semibold hover:text-gray-800 transition"><ArrowLeft size={14} /> BACK</button>
                  </div>
                </div>
              )}

              {/* ========================================
                  ONBOARDING STEP 2: GENDER SELECTION
                  ======================================== */}
              {step === "gender" && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="text-[13px] font-bold text-green-600 uppercase tracking-widest mb-1 font-serif">Step 2</div>
                    <h2 className="text-2xl font-black text-stone-800">Tell Us About Yourself</h2>
                    <p className="text-sm text-gray-600 mt-2">This helps us personalize your meal plan</p>
                  </div>
                  <div className="grid grid-cols-3 gap-6 max-w-3xl mx-auto">
                    {[
                      { id: "female", label: "Female", icon: "👩" },
                      { id: "male", label: "Male", icon: "👨" },
                      { id: "other", label: "Other", icon: "🧑" }
                    ].map((g) => (
                      <button
                        key={g.id}
                        onClick={() => setGender(g.id)}
                        className={`p-8 rounded-2xl border-2 transition-all duration-200 flex flex-col items-center gap-4 ${gender === g.id
                          ? "border-blue-400 bg-blue-50/80 shadow-lg scale-105"
                          : "border-gray-200 bg-white hover:border-blue-200"
                          }`}
                      >
                        <div className="text-6xl">{g.icon}</div>
                        <div className="text-[16px] font-bold text-stone-800">{g.label}</div>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col items-center gap-6 pt-6">
                    <button
                      onClick={() => {
                        if (!gender) {
                          alert("Please select your gender to continue");
                          return;
                        }
                        nextStep("gender");
                      }}
                      className="h-14 px-16 rounded-xl bg-green-600 text-white text-[16px] font-bold shadow-lg shadow-green-200 hover:scale-105 active:scale-95 transition-all"
                    >
                      Continue
                    </button>
                    <button onClick={() => prevStep("gender")} className="flex items-center gap-2 text-[12px] text-gray-400 font-semibold hover:text-gray-800 transition"><ArrowLeft size={14} /> BACK</button>
                  </div>
                </div>
              )}

              {/* ========================================
                  ONBOARDING STEP 3: BIRTHDAY INPUT
                  Purpose: Age affects metabolism calculation
                  ======================================== */}
              {step === "birthday" && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="text-[13px] font-bold text-green-600 uppercase tracking-widest mb-1">Step 3</div>
                    <h2 className="text-2xl font-black text-stone-800">When's Your Birthday?</h2>
                    <p className="text-sm text-gray-600 mt-2">Age affects your metabolism - we'll factor that in</p>
                  </div>
                  <div className="max-w-md mx-auto space-y-4">
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                        <CalendarIcon size={24} />
                      </div>
                      <input
                        type="date"
                        value={year && month && day ? `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}` : ''}
                        onChange={(e) => {
                          const date = e.target.value;
                          if (date) {
                            const [y, m, d] = date.split('-');
                            setYear(y);
                            setMonth(m);
                            setDay(d);
                          }
                        }}
                        max={new Date().toISOString().split('T')[0]}
                        className="w-full h-16 rounded-xl border-2 border-gray-200 bg-white pl-14 pr-4 text-lg font-semibold focus:outline-none focus:border-blue-400 focus:shadow-lg focus:shadow-blue-100 transition-all hover:border-gray-300"
                      />
                    </div>
                    {year && month && day && (() => {
                      const birthDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                      const today = new Date();
                      let age = today.getFullYear() - birthDate.getFullYear();
                      const monthDiff = today.getMonth() - birthDate.getMonth();
                      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                        age--;
                      }
                      return (
                        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                          <div className="text-center">
                            <div className="text-2xl font-black text-blue-600">{age} years old</div>
                            <div className="text-xs text-gray-600 mt-1">We'll personalize your nutrition based on your age</div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                  <div className="flex flex-col items-center gap-6 pt-6">
                    <button onClick={() => nextStep("birthday")} className="h-14 px-16 rounded-xl bg-green-600 text-white text-[16px] font-bold shadow-lg shadow-green-200 hover:scale-105 active:scale-95 transition-all">Continue</button>
                    <button onClick={() => prevStep("birthday")} className="flex items-center gap-2 text-[12px] text-gray-400 font-semibold hover:text-gray-800 transition"><ArrowLeft size={14} /> BACK</button>
                  </div>
                </div>
              )}

              {/* ========================================
                  ONBOARDING STEP 4: HEIGHT & WEIGHT MEASUREMENTS
                  Purpose: Calculate BMI and calorie needs
                  ======================================== */}
              {step === "measurements" && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="text-[13px] font-bold text-green-600 uppercase tracking-widest mb-1">Step 4</div>
                    <h2 className="text-2xl font-black text-stone-800">Your Measurements</h2>
                    <p className="text-sm text-gray-600 mt-2">We need your measurements to calculate your BMI and calorie needs</p>
                  </div>

                  <div className="max-w-2xl mx-auto space-y-6">
                    {/* Unit System Toggle */}
                    <div className="flex justify-center">
                      <div className="inline-flex rounded-xl border-2 border-gray-200 bg-gray-50 p-1">
                        <button
                          onClick={() => setUnitSystem('metric')}
                          className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${unitSystem === 'metric'
                            ? 'bg-blue-500 text-white shadow-md'
                            : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                          Metric (cm/kg)
                        </button>
                        <button
                          onClick={() => setUnitSystem('imperial')}
                          className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${unitSystem === 'imperial'
                            ? 'bg-blue-500 text-white shadow-md'
                            : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                          Imperial (ft/lbs)
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Height Input */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-[13px] text-gray-700 font-bold">
                          <div className="h-8 w-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                            <Scale size={16} />
                          </div>
                          Height
                        </div>
                        <div className="relative">
                          <input
                            value={height}
                            onChange={e => setHeight(e.target.value)}
                            type="number"
                            step={unitSystem === 'imperial' ? '0.01' : '1'}
                            placeholder={unitSystem === 'metric' ? '170' : '5.7'}
                            className="w-full h-16 rounded-xl border-2 border-gray-200 bg-white pl-4 pr-16 text-xl font-bold focus:outline-none focus:border-blue-400 focus:shadow-lg focus:shadow-blue-100 transition-all hover:border-gray-300 text-center"
                          />
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">
                            {unitSystem === 'metric' ? 'cm' : 'ft'}
                          </div>
                        </div>
                      </div>

                      {/* Weight Input */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-[13px] text-gray-700 font-bold">
                          <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                            <Activity size={16} />
                          </div>
                          Weight
                        </div>
                        <div className="relative">
                          <input
                            value={weight}
                            onChange={e => setWeight(e.target.value)}
                            type="number"
                            step={unitSystem === 'imperial' ? '0.1' : '1'}
                            placeholder={unitSystem === 'metric' ? '70' : '154'}
                            className="w-full h-16 rounded-xl border-2 border-gray-200 bg-white pl-4 pr-16 text-xl font-bold focus:outline-none focus:border-blue-400 focus:shadow-lg focus:shadow-blue-100 transition-all hover:border-gray-300 text-center"
                          />
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">
                            {unitSystem === 'metric' ? 'kg' : 'lbs'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Live BMI Calculation */}
                    {height && weight && parseFloat(height) > 0 && parseFloat(weight) > 0 && (() => {
                      let calculatedBMI;

                      if (unitSystem === 'metric') {
                        // Metric: BMI = weight (kg) / height (m)²
                        const heightInMeters = parseFloat(height) / 100;
                        calculatedBMI = parseFloat(weight) / (heightInMeters * heightInMeters);
                      } else {
                        // Imperial: BMI = (weight in lbs / height in inches²) × 703
                        // Height format: 5.7 means 5 feet 7 inches
                        const heightStr = parseFloat(height).toString();
                        const [feetStr, inchesStr = '0'] = heightStr.split('.');
                        const feet = parseInt(feetStr);
                        const inches = parseInt(inchesStr || '0');
                        const totalInches = feet * 12 + inches;
                        calculatedBMI = (parseFloat(weight) / (totalInches * totalInches)) * 703;
                      }

                      const bmiCategory = calculatedBMI < 18.5 ? 'Underweight' :
                        calculatedBMI < 25 ? 'Normal' :
                          calculatedBMI < 30 ? 'Overweight' : 'Obese';
                      const bmiColor = calculatedBMI < 18.5 ? 'text-yellow-600' :
                        calculatedBMI < 25 ? 'text-green-600' :
                          calculatedBMI < 30 ? 'text-orange-600' : 'text-red-600';
                      const bgColor = calculatedBMI < 18.5 ? 'bg-yellow-50 border-yellow-200' :
                        calculatedBMI < 25 ? 'bg-green-50 border-green-200' :
                          calculatedBMI < 30 ? 'bg-orange-50 border-orange-200' : 'bg-red-50 border-red-200';

                      return (
                        <div className={`rounded-xl p-5 border-2 ${bgColor} transition-all`}>
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-xs text-gray-600 font-medium mb-1">Your BMI</div>
                              <div className={`text-3xl font-black ${bmiColor}`}>{calculatedBMI.toFixed(1)}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs text-gray-600 font-medium mb-1">Category</div>
                              <div className={`text-lg font-bold ${bmiColor}`}>{bmiCategory}</div>
                            </div>
                          </div>
                          <div className="mt-3 text-xs text-gray-600">
                            We'll use this to calculate your ideal calorie intake
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                  <div className="flex flex-col items-center gap-6 pt-6">
                    <button onClick={() => nextStep("measurements")} className="h-14 px-16 rounded-xl bg-blue-600 text-white text-[16px] font-bold shadow-lg shadow-blue-200 hover:scale-105 active:scale-95 transition-all">Continue</button>
                    <button onClick={() => prevStep("measurements")} className="flex items-center gap-2 text-[12px] text-gray-400 font-semibold hover:text-gray-800 transition"><ArrowLeft size={14} /> BACK</button>
                  </div>
                </div>
              )}

              {/* ========================================
                  ONBOARDING STEP 5: HEALTH GOAL SELECTION
                  Options: Lose/Maintain/Gain weight
                  ======================================== */}
              {step === "goal" && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="text-[13px] font-bold text-green-600 uppercase tracking-widest mb-1">Step 5</div>
                    <h2 className="text-2xl font-black text-stone-800">What's Your Health Goal?</h2>
                    <p className="text-sm text-gray-600 mt-2">Choose your primary fitness objective - we'll tailor everything around this</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                    {[
                      {
                        id: "lose",
                        icon: <TrendingDown size={36} />,
                        label: "Lose Weight",
                        sub: "Reduce body fat",
                        description: "Create a caloric deficit with balanced nutrition",
                        color: "orange"
                      },
                      {
                        id: "maintain",
                        icon: <Scale size={36} />,
                        label: "Maintain Weight",
                        sub: "Stay at current weight",
                        description: "Balanced meals to maintain your current physique",
                        color: "blue"
                      },
                      {
                        id: "gain",
                        icon: <TrendingUp size={36} />,
                        label: "Gain Weight",
                        sub: "Build muscle mass",
                        description: "Protein-rich meals with caloric surplus",
                        color: "green"
                      }
                    ].map((g) => (
                      <button
                        key={g.id}
                        onClick={() => setGoal(g.id)}
                        className={`p-6 rounded-2xl border-2 text-center transition-all duration-200 group ${goal === g.id
                          ? g.color === 'orange'
                            ? "bg-orange-50 border-orange-400 shadow-lg scale-105"
                            : g.color === 'blue'
                              ? "bg-blue-50 border-blue-400 shadow-lg scale-105"
                              : "bg-green-50 border-green-400 shadow-lg scale-105"
                          : "bg-white border-gray-200 hover:border-gray-400 hover:shadow-md"
                          }`}
                      >
                        <div className={`h-20 w-20 mx-auto rounded-full flex items-center justify-center mb-4 transition-all ${goal === g.id
                          ? g.color === 'orange'
                            ? "bg-orange-100 text-orange-600"
                            : g.color === 'blue'
                              ? "bg-blue-100 text-blue-600"
                              : "bg-green-100 text-green-600"
                          : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
                          }`}>
                          {g.icon}
                        </div>
                        <div className="text-[18px] font-black text-stone-800 mb-1">{g.label}</div>
                        <div className={`text-[13px] font-semibold mb-2 ${goal === g.id
                          ? g.color === 'orange'
                            ? "text-orange-600"
                            : g.color === 'blue'
                              ? "text-blue-600"
                              : "text-green-600"
                          : "text-gray-500"
                          }`}>{g.sub}</div>
                        <div className="text-[11px] text-gray-600 leading-relaxed">{g.description}</div>
                      </button>
                    ))}
                  </div>

                  {goal && (
                    <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 max-w-2xl mx-auto">
                      <div className="text-center text-sm text-gray-700">
                        <span className="font-semibold text-blue-600">
                          {goal === 'lose' ? '🎯 Weight Loss Mode' : goal === 'maintain' ? '⚖️ Maintenance Mode' : '💪 Muscle Gain Mode'}
                        </span>
                        <span className="text-gray-600 ml-2">
                          {goal === 'lose'
                            ? '- We\'ll create a sustainable caloric deficit'
                            : goal === 'maintain'
                              ? '- We\'ll balance your intake with your needs'
                              : '- We\'ll ensure adequate protein and calories for growth'}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col items-center gap-6 pt-6">
                    <button
                      onClick={() => {
                        if (!goal) {
                          alert("Please select your health goal to continue");
                          return;
                        }
                        nextStep("goal");
                      }}
                      className="h-14 px-16 rounded-xl bg-green-600 text-white text-[16px] font-bold shadow-lg shadow-green-200 hover:scale-105 active:scale-95 transition-all"
                    >
                      Continue
                    </button>
                    <button onClick={() => prevStep("goal")} className="flex items-center gap-2 text-[12px] text-gray-400 font-semibold hover:text-gray-800 transition"><ArrowLeft size={14} /> BACK</button>
                  </div>
                </div>
              )}

              {/* ========================================
                  ONBOARDING STEP 6: TARGET WEIGHT
                  ======================================== */}
              {step === "target-weight" && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="text-[13px] font-bold text-green-600 uppercase tracking-widest mb-1">Step 6</div>
                    <h2 className="text-2xl font-black text-stone-800">What's Your Target Weight?</h2>
                    <p className="text-sm text-gray-600 mt-2">
                      {goal === 'lose' ? 'Set a realistic weight loss goal' : goal === 'gain' ? 'Set your muscle gain target' : 'Define your maintenance weight'}
                    </p>
                  </div>

                  <div className="max-w-lg mx-auto space-y-6">
                    {/* Current Weight Display */}
                    {weight && (
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-5 border border-gray-200 shadow-sm">
                        <div className="flex items-center justify-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-white shadow-sm flex items-center justify-center">
                            <Scale size={20} className="text-gray-600" />
                          </div>
                          <div>
                            <div className="text-xs text-gray-500 font-medium">Current Weight</div>
                            <div className="text-2xl font-black text-gray-800">
                              {weight} {unitSystem === 'metric' ? 'kg' : 'lbs'}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Target Weight Input */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-center gap-2">
                        <Target size={18} className="text-blue-600" />
                        <label className="text-sm font-bold text-gray-700">
                          Target Weight ({unitSystem === 'metric' ? 'kg' : 'lbs'})
                        </label>
                      </div>
                      <input
                        value={targetWeight}
                        onChange={e => setTargetWeight(e.target.value)}
                        type="number"
                        step={unitSystem === 'imperial' ? '0.1' : '1'}
                        placeholder={unitSystem === 'metric' ? 'e.g., 65' : 'e.g., 143'}
                        className="w-full h-16 rounded-xl border-2 border-gray-200 bg-white px-4 text-2xl font-bold focus:outline-none focus:border-blue-400 focus:shadow-lg focus:shadow-blue-100 transition-all text-center hover:border-gray-300"
                      />
                    </div>

                    {/* Weight Change Display with Goal Alignment */}
                    {weight && targetWeight && parseFloat(targetWeight) > 0 && (() => {
                      const currentWeight = parseFloat(weight);
                      const target = parseFloat(targetWeight);
                      const difference = target - currentWeight;
                      const percentChange = Math.abs((difference / currentWeight) * 100);
                      const isIncrease = difference > 0;
                      const isDecrease = difference < 0;

                      // Check goal alignment
                      let isAligned = false;
                      let alignmentIcon = '';
                      let alignmentText = '';

                      if (goal === 'lose' && isDecrease) {
                        isAligned = true;
                        alignmentIcon = '✓';
                        alignmentText = 'Aligned with your weight loss goal';
                      } else if (goal === 'gain' && isIncrease) {
                        isAligned = true;
                        alignmentIcon = '✓';
                        alignmentText = 'Aligned with your muscle gain goal';
                      } else if (goal === 'maintain' && Math.abs(difference) <= (unitSystem === 'metric' ? 2 : 4)) {
                        isAligned = true;
                        alignmentIcon = '✓';
                        alignmentText = 'Perfect for maintenance';
                      } else {
                        alignmentIcon = '⚠';
                        alignmentText = 'Consider aligning with your selected goal';
                      }

                      return (
                        <div className={`rounded-xl p-6 border-2 transition-all ${isAligned
                          ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 shadow-sm shadow-green-100'
                          : 'bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200 shadow-sm shadow-orange-100'
                          }`}>
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex-1">
                              <div className="text-xs font-medium text-gray-600 mb-1">Your Journey</div>
                              <div className={`text-3xl font-black ${isAligned ? 'text-green-600' : 'text-orange-600'}`}>
                                {isIncrease ? '+' : ''}{difference.toFixed(1)} {unitSystem === 'metric' ? 'kg' : 'lbs'}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-medium text-gray-600 mb-1">Change</div>
                              <div className={`text-2xl font-bold ${isAligned ? 'text-green-600' : 'text-orange-600'}`}>
                                {percentChange.toFixed(1)}%
                              </div>
                            </div>
                          </div>
                          <div className={`flex items-center justify-center gap-2 text-xs font-semibold pt-3 border-t ${isAligned ? 'border-green-200 text-green-700' : 'border-orange-200 text-orange-700'
                            }`}>
                            <span className="text-base">{alignmentIcon}</span>
                            <span>{alignmentText}</span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Simple Recommendation Hint */}
                    {goal && weight && !targetWeight && (
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                        <div className="text-xs text-blue-700 text-center font-medium">
                          💡 {goal === 'lose' ? 'Most people aim for 5-10% weight loss' : goal === 'gain' ? 'Aim for gradual 5-10% increase' : 'Stay within 2% of current weight'}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-center gap-6 pt-6">
                    <button
                      onClick={() => {
                        if (!targetWeight || parseFloat(targetWeight) <= 0) {
                          alert("Please enter your target weight to continue");
                          return;
                        }
                        nextStep("target-weight");
                      }}
                      className="h-14 px-16 rounded-xl bg-green-600 text-white text-[16px] font-bold shadow-lg shadow-green-200 hover:scale-105 active:scale-95 transition-all"
                    >
                      Continue
                    </button>
                    <button onClick={() => prevStep("target-weight")} className="flex items-center gap-2 text-[12px] text-gray-400 font-semibold hover:text-gray-800 transition"><ArrowLeft size={14} /> BACK</button>
                  </div>
                </div>
              )}

              {/* ========================================
                  ONBOARDING STEP 7: PROGRESS PACE
                  4 options: Slow/Moderate/Aggressive/Maximum
                  Affects calorie deficit/surplus calculation
                  ======================================== */}
              {step === "pace" && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="text-[13px] font-bold text-green-600 uppercase tracking-widest mb-1">Step 7</div>
                    <h2 className="text-2xl font-black text-stone-800">How Fast Do You Want Results?</h2>
                    <p className="text-sm text-gray-600 mt-2">
                      {goal === 'lose' ? 'Choose a sustainable weight loss pace' : goal === 'gain' ? 'Select your muscle gain speed' : 'Pick your preferred maintenance pace'}
                    </p>
                  </div>

                  {/* Recommendation Banner */}
                  <div className="max-w-2xl mx-auto bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                    <div className="flex items-center justify-center gap-2 text-sm">
                      <span className="text-lg">💡</span>
                      <span className="font-semibold text-green-800">
                        {goal === 'lose' ? 'Recommended: 0.5 kg/week for sustainable fat loss' : goal === 'gain' ? 'Recommended: 0.5 kg/week for lean muscle gain' : 'Recommended: Slow & steady for long-term maintenance'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 max-w-5xl mx-auto">
                    {[
                      {
                        id: "slow",
                        label: "Slow & Steady",
                        rate: unitSystem === 'metric' ? "0.25 kg/week" : "0.5 lbs/week",
                        icon: <TrendingDown size={32} />,
                        color: "green",
                        desc: "Easiest to maintain",
                        recommended: goal === 'maintain'
                      },
                      {
                        id: "moderate",
                        label: "Moderate",
                        rate: unitSystem === 'metric' ? "0.5 kg/week" : "1 lb/week",
                        icon: <Activity size={32} />,
                        color: "blue",
                        desc: "Balanced approach",
                        recommended: goal === 'lose' || goal === 'gain'
                      },
                      {
                        id: "aggressive",
                        label: "Aggressive",
                        rate: unitSystem === 'metric' ? "0.75 kg/week" : "1.5 lbs/week",
                        icon: <TrendingUp size={32} />,
                        color: "orange",
                        desc: "Requires discipline",
                        recommended: false
                      },
                      {
                        id: "maximum",
                        label: "Maximum",
                        rate: unitSystem === 'metric' ? "1.0 kg/week" : "2 lbs/week",
                        icon: <Zap size={32} />,
                        color: "red",
                        desc: "Most challenging",
                        recommended: false
                      }
                    ].map((p) => {
                      const isSelected = pace === p.id;
                      const colorClasses = {
                        green: isSelected ? 'bg-green-50 border-green-400 shadow-lg shadow-green-100' : 'hover:border-green-200',
                        blue: isSelected ? 'bg-blue-50 border-blue-400 shadow-lg shadow-blue-100' : 'hover:border-blue-200',
                        orange: isSelected ? 'bg-orange-50 border-orange-400 shadow-lg shadow-orange-100' : 'hover:border-orange-200',
                        red: isSelected ? 'bg-red-50 border-red-400 shadow-lg shadow-red-100' : 'hover:border-red-200'
                      };
                      const iconColors = {
                        green: 'text-green-600',
                        blue: 'text-blue-600',
                        orange: 'text-orange-600',
                        red: 'text-red-600'
                      };

                      return (
                        <button
                          key={p.id}
                          onClick={() => setPace(p.id)}
                          className={`p-6 rounded-2xl border-2 text-center transition-all relative ${isSelected
                            ? colorClasses[p.color as keyof typeof colorClasses] + ' scale-105'
                            : 'bg-white border-gray-200 ' + colorClasses[p.color as keyof typeof colorClasses]
                            }`}
                        >
                          {p.recommended && (
                            <div className="absolute -top-2 -right-2 bg-green-500 text-white text-[9px] font-bold px-2 py-1 rounded-full shadow-md">
                              ⭐ BEST
                            </div>
                          )}
                          <div className={`h-16 w-16 mx-auto rounded-full ${isSelected ? 'bg-white shadow-md' : 'bg-gray-50'} flex items-center justify-center ${iconColors[p.color as keyof typeof iconColors]} mb-4`}>
                            {p.icon}
                          </div>
                          <div className="text-[15px] font-bold text-stone-800 mb-1">{p.label}</div>
                          <div className={`text-[13px] font-bold mb-2 ${isSelected ? iconColors[p.color as keyof typeof iconColors] : 'text-gray-500'
                            }`}>
                            {p.rate}
                          </div>
                          <div className="text-[11px] text-gray-500">{p.desc}</div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Pace Feedback */}
                  {pace && (() => {
                    const paceInfo = {
                      slow: { emoji: '🐢', message: 'Great choice! Slow and steady wins the race. This pace minimizes muscle loss and is easiest to stick with.' },
                      moderate: { emoji: '⚡', message: 'Perfect! A balanced pace that delivers results without overwhelming your lifestyle.' },
                      aggressive: { emoji: '🔥', message: 'Ambitious! This requires strong commitment but can deliver faster results.' },
                      maximum: { emoji: '💪', message: 'Maximum effort! This is the most challenging pace - make sure you can maintain it.' }
                    };
                    const info = paceInfo[pace as keyof typeof paceInfo];

                    return (
                      <div className="max-w-2xl mx-auto bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-5 border-2 border-blue-200">
                        <div className="text-center">
                          <div className="text-3xl mb-2">{info.emoji}</div>
                          <div className="text-sm text-gray-700 font-medium">{info.message}</div>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="flex flex-col items-center gap-6 pt-6">
                    <button
                      onClick={() => {
                        if (!pace) {
                          alert("Please select your preferred pace to continue");
                          return;
                        }
                        nextStep("pace");
                      }}
                      className="h-14 px-16 rounded-xl bg-green-600 text-white text-[16px] font-bold shadow-lg shadow-green-200 hover:scale-105 active:scale-95 transition-all"
                    >
                      Continue
                    </button>
                    <button onClick={() => prevStep("pace")} className="flex items-center gap-2 text-[12px] text-gray-400 font-semibold hover:text-gray-800 transition"><ArrowLeft size={14} /> BACK</button>
                  </div>
                </div>
              )}

              {/* ========================================
                  ONBOARDING STEP 8: ACTIVITY LEVEL & EXERCISE TYPES
                  - Activity multiplier (1.2x - 1.725x for TDEE)
                  - Multi-select exercise preferences
                  ======================================== */}
              {step === "activity" && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="text-[13px] font-bold text-green-600 uppercase tracking-widest mb-1">Step 8</div>
                    <h2 className="text-2xl font-black text-stone-800">How Active Are You?</h2>
                    <p className="text-sm text-gray-600 mt-2">This helps us calculate your daily calorie needs</p>
                  </div>

                  {/* Activity Level Selection - affects calorie multiplier */}
                  <div className="max-w-5xl mx-auto">
                    <h3 className="text-center text-[16px] font-bold text-gray-800 mb-5">Select Your Activity Level</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                      {[
                        {
                          id: "sedentary",
                          label: "Sedentary",
                          sub: "Desk job, little exercise",
                          multiplier: "1.2x",
                          icon: "🛋️",
                          color: "gray",
                          calorieImpact: "Lowest calorie needs"
                        },
                        {
                          id: "light",
                          label: "Lightly Active",
                          sub: "Exercise 1-3 days/week",
                          multiplier: "1.375x",
                          icon: "🚶",
                          color: "blue",
                          calorieImpact: "Moderate calorie needs"
                        },
                        {
                          id: "moderate",
                          label: "Moderately Active",
                          sub: "Exercise 3-5 days/week",
                          multiplier: "1.55x",
                          icon: "🏃",
                          color: "green",
                          calorieImpact: "Higher calorie needs"
                        },
                        {
                          id: "intense",
                          label: "Very Active",
                          sub: "Exercise 6-7 days/week",
                          multiplier: "1.725x",
                          icon: "💪",
                          color: "orange",
                          calorieImpact: "Highest calorie needs"
                        }
                      ].map((a) => {
                        const isSelected = activity === a.id;
                        const colorClasses = {
                          gray: isSelected ? 'bg-gray-50 border-gray-400 shadow-lg shadow-gray-100' : 'hover:border-gray-300',
                          blue: isSelected ? 'bg-blue-50 border-blue-400 shadow-lg shadow-blue-100' : 'hover:border-blue-300',
                          green: isSelected ? 'bg-green-50 border-green-400 shadow-lg shadow-green-100' : 'hover:border-green-300',
                          orange: isSelected ? 'bg-orange-50 border-orange-400 shadow-lg shadow-orange-100' : 'hover:border-orange-300'
                        };
                        const iconBgColors = {
                          gray: isSelected ? 'bg-gray-100 text-gray-600' : 'bg-gray-50 text-gray-500',
                          blue: isSelected ? 'bg-blue-100 text-blue-600' : 'bg-gray-50 text-gray-500',
                          green: isSelected ? 'bg-green-100 text-green-600' : 'bg-gray-50 text-gray-500',
                          orange: isSelected ? 'bg-orange-100 text-orange-600' : 'bg-gray-50 text-gray-500'
                        };
                        const multiplierColors = {
                          gray: 'text-gray-600',
                          blue: 'text-blue-600',
                          green: 'text-green-600',
                          orange: 'text-orange-600'
                        };

                        return (
                          <button
                            key={a.id}
                            onClick={() => setActivity(a.id)}
                            className={`p-6 rounded-2xl border-2 text-center transition-all ${isSelected
                              ? colorClasses[a.color as keyof typeof colorClasses] + ' scale-105'
                              : 'bg-white border-gray-200 ' + colorClasses[a.color as keyof typeof colorClasses]
                              }`}
                          >
                            <div className={`h-16 w-16 mx-auto rounded-full ${iconBgColors[a.color as keyof typeof iconBgColors]} flex items-center justify-center text-3xl mb-4 transition-all`}>
                              {a.icon}
                            </div>
                            <div className="text-[16px] font-bold text-stone-800 mb-1">{a.label}</div>
                            <div className="text-[12px] text-gray-500 mb-3">{a.sub}</div>
                            <div className={`text-[15px] font-black mb-2 ${isSelected ? multiplierColors[a.color as keyof typeof multiplierColors] : 'text-gray-600'
                              }`}>
                              {a.multiplier} Calories
                            </div>
                            <div className="text-[10px] text-gray-500">{a.calorieImpact}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Activity Level Feedback */}
                  {activity && (() => {
                    const activityFeedback = {
                      sedentary: { emoji: '💼', message: 'Desk job lifestyle - we\'ll calculate your base calorie needs with minimal activity factor.' },
                      light: { emoji: '🚶', message: 'Great start! Light exercise helps maintain health. We\'ll adjust your calories accordingly.' },
                      moderate: { emoji: '🏃', message: 'Awesome! Regular exercise is key to fitness. Your calorie needs will reflect this activity.' },
                      intense: { emoji: '🔥', message: 'Impressive dedication! High activity means you\'ll need significantly more fuel.' }
                    };
                    const feedback = activityFeedback[activity as keyof typeof activityFeedback];

                    return (
                      <div className="max-w-2xl mx-auto bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border-2 border-purple-200">
                        <div className="text-center">
                          <div className="text-3xl mb-2">{feedback.emoji}</div>
                          <div className="text-sm text-gray-700 font-medium">{feedback.message}</div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Activity Types Selection */}
                  <div className="space-y-5 pt-4 max-w-4xl mx-auto">
                    <div className="text-center">
                      <h3 className="text-[16px] font-bold text-gray-800 mb-2">What Activities Do You Enjoy?</h3>
                      <p className="text-[13px] text-gray-500">Select all that apply</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {[
                        { name: "Running", icon: "🏃" },
                        { name: "Swimming", icon: "🏊" },
                        { name: "Cycling", icon: "🚴" },
                        { name: "Walking", icon: "🚶" },
                        { name: "Weight Training", icon: "🏋️" },
                        { name: "Yoga", icon: "🧘" },
                        { name: "Sports", icon: "⚽" },
                        { name: "Dancing", icon: "💃" },
                        { name: "Other", icon: "✨" }
                      ].map((act) => {
                        const isSelected = selectedActivities.includes(act.name);
                        return (
                          <button
                            key={act.name}
                            onClick={() => toggleActivity(act.name)}
                            className={`py-4 px-4 rounded-2xl border-2 text-[14px] font-semibold transition-all flex items-center gap-3 ${isSelected
                              ? "border-blue-400 bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-700 shadow-md scale-105"
                              : "border-gray-200 bg-white text-gray-600 hover:border-blue-200 hover:shadow-sm"
                              }`}
                          >
                            <span className="text-2xl">{act.icon}</span>
                            <span>{act.name}</span>
                            {isSelected && <span className="ml-auto text-blue-500">✓</span>}
                          </button>
                        );
                      })}
                    </div>

                    {/* Selection Counter */}
                    {selectedActivities.length > 0 ? (
                      <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                        <div className="text-center text-sm font-bold text-green-700">
                          {selectedActivities.length} {selectedActivities.length === 1 ? 'activity' : 'activities'} selected
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                        <div className="text-center text-sm text-gray-500">
                          Select at least one activity to continue
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-center gap-6 pt-6">
                    <button
                      onClick={() => {
                        if (!activity) {
                          alert("Please select your activity level to continue");
                          return;
                        }
                        if (selectedActivities.length === 0) {
                          alert("Please select at least one activity type to continue");
                          return;
                        }
                        nextStep("activity");
                      }}
                      className="h-14 px-16 rounded-xl bg-green-600 text-white text-[16px] font-bold shadow-lg shadow-green-200 hover:scale-105 active:scale-95 transition-all"
                    >
                      Continue
                    </button>
                    <button onClick={() => prevStep("activity")} className="flex items-center gap-2 text-[12px] text-gray-400 font-semibold hover:text-gray-800 transition"><ArrowLeft size={14} /> BACK</button>
                  </div>
                </div>
              )}

              {/* DIET PREFERENCES */}
              {step === "diet" && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="text-[13px] font-bold text-green-600 uppercase tracking-widest mb-1">Step 9</div>
                    <h2 className="text-2xl font-black text-stone-800">Which diet plan fits your lifestyle?</h2>
                    <p className="text-[13px] text-gray-500 mt-2">Choose the diet type that best matches your preferences and goals</p>
                  </div>

                  {/* Selected Diet Feedback */}
                  {dietType && (
                    <div className="max-w-2xl mx-auto p-4 bg-gradient-to-br from-green-50 to-blue-50 border-2 border-green-200 rounded-xl shadow-sm">
                      <div className="flex items-center gap-2 text-[13px]">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-gray-600">Selected:</span>
                        <span className="font-bold text-green-700">{[
                          { id: "vegetarian", label: "Vegetarian" },
                          { id: "non-veg", label: "Non-vegetarian" },
                          { id: "vegan", label: "Vegan" },
                          { id: "pescatarian", label: "Pescatarian" },
                          { id: "eggetarian", label: "Eggetarian" },
                          { id: "halal", label: "Halal" },
                          { id: "kosher", label: "Kosher" },
                          { id: "jain", label: "Jain" },
                          { id: "high-protein", label: "High Protein" },
                          { id: "keto", label: "Keto" },
                          { id: "diabetic", label: "Diabetic-friendly" },
                          { id: "gluten-free", label: "Gluten-free" }
                        ].find(d => d.id === dietType)?.label}</span>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-6xl mx-auto">
                    {[
                      {
                        id: "vegetarian", label: "Vegetarian", desc: "No meat, includes dairy & eggs", icon: "🥬",
                        selectedClass: "bg-green-50 border-green-400 shadow-lg shadow-green-200"
                      },
                      {
                        id: "non-veg", label: "Non-vegetarian", desc: "Includes all food groups", icon: "🍖",
                        selectedClass: "bg-orange-50 border-orange-400 shadow-lg shadow-orange-200"
                      },
                      {
                        id: "vegan", label: "Vegan", desc: "Plant-based only", icon: "🌱",
                        selectedClass: "bg-emerald-50 border-emerald-400 shadow-lg shadow-emerald-200"
                      },
                      {
                        id: "pescatarian", label: "Pescatarian", desc: "Fish allowed, no other meat", icon: "🐟",
                        selectedClass: "bg-blue-50 border-blue-400 shadow-lg shadow-blue-200"
                      },
                      {
                        id: "eggetarian", label: "Eggetarian", desc: "Vegetarian with eggs", icon: "🥚",
                        selectedClass: "bg-yellow-50 border-yellow-400 shadow-lg shadow-yellow-200"
                      },
                      {
                        id: "halal", label: "Halal", desc: "Islamic dietary laws", icon: "🥘",
                        selectedClass: "bg-purple-50 border-purple-400 shadow-lg shadow-purple-200"
                      },
                      {
                        id: "kosher", label: "Kosher", desc: "Jewish dietary laws", icon: "🥘",
                        selectedClass: "bg-indigo-50 border-indigo-400 shadow-lg shadow-indigo-200"
                      },
                      {
                        id: "jain", label: "Jain", desc: "No root vegetables, strict vegetarian", icon: "🌿",
                        selectedClass: "bg-teal-50 border-teal-400 shadow-lg shadow-teal-200"
                      },
                      {
                        id: "high-protein", label: "High Protein", desc: "Protein-rich meals", icon: "🥩",
                        selectedClass: "bg-red-50 border-red-400 shadow-lg shadow-red-200"
                      },
                      {
                        id: "keto", label: "Keto", desc: "Low-carb, high-fat", icon: "🥑",
                        selectedClass: "bg-lime-50 border-lime-400 shadow-lg shadow-lime-200"
                      },
                      {
                        id: "diabetic", label: "Diabetic-friendly", desc: "Low sugar, balanced carbs", icon: "🥗",
                        selectedClass: "bg-cyan-50 border-cyan-400 shadow-lg shadow-cyan-200"
                      },
                      {
                        id: "gluten-free", label: "Gluten-free", desc: "No wheat or gluten", icon: "🌾",
                        selectedClass: "bg-amber-50 border-amber-400 shadow-lg shadow-amber-200"
                      }
                    ].map((d) => (
                      <button
                        key={d.id}
                        onClick={() => setDietType(d.id)}
                        className={`p-5 rounded-2xl border-2 text-center transition-all hover:scale-105 ${dietType === d.id
                          ? d.selectedClass
                          : "bg-white border-gray-200 hover:border-gray-300 hover:shadow-md"
                          }`}
                      >
                        <div className={`text-4xl mb-3 transition-all ${dietType === d.id ? "scale-110" : "grayscale opacity-60"
                          }`}>{d.icon}</div>
                        <div className="text-[15px] font-bold text-stone-800 mb-1">{d.label}</div>
                        <div className="text-[11px] text-gray-500 leading-snug">{d.desc}</div>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col items-center gap-6 pt-6">
                    <button
                      onClick={() => {
                        if (!dietType) {
                          alert("⚠️ Please select a diet plan before continuing.");
                          return;
                        }
                        nextStep("diet");
                      }}
                      className="h-14 px-16 rounded-xl bg-green-600 text-white text-[16px] font-bold shadow-lg shadow-green-200 hover:scale-105 active:scale-95 transition-all"
                    >
                      Continue
                    </button>
                    <button onClick={() => prevStep("diet")} className="flex items-center gap-2 text-[12px] text-gray-400 font-semibold hover:text-gray-800 transition"><ArrowLeft size={14} /> BACK</button>
                  </div>
                </div>
              )}

              {/* ========================================
                  ONBOARDING STEP 10: FOOD PREFERENCES
                  Sections:
                  1. Allergies (excluded from recipes)
                  2. Dislikes (user preference filtering)
                  3. Custom additions for both
                  ======================================== */}
              {step === "preferences" && (
                <div className="space-y-8">
                  <div className="text-center">
                    <div className="text-[13px] font-bold text-green-600 uppercase tracking-widest mb-1">Step 10</div>
                    <h2 className="text-2xl font-black text-stone-800">Food Preferences & Restrictions</h2>
                    <p className="text-[13px] text-gray-500 mt-2">Help us personalize your meal plans (optional)</p>
                  </div>

                  <div className="max-w-4xl mx-auto space-y-8">
                    {/* Allergies Section */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <AlertCircle size={20} className="text-red-600" />
                          <div>
                            <h3 className="text-[17px] font-bold text-gray-800">Allergies</h3>
                            <p className="text-[11px] text-red-600">Will be completely excluded from recipes</p>
                          </div>
                        </div>
                        {allergies.length > 0 && (
                          <button
                            onClick={() => setAllergies([])}
                            className="text-[12px] text-red-600 hover:text-red-800 font-semibold hover:underline"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {["Peanuts", "Tree Nuts", "Dairy", "Eggs", "Soy", "Wheat", "Shellfish", "Fish"].map((allergy) => (
                          <button
                            key={allergy}
                            onClick={() => toggleAllergy(allergy)}
                            className={`px-4 py-2.5 rounded-xl border-2 text-[13px] font-semibold transition-all ${allergies.includes(allergy)
                              ? "border-red-400 bg-red-50 text-red-700 shadow-sm"
                              : "border-gray-200 bg-white text-gray-600 hover:border-red-200"
                              }`}
                          >
                            {allergies.includes(allergy) ? "✓ " : ""}{allergy}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={customAllergy}
                          onChange={(e) => setCustomAllergy(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && addCustomAllergy()}
                          placeholder="Add custom allergy..."
                          className="flex-1 px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-red-400 focus:outline-none text-[13px]"
                        />
                        <button
                          onClick={addCustomAllergy}
                          className="px-5 py-2.5 rounded-xl bg-red-500 text-white text-[13px] font-semibold hover:bg-red-600 transition-all"
                        >
                          Add
                        </button>
                      </div>
                      {allergies.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {allergies.map((allergy) => (
                            <div key={allergy} className="px-3 py-1.5 rounded-full bg-red-100 border border-red-200 text-red-700 text-[12px] font-medium flex items-center gap-2">
                              {allergy}
                              <button onClick={() => removeAllergy(allergy)} className="text-red-800 hover:text-red-900 font-bold">×</button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-200"></div>

                    {/* Dislikes Section */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="text-xl">👎</div>
                          <div>
                            <h3 className="text-[17px] font-bold text-gray-800">Ingredients You Dislike</h3>
                            <p className="text-[11px] text-orange-600">We'll minimize these in your meals</p>
                          </div>
                        </div>
                        {dislikes.length > 0 && (
                          <button
                            onClick={() => setDislikes([])}
                            className="text-[12px] text-orange-600 hover:text-orange-800 font-semibold hover:underline"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {["Broccoli", "Mushrooms", "Olives", "Cilantro", "Onions", "Tomatoes", "Eggplant", "Spinach"].map((item) => (
                          <button
                            key={item}
                            onClick={() => toggleDislike(item)}
                            className={`px-4 py-2.5 rounded-xl border-2 text-[13px] font-semibold transition-all ${dislikes.includes(item)
                              ? "border-orange-400 bg-orange-50 text-orange-700 shadow-sm"
                              : "border-gray-200 bg-white text-gray-600 hover:border-orange-200"
                              }`}
                          >
                            {dislikes.includes(item) ? "✓ " : ""}{item}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={customDislike}
                          onChange={(e) => setCustomDislike(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && addCustomDislike()}
                          placeholder="Add custom dislike..."
                          className="flex-1 px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-orange-400 focus:outline-none text-[13px]"
                        />
                        <button
                          onClick={addCustomDislike}
                          className="px-5 py-2.5 rounded-xl bg-orange-500 text-white text-[13px] font-semibold hover:bg-orange-600 transition-all"
                        >
                          Add
                        </button>
                      </div>
                      {dislikes.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {dislikes.map((item) => (
                            <div key={item} className="px-3 py-1.5 rounded-full bg-orange-100 border border-orange-200 text-orange-700 text-[12px] font-medium flex items-center gap-2">
                              {item}
                              <button onClick={() => removeDislike(item)} className="text-orange-800 hover:text-orange-900 font-bold">×</button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Clear All Button */}
                    {(allergies.length > 0 || dislikes.length > 0) && (
                      <div className="flex justify-center pt-2">
                        <button
                          onClick={() => {
                            setAllergies([]);
                            setDislikes([]);
                          }}
                          className="px-6 py-2.5 rounded-xl border-2 border-gray-300 bg-white text-gray-700 text-[13px] font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all"
                        >
                          Clear All Restrictions
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-center gap-6 pt-6">
                    <button onClick={() => nextStep("preferences")} className="h-14 px-16 rounded-xl bg-green-600 text-white text-[16px] font-bold shadow-lg shadow-green-200 hover:scale-105 active:scale-95 transition-all">Continue</button>
                    <button onClick={() => prevStep("preferences")} className="flex items-center gap-2 text-[12px] text-gray-400 font-semibold hover:text-gray-800 transition"><ArrowLeft size={14} /> BACK</button>
                  </div>
                </div>
              )}

              {/* ========================================
                  ONBOARDING STEP 11: COOKING PREFERENCES
                  Multi-section questionnaire:
                  1. Preferred Cuisines (10 options with flags)
                  2. Additional Health Goals (12 optional goals)
                  3. Max Cooking Time (Quick/Moderate/Unlimited)
                  4. Kitchen Setup (Air fryer/Rice cooker/Full kitchen)
                  5. Heavy Meal Timing (Breakfast/Lunch/Dinner)
                  6. Cooking Frequency (2-week/1-week/batch/everyday)
                  7. Cooking Days Selection (with Veg/Non-veg toggle)
                  8. Weekly Budget Slider
                  ======================================== */}
              {step === "cooking" && (
                <div className="space-y-10">
                  <div className="text-center">
                    <div className="text-[13px] font-bold text-green-600 uppercase tracking-widest mb-1">Step 11</div>
                    <h2 className="text-2xl font-black text-stone-800">Cooking Preferences 👨‍🍳</h2>
                    <p className="text-[13px] text-gray-500 mt-2">Tell us about your cooking style and preferences</p>
                  </div>

                  {/* Progress Summary Card */}
                  {(cuisines.length > 0 || healthGoals.length > 0 || cookingTime || kitchenSetup || heavyMeal || cookingFrequency || cookingDays.length > 0) && (
                    <div className="max-w-4xl mx-auto bg-gradient-to-r from-green-50 via-emerald-50 to-teal-50 border-2 border-green-200 rounded-2xl p-6 shadow-sm">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="text-2xl">✨</div>
                        <div>
                          <h3 className="text-[15px] font-bold text-green-800">Your Selections</h3>
                          <p className="text-[11px] text-green-600">
                            {(() => {
                              const filled = [
                                cuisines.length > 0,
                                cookingTime,
                                kitchenSetup,
                                heavyMeal,
                                cookingFrequency
                              ].filter(Boolean).length;
                              return `${filled}/5 required fields completed`;
                            })()}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-[12px]">
                        {cuisines.length > 0 && (
                          <div className="bg-white rounded-lg p-3 border border-green-200">
                            <div className="font-semibold text-gray-700 mb-1">🌍 Cuisines</div>
                            <div className="text-green-600 font-bold">{cuisines.length} selected</div>
                          </div>
                        )}
                        {healthGoals.length > 0 && (
                          <div className="bg-white rounded-lg p-3 border border-purple-200">
                            <div className="font-semibold text-gray-700 mb-1">💪 Health Goals</div>
                            <div className="text-purple-600 font-bold">{healthGoals.length} goals</div>
                          </div>
                        )}
                        {cookingTime && (
                          <div className="bg-white rounded-lg p-3 border border-blue-200">
                            <div className="font-semibold text-gray-700 mb-1">⏱️ Time</div>
                            <div className="text-blue-600 font-bold">{cookingTime === '15-30' ? '15-30 min' : cookingTime === '45-60' ? '45-60 min' : 'Unlimited'}</div>
                          </div>
                        )}
                        {kitchenSetup && (
                          <div className="bg-white rounded-lg p-3 border border-red-200">
                            <div className="font-semibold text-gray-700 mb-1">🍳 Setup</div>
                            <div className="text-red-600 font-bold capitalize">{kitchenSetup.replace('-', ' ')}</div>
                          </div>
                        )}
                        {heavyMeal && (
                          <div className="bg-white rounded-lg p-3 border border-amber-200">
                            <div className="font-semibold text-gray-700 mb-1">🍽️ Heavy Meal</div>
                            <div className="text-amber-600 font-bold capitalize">{heavyMeal}</div>
                          </div>
                        )}
                        {cookingFrequency && (
                          <div className="bg-white rounded-lg p-3 border border-teal-200">
                            <div className="font-semibold text-gray-700 mb-1">📅 Frequency</div>
                            <div className="text-teal-600 font-bold">
                              {cookingFrequency === 'daily-3' ? '3×/day' :
                                cookingFrequency === 'daily-1' ? '1×/day' :
                                  cookingFrequency === '5-week' ? '5×/week' :
                                    cookingFrequency === '3-week' ? '3×/week' :
                                      cookingFrequency === '2-week' ? '2×/week' : '1×/week'}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="max-w-5xl mx-auto space-y-10">
                    {/* Preferred Cuisines */}
                    <div className="space-y-4 bg-white p-6 rounded-2xl border-2 border-blue-100 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl">🌍</div>
                          <div>
                            <h3 className="text-[17px] font-bold text-gray-800">Preferred Cuisines</h3>
                            <p className="text-[11px] text-gray-500">Select cuisines you'd like to explore (required)</p>
                          </div>
                        </div>
                        {cuisines.length > 0 && (
                          <div className="flex items-center gap-2">
                            <span className="text-[12px] font-semibold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full">
                              {cuisines.length} selected
                            </span>
                            <button
                              onClick={() => setCuisines([])}
                              className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold hover:underline"
                            >
                              Clear
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        {[
                          { name: "Indian", flag: "https://img.freepik.com/free-vector/illustration-india-flag_53876-27130.jpg?semt=ais_hybrid&w=740&q=80" },
                          { name: "Chinese", flag: "https://img.freepik.com/free-vector/illustration-china-flag_53876-27015.jpg?semt=ais_hybrid&w=740&q=80" },
                          { name: "Italian", flag: "https://flagemoji.net/img/flags/italy-flag.png" },
                          { name: "Japanese", flag: "https://flagpedia.net/data/flags/w580/jp.png" },
                          { name: "Mexican", flag: "https://flagpedia.net/data/flags/w580/mx.png" },
                          { name: "Thai", flag: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRBExTn0QOmHuw8S1qxyfnG54Tg6Lmzqqinw&s" },
                          { name: "Korean", flag: "https://openmoji.org/php/download_asset.php?type=emoji&emoji_hexcode=1F1F0-1F1F7&emoji_variant=color" },
                          { name: "Mediterranean", flag: "https://img.freepik.com/free-vector/illustration-greece-flag_53876-27105.jpg?semt=ais_hybrid&w=740&q=80" },
                          { name: "American", flag: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9DMNTPDfZu9sDvTYHXmKf4tqe68I4ZHON6A&s" },
                          { name: "French", flag: "https://flagpedia.net/data/flags/w580/fr.png" }
                        ].map(cuisine => (
                          <button
                            key={cuisine.name}
                            onClick={() => toggleCuisine(cuisine.name)}
                            className={`p-3 border-2 rounded-xl transition-all hover:scale-105 ${cuisines.includes(cuisine.name)
                              ? "border-blue-400 bg-gradient-to-br from-blue-50 to-blue-100 shadow-md"
                              : "border-gray-200 hover:border-blue-200 bg-white hover:shadow-sm"
                              }`}
                          >
                            <img src={cuisine.flag} alt={cuisine.name} className="w-full h-12 object-cover rounded-lg mb-2" />
                            <div className={`text-[12px] font-semibold ${cuisines.includes(cuisine.name) ? 'text-blue-700' : 'text-gray-700'}`}>
                              {cuisines.includes(cuisine.name) ? '✓ ' : ''}{cuisine.name}
                            </div>
                          </button>
                        ))}
                      </div>
                      {cuisines.length === 0 && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-center">
                          <span className="text-[12px] text-amber-700 font-medium">⚠️ Please select at least one cuisine to continue</span>
                        </div>
                      )}
                    </div>

                    {/* Health Goals */}
                    <div className="space-y-4 bg-white p-6 rounded-2xl border-2 border-purple-100 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-xl">💪</div>
                          <div>
                            <h3 className="text-[17px] font-bold text-gray-800">Additional Health Goals</h3>
                            <p className="text-[11px] text-gray-500">Optional - Select any health goals you'd like to focus on</p>
                          </div>
                        </div>
                        {healthGoals.length > 0 && (
                          <div className="flex items-center gap-2">
                            <span className="text-[12px] font-semibold text-purple-600 bg-purple-50 px-3 py-1.5 rounded-full">
                              {healthGoals.length} selected
                            </span>
                            <button
                              onClick={() => setHealthGoals([])}
                              className="text-[11px] text-purple-600 hover:text-purple-800 font-semibold hover:underline"
                            >
                              Clear
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                          { name: "Muscle Gain", emoji: "💪" },
                          { name: "Heart Health", emoji: "❤️" },
                          { name: "Brain Health", emoji: "🧠" },
                          { name: "Hair Fall Control", emoji: "💇" },
                          { name: "Sugar Control", emoji: "🩸" },
                          { name: "Bone Health", emoji: "🦴" },
                          { name: "Eye Health", emoji: "👁️" },
                          { name: "Immunity Boost", emoji: "🛡️" },
                          { name: "Better Sleep", emoji: "😴" },
                          { name: "Skin Health", emoji: "✨" },
                          { name: "Energy Boost", emoji: "⚡" },
                          { name: "Stress Relief", emoji: "🧘" }
                        ].map(goal => (
                          <button
                            key={goal.name}
                            onClick={() => toggleHealthGoal(goal.name)}
                            className={`p-4 border-2 rounded-xl transition-all hover:scale-105 ${healthGoals.includes(goal.name)
                              ? "border-purple-400 bg-gradient-to-br from-purple-50 to-purple-100 shadow-md"
                              : "border-gray-200 hover:border-purple-200 bg-white hover:shadow-sm"
                              }`}
                          >
                            <div className="text-2xl mb-1">{goal.emoji}</div>
                            <div className={`text-[11px] font-semibold ${healthGoals.includes(goal.name) ? 'text-purple-700' : 'text-gray-700'}`}>
                              {healthGoals.includes(goal.name) ? '✓ ' : ''}{goal.name}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Max Cooking Time */}
                    <div className="space-y-4 bg-white p-6 rounded-2xl border-2 border-green-100 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-xl">⏱️</div>
                        <div>
                          <h3 className="text-[17px] font-bold text-gray-800">Max Cooking Time Per Meal</h3>
                          <p className="text-[11px] text-gray-500">How much time can you dedicate to cooking? (required)</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button
                          onClick={() => setCookingTime("15-30")}
                          className={`p-6 border-2 rounded-xl transition-all hover:scale-105 group ${cookingTime === "15-30"
                            ? "border-green-400 bg-gradient-to-br from-green-50 to-emerald-50 shadow-lg"
                            : "border-gray-200 hover:border-green-200 bg-white hover:shadow-md"
                            }`}
                        >
                          <div className={`text-3xl mb-3 transition-all ${cookingTime === "15-30" ? 'scale-110' : 'group-hover:scale-110'}`}>⚡</div>
                          <div className={`font-bold text-[15px] mb-1 ${cookingTime === "15-30" ? 'text-green-700' : 'text-gray-800'}`}>
                            {cookingTime === "15-30" ? '✓ ' : ''}15-30 mins
                          </div>
                          <div className="text-[11px] text-gray-600">Quick & Easy</div>
                        </button>

                        <button
                          onClick={() => setCookingTime("45-60")}
                          className={`p-6 border-2 rounded-xl transition-all hover:scale-105 group ${cookingTime === "45-60"
                            ? "border-blue-400 bg-gradient-to-br from-blue-50 to-cyan-50 shadow-lg"
                            : "border-gray-200 hover:border-blue-200 bg-white hover:shadow-md"
                            }`}
                        >
                          <div className={`text-3xl mb-3 transition-all ${cookingTime === "45-60" ? 'scale-110' : 'group-hover:scale-110'}`}>🕐</div>
                          <div className={`font-bold text-[15px] mb-1 ${cookingTime === "45-60" ? 'text-blue-700' : 'text-gray-800'}`}>
                            {cookingTime === "45-60" ? '✓ ' : ''}45-60 mins
                          </div>
                          <div className="text-[11px] text-gray-600">Moderate Time</div>
                        </button>

                        <button
                          onClick={() => setCookingTime("unlimited")}
                          className={`p-6 border-2 rounded-xl transition-all hover:scale-105 group ${cookingTime === "unlimited"
                            ? "border-orange-400 bg-gradient-to-br from-orange-50 to-amber-50 shadow-lg"
                            : "border-gray-200 hover:border-orange-200 bg-white hover:shadow-md"
                            }`}
                        >
                          <div className={`text-3xl mb-3 transition-all ${cookingTime === "unlimited" ? 'scale-110' : 'group-hover:scale-110'}`}>❤️</div>
                          <div className={`font-bold text-[15px] mb-1 ${cookingTime === "unlimited" ? 'text-orange-700' : 'text-gray-800'}`}>
                            {cookingTime === "unlimited" ? '✓ ' : ''}I love to cook
                          </div>
                          <div className="text-[11px] text-gray-600">No Time Limit</div>
                        </button>
                      </div>
                      {!cookingTime && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-center">
                          <span className="text-[12px] text-amber-700 font-medium">⚠️ Please select your max cooking time</span>
                        </div>
                      )}
                    </div>

                    {/* Kitchen Setup & Heavy Meal - Combined Row */}
                    <div className="grid md:grid-cols-2 gap-8">
                      {/* Kitchen Setup */}
                      <div className="space-y-4 bg-white p-6 rounded-2xl border-2 border-red-100 shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-xl">🍳</div>
                          <div>
                            <h3 className="text-[17px] font-bold text-gray-800">Kitchen Setup</h3>
                            <p className="text-[11px] text-gray-500">What equipment do you have? (required)</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <button
                            onClick={() => setKitchenSetup("air-fryer")}
                            className={`w-full p-4 border-2 rounded-xl transition-all hover:scale-105 text-left ${kitchenSetup === "air-fryer"
                              ? "border-red-400 bg-gradient-to-r from-red-50 to-orange-50 shadow-md"
                              : "border-gray-200 hover:border-red-200 bg-white"
                              }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`text-2xl transition-all ${kitchenSetup === "air-fryer" ? 'scale-110' : ''}`}>🔥</div>
                              <div className="flex-1">
                                <div className={`font-semibold text-[14px] ${kitchenSetup === "air-fryer" ? 'text-red-700' : 'text-gray-800'}`}>
                                  Air Fryer Chef
                                </div>
                                <div className="text-[10px] text-gray-600">Modern & Fast</div>
                              </div>
                              {kitchenSetup === "air-fryer" && <div className="text-red-600 font-bold">✓</div>}
                            </div>
                          </button>

                          <button
                            onClick={() => setKitchenSetup("rice-cooker")}
                            className={`w-full p-4 border-2 rounded-xl transition-all hover:scale-105 text-left ${kitchenSetup === "rice-cooker"
                              ? "border-yellow-400 bg-gradient-to-r from-yellow-50 to-amber-50 shadow-md"
                              : "border-gray-200 hover:border-yellow-200 bg-white"
                              }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`text-2xl transition-all ${kitchenSetup === "rice-cooker" ? 'scale-110' : ''}`}>🍚</div>
                              <div className="flex-1">
                                <div className={`font-semibold text-[14px] ${kitchenSetup === "rice-cooker" ? 'text-yellow-700' : 'text-gray-800'}`}>
                                  Simple Setup
                                </div>
                                <div className="text-[10px] text-gray-600">Basic Equipment</div>
                              </div>
                              {kitchenSetup === "rice-cooker" && <div className="text-yellow-600 font-bold">✓</div>}
                            </div>
                          </button>

                          <button
                            onClick={() => setKitchenSetup("full-kitchen")}
                            className={`w-full p-4 border-2 rounded-xl transition-all hover:scale-105 text-left ${kitchenSetup === "full-kitchen"
                              ? "border-emerald-400 bg-gradient-to-r from-emerald-50 to-teal-50 shadow-md"
                              : "border-gray-200 hover:border-emerald-200 bg-white"
                              }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`text-2xl transition-all ${kitchenSetup === "full-kitchen" ? 'scale-110' : ''}`}>🍳</div>
                              <div className="flex-1">
                                <div className={`font-semibold text-[14px] ${kitchenSetup === "full-kitchen" ? 'text-emerald-700' : 'text-gray-800'}`}>
                                  Full Kitchen
                                </div>
                                <div className="text-[10px] text-gray-600">All Equipment</div>
                              </div>
                              {kitchenSetup === "full-kitchen" && <div className="text-emerald-600 font-bold">✓</div>}
                            </div>
                          </button>
                        </div>
                        {!kitchenSetup && (
                          <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-center">
                            <span className="text-[11px] text-amber-700 font-medium">⚠️ Required</span>
                          </div>
                        )}
                      </div>

                      {/* Heavy Meal Timing */}
                      <div className="space-y-4 bg-white p-6 rounded-2xl border-2 border-amber-100 shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center text-xl">🍽️</div>
                          <div>
                            <h3 className="text-[17px] font-bold text-gray-800">Heavy Meal Timing</h3>
                            <p className="text-[11px] text-gray-500">When do you prefer your main meal? (required)</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <button
                            onClick={() => setHeavyMeal("breakfast")}
                            className={`w-full p-4 border-2 rounded-xl transition-all hover:scale-105 text-left ${heavyMeal === "breakfast"
                              ? "border-amber-400 bg-gradient-to-r from-amber-50 to-yellow-50 shadow-md"
                              : "border-gray-200 hover:border-amber-200 bg-white"
                              }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`text-2xl transition-all ${heavyMeal === "breakfast" ? 'scale-110' : ''}`}>🌅</div>
                              <div className="flex-1">
                                <div className={`font-semibold text-[14px] ${heavyMeal === "breakfast" ? 'text-amber-700' : 'text-gray-800'}`}>
                                  Breakfast
                                </div>
                                <div className="text-[10px] text-gray-600">Morning fuel</div>
                              </div>
                              {heavyMeal === "breakfast" && <div className="text-amber-600 font-bold">✓</div>}
                            </div>
                          </button>

                          <button
                            onClick={() => setHeavyMeal("lunch")}
                            className={`w-full p-4 border-2 rounded-xl transition-all hover:scale-105 text-left ${heavyMeal === "lunch"
                              ? "border-cyan-400 bg-gradient-to-r from-cyan-50 to-blue-50 shadow-md"
                              : "border-gray-200 hover:border-cyan-200 bg-white"
                              }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`text-2xl transition-all ${heavyMeal === "lunch" ? 'scale-110' : ''}`}>☀️</div>
                              <div className="flex-1">
                                <div className={`font-semibold text-[14px] ${heavyMeal === "lunch" ? 'text-cyan-700' : 'text-gray-800'}`}>
                                  Lunch
                                </div>
                                <div className="text-[10px] text-gray-600">Midday energy</div>
                              </div>
                              {heavyMeal === "lunch" && <div className="text-cyan-600 font-bold">✓</div>}
                            </div>
                          </button>

                          <button
                            onClick={() => setHeavyMeal("dinner")}
                            className={`w-full p-4 border-2 rounded-xl transition-all hover:scale-105 text-left ${heavyMeal === "dinner"
                              ? "border-indigo-400 bg-gradient-to-r from-indigo-50 to-purple-50 shadow-md"
                              : "border-gray-200 hover:border-indigo-200 bg-white"
                              }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`text-2xl transition-all ${heavyMeal === "dinner" ? 'scale-110' : ''}`}>🌙</div>
                              <div className="flex-1">
                                <div className={`font-semibold text-[14px] ${heavyMeal === "dinner" ? 'text-indigo-700' : 'text-gray-800'}`}>
                                  Dinner
                                </div>
                                <div className="text-[10px] text-gray-600">Evening meal</div>
                              </div>
                              {heavyMeal === "dinner" && <div className="text-indigo-600 font-bold">✓</div>}
                            </div>
                          </button>
                        </div>
                        {!heavyMeal && (
                          <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-center">
                            <span className="text-[11px] text-amber-700 font-medium">⚠️ Required</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Cooking Frequency */}
                    <div className="space-y-4 bg-white p-6 rounded-2xl border-2 border-teal-100 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center text-xl">📅</div>
                        <div>
                          <h3 className="text-[17px] font-bold text-gray-800">Cooking Frequency</h3>
                          <p className="text-[11px] text-gray-500">How often do you want to cook? (required)</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {[
                          { value: "daily-3", label: "Daily (3 meals)", icon: "🍳" },
                          { value: "daily-1", label: "Daily (1 meal)", icon: "🥘" },
                          { value: "5-week", label: "5× per week", icon: "📅" },
                          { value: "3-week", label: "3× per week", icon: "📆" },
                          { value: "2-week", label: "2× per week", icon: "🗓️" },
                          { value: "1-week", label: "Once a week", icon: "📋" }
                        ].map(freq => (
                          <button
                            key={freq.value}
                            onClick={() => setCookingFrequency(freq.value)}
                            className={`p-4 border-2 rounded-xl transition-all hover:scale-105 ${cookingFrequency === freq.value
                              ? "border-teal-400 bg-gradient-to-br from-teal-50 to-cyan-50 shadow-md"
                              : "border-gray-200 hover:border-teal-200 bg-white hover:shadow-sm"
                              }`}
                          >
                            <div className={`text-xl mb-2 transition-all ${cookingFrequency === freq.value ? 'scale-110' : ''}`}>{freq.icon}</div>
                            <div className={`text-[12px] font-semibold ${cookingFrequency === freq.value ? 'text-teal-700' : 'text-gray-700'}`}>
                              {cookingFrequency === freq.value ? '✓ ' : ''}{freq.label}
                            </div>
                          </button>
                        ))}
                      </div>
                      {!cookingFrequency && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-center">
                          <span className="text-[12px] text-amber-700 font-medium">⚠️ Please select your cooking frequency</span>
                        </div>
                      )}
                    </div>

                    {/* Cooking Days */}
                    <div className="space-y-4 bg-gradient-to-br from-gray-50 via-slate-50 to-gray-50 p-6 rounded-2xl border-2 border-gray-200 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-xl">📆</div>
                          <div>
                            <h3 className="text-[17px] font-bold text-gray-800">Weekly Meal Preferences</h3>
                            <p className="text-[11px] text-gray-500">
                              Select days and choose veg 🥬 or non-veg 🍖 for each <span className="text-gray-400">(optional)</span>
                            </p>
                          </div>
                        </div>
                        {cookingDays.length > 0 && (
                          <button
                            onClick={() => setCookingDays([])}
                            className="px-3 py-1.5 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg text-[11px] font-semibold transition-all hover:scale-105"
                          >
                            Clear All ({cookingDays.length})
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-7 gap-2">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => {
                          const selected = cookingDays.find(d => d.day === day);
                          return (
                            <div key={day} className="flex flex-col gap-1">
                              <button
                                onClick={() => toggleCookingDay(day)}
                                className={`p-3 border-2 rounded-xl transition-all hover:scale-105 ${selected
                                  ? selected.type === 'veg'
                                    ? "border-green-400 bg-green-50 shadow-sm"
                                    : "border-orange-400 bg-orange-50 shadow-sm"
                                  : "border-gray-300 bg-white hover:border-gray-400"
                                  }`}
                              >
                                <div className="text-[10px] font-bold text-gray-700 mb-1">{day}</div>
                                {selected && (
                                  <div className="text-xl">
                                    {selected.type === 'veg' ? '🥬' : '🍖'}
                                  </div>
                                )}
                              </button>
                              {selected && (
                                <button
                                  onClick={() => removeCookingDay(day)}
                                  className="text-[10px] text-red-600 hover:text-red-800 font-semibold"
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <div className="text-[11px] text-gray-600 bg-white p-3 rounded-lg">
                        💡 Click to select a day, click again to toggle between veg/non-veg, click ✕ to remove
                      </div>
                    </div>

                    {/* Weekly Budget */}
                    <div className="space-y-4 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8 rounded-2xl border-2 border-blue-200 shadow-md">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center text-2xl">💰</div>
                        <div>
                          <h3 className="text-[18px] font-bold text-gray-800">Weekly Budget</h3>
                          <p className="text-[12px] text-gray-500">Set your weekly meal budget</p>
                        </div>
                      </div>
                      <div className="bg-white/80 backdrop-blur-sm p-6 rounded-xl border border-blue-100 text-center shadow-sm">
                        <div className="text-5xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                          ₹{weeklyBudget}
                        </div>
                        <div className="text-[13px] text-gray-600 font-medium">
                          ≈ ₹{Math.round(weeklyBudget / 21)} per meal <span className="text-gray-400">(3 meals × 7 days)</span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <input
                          type="range"
                          min="500"
                          max="5000"
                          step="100"
                          value={weeklyBudget}
                          onChange={(e) => setWeeklyBudget(parseInt(e.target.value))}
                          className="w-full h-4 rounded-lg appearance-none cursor-pointer transition-all hover:h-5"
                          style={{
                            background: `linear-gradient(to right, rgb(59, 130, 246) 0%, rgb(99, 102, 241) ${((weeklyBudget - 500) / 4500) * 100}%, rgb(209, 213, 219) ${((weeklyBudget - 500) / 4500) * 100}%, rgb(209, 213, 219) 100%)`
                          }}
                        />
                        <div className="flex justify-between text-[12px] text-gray-600 font-semibold px-1">
                          <div className="flex flex-col items-start">
                            <span className="text-gray-800">₹500</span>
                            <span className="text-[10px] text-gray-500">Budget</span>
                          </div>
                          <div className="flex flex-col items-center">
                            <span className="text-gray-800">₹2750</span>
                            <span className="text-[10px] text-gray-500">Comfortable</span>
                          </div>
                          <div className="flex flex-col items-end">
                            <span className="text-gray-800">₹5000</span>
                            <span className="text-[10px] text-gray-500">Premium</span>
                          </div>
                        </div>
                      </div>
                      <div className="bg-blue-100/50 rounded-lg p-3 text-center border border-blue-200">
                        <div className="text-[11px] text-blue-800 font-medium">
                          💡 Your meal plans will be optimized for your budget
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-6 pt-6">
                    <button
                      onClick={() => {
                        if (cuisines.length === 0) {
                          alert("⚠️ Please select at least one cuisine to continue.");
                          return;
                        }
                        if (!cookingTime) {
                          alert("⚠️ Please select your max cooking time to continue.");
                          return;
                        }
                        if (!kitchenSetup) {
                          alert("⚠️ Please select your kitchen setup to continue.");
                          return;
                        }
                        if (!heavyMeal) {
                          alert("⚠️ Please select when you prefer your heavy meal.");
                          return;
                        }
                        if (!cookingFrequency) {
                          alert("⚠️ Please select your cooking frequency.");
                          return;
                        }
                        nextStep("cooking");
                      }}
                      className="h-14 px-16 rounded-xl bg-green-600 text-white text-[16px] font-bold shadow-lg shadow-green-200 hover:scale-105 active:scale-95 transition-all"
                    >
                      Complete Setup
                    </button>
                    <button onClick={() => prevStep("cooking")} className="flex items-center gap-2 text-[12px] text-gray-400 font-semibold hover:text-gray-800 transition"><ArrowLeft size={14} /> BACK</button>
                  </div>
                </div>
              )}
            </SurfaceCard>
          </div>
        )}

        {/* ========================================
            FINAL DASHBOARD - Onboarding Complete
            
            Displays personalized meal plan based on all collected data.
            
            Dashboard Sections:
            1. Header with Edit Preferences, Regenerate buttons
            2. Streak & Best Streak tracking badges
            3. Key Metrics Cards:
               - Daily calorie target (calculated from TDEE)
               - Daily protein goal
               - Weight goal summary
               - Current BMI status
            4. Health Goals Tags (from step 11)
            5. Preferences Update Banner
            6. Weekly Combo Savings Banner
            7. Meal Plan Grid (Day 1-7 with breakfast/lunch/dinner)
            8. Weekly Meal Kit Recommendations
            
            Note: All values are computed from onboarding state
            ======================================== */}
        {step === "dashboard" && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-red-100 text-red-500 flex items-center justify-center"><UtensilsCrossed size={28} /></div>
                <div className="space-y-1">
                  <h1 className="text-3xl font-black text-black/90 drop-shadow-sm">Your Meal Plan</h1>
                  <p className="text-[12px] text-black/60 font-bold tracking-wide uppercase">Personalized nutrition, powered by AI</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setStep("country")}
                  className="h-10 px-5 rounded-xl af-glass border-stone-200/50 text-[12px] font-black text-stone-600 hover:bg-white/40 transition-all flex items-center gap-2 af-hover-lift"
                >
                  Edit Preferences
                </button>
                <button
                  onClick={() => {
                    if (confirm('⚠️ Are you sure you want to start fresh? This will clear all your preferences and you will go through onboarding again.')) {
                      const currentUserEmail = localStorage.getItem('anyfeast_currentUser');

                      if (currentUserEmail) {
                        // Clear only onboarding data, preserve user account and session
                        const onboardingKeys = [
                          'onboarding_step', 'onboarding_country', 'onboarding_gender',
                          'onboarding_day', 'onboarding_month', 'onboarding_year',
                          'onboarding_height', 'onboarding_weight', 'onboarding_unitSystem',
                          'onboarding_goal', 'onboarding_targetWeight', 'onboarding_pace',
                          'onboarding_activity', 'onboarding_selectedActivities', 'onboarding_dietType',
                          'onboarding_allergies', 'onboarding_dislikes', 'onboarding_cuisines',
                          'onboarding_healthGoals', 'onboarding_cookingTime', 'onboarding_kitchenSetup',
                          'onboarding_heavyMeal', 'onboarding_cookingFrequency', 'onboarding_cookingDays',
                          'onboarding_weeklyBudget'
                        ];

                        onboardingKeys.forEach(key => localStorage.removeItem(key));

                        // Clear user's onboarding data in database
                        const storedUsers = JSON.parse(localStorage.getItem('anyfeast_users') || '{}');
                        if (storedUsers[currentUserEmail]) {
                          storedUsers[currentUserEmail].onboardingData = {};
                          localStorage.setItem('anyfeast_users', JSON.stringify(storedUsers));
                        }

                        // Reload page to reset state
                        window.location.reload();
                      }
                    }
                  }}
                  className="h-10 px-4 rounded-xl border border-red-200 text-[12px] font-bold text-red-600 hover:bg-red-50 transition flex items-center gap-2"
                >
                  Start Fresh
                </button>
                <button className="h-10 px-6 rounded-xl bg-emerald-500 text-white text-[12px] font-black shadow-xl shadow-emerald-200 flex items-center gap-2 af-hover-lift transition-all hover:bg-emerald-600 af-glow-emerald">Regenerate</button>
                <div className="h-11 px-5 rounded-xl af-mesh-gradient-orange text-white flex items-center gap-3 shadow-xl shadow-orange-100 af-hover-lift transition-all">
                  <Zap size={20} fill="currentColor" className="animate-pulse" />
                  <div className="text-left leading-none">
                    <div className="text-[18px] font-black tracking-tighter">{dayStreak || 0}</div>
                    <div className="text-[9px] font-black uppercase opacity-90">Day Streak</div>
                  </div>
                </div>
                <div className="h-11 px-4 rounded-xl bg-yellow-400/20 text-yellow-700 flex items-center gap-2 border border-yellow-400/30">
                  <Award size={18} /> <span className="text-[12px] font-black">Best: {bestStreak || 0}</span>
                </div>
                {lastLoginDate && (
                  <div className="hidden md:flex flex-col items-end justify-center px-4 py-1.5 rounded-xl bg-black/5 border border-black/5 text-[10px] text-stone-600 font-black leading-tight">
                    <span className="opacity-70">LAST SEEN</span>
                    <span className="text-stone-800">{lastLoginDate}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-6">
              {[
                { label: "Daily Target", val: Math.round(dailyCalories).toString(), unit: "kcal/day", color: "text-blue-600" },
                { label: "Protein", val: `${dailyProtein}g`, unit: "grams/day", color: "text-emerald-600" },
                { label: "Goal", val: goalText, unit: weightRangeText, color: "text-purple-600" },
                { label: "BMI", val: bmi, unit: bmiStatus, color: "text-orange-600" }
              ].map(s => (
                <div
                  key={s.label}
                  className={`p-6 rounded-3xl af-glass border border-white/60 shadow-premium transition-all af-hover-lift-premium group space-y-2 animate-float`}
                  style={{ animationDelay: `${steps.indexOf(step as Step) * 0.1}s` }}
                >
                  <div className="text-[11px] font-black text-black/60 uppercase tracking-widest group-hover:text-black/80 transition-colors">{s.label}</div>
                  <div className={`text-3xl font-black ${s.color} drop-shadow-sm`}>{s.val}</div>
                  <div className="text-[11px] text-black/50 font-bold">{s.unit}</div>
                </div>
              ))}
            </div>

            {/* Health Goals & Preferences Summary */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Health Goals */}
              {healthGoals.length > 0 && (
                <div className="p-6 rounded-3xl af-glass border border-white/40 shadow-premium space-y-4">
                  <div className="flex items-center gap-2 text-[12px] font-black text-black/90 uppercase tracking-tighter">
                    <Target size={16} className="text-red-500 animate-pulse" /> Health Goals
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {healthGoals.map(g => (
                      <span key={g} className="px-4 py-2 rounded-xl bg-blue-500/10 text-blue-700 text-[11px] font-bold border border-blue-200/50 backdrop-blur-sm shadow-sm hover:scale-105 transition-all">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Dietary Preferences */}
              <div className="p-6 rounded-3xl af-glass border border-white/60 shadow-premium space-y-4">
                <div className="flex items-center gap-2 text-[12px] font-black text-black/90 uppercase tracking-tighter">
                  <UtensilsCrossed size={16} className="text-green-700" /> Preferences
                </div>
                <div className="space-y-2">
                  {dietType && (
                    <div className="text-[13px]">
                      <span className="text-gray-600">Diet:</span>
                      <span className="font-bold text-gray-800 ml-2 capitalize">{dietType.replace('-', ' ')}</span>
                    </div>
                  )}
                  {cuisines.length > 0 && (
                    <div className="text-[13px]">
                      <span className="text-gray-600">Cuisines:</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {cuisines.slice(0, 5).map(c => (
                          <span key={c} className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 text-[10px] font-bold border border-purple-100">
                            {c}
                          </span>
                        ))}
                        {cuisines.length > 5 && (
                          <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold">
                            +{cuisines.length - 5} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  {allergies.length > 0 && (
                    <div className="text-[13px]">
                      <span className="text-gray-600">Allergies:</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {allergies.map(a => (
                          <span key={a} className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-[10px] font-bold border border-red-100">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Cooking Preferences Summary */}
            {(cookingTime || cookingFrequency || kitchenSetup) && (
              <div className="p-6 rounded-3xl bg-white border border-black/5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-[12px] font-black text-black/90 uppercase tracking-tighter">
                  <Utensils size={16} className="text-orange-600" />
                  Cooking Preferences
                </div>
                <div className="grid md:grid-cols-3 gap-4 text-[13px]">
                  {cookingTime && (
                    <div>
                      <span className="text-black/60 font-bold block mb-1">Max Time:</span>
                      <span className="font-black text-black/90 capitalize text-sm">
                        {cookingTime === '15-30' ? '15-30 mins' : cookingTime === '45-60' ? '45-60 mins' : 'Unlimited'}
                      </span>
                    </div>
                  )}
                  {cookingFrequency && (
                    <div>
                      <span className="text-black/60 font-bold block mb-1">Frequency:</span>
                      <span className="font-black text-black/90 capitalize text-sm">
                        {cookingFrequency === 'daily-3' ? 'Daily (3 meals)' :
                          cookingFrequency === 'daily-1' ? 'Daily (1 meal)' :
                            cookingFrequency.replace('-', ' per ')}
                      </span>
                    </div>
                  )}
                  {kitchenSetup && (
                    <div>
                      <span className="text-black/60 font-bold block mb-1">Kitchen:</span>
                      <span className="font-black text-black/90 capitalize text-sm">
                        {kitchenSetup.replace('-', ' ')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="h-16 rounded-3xl bg-orange-400 text-white flex items-center justify-between px-8 shadow-xl shadow-orange-200 relative overflow-hidden af-glow-red">
              <div className="flex items-center gap-4 relative z-10">
                <Zap size={24} className="animate-pulse" />
                <div className="text-[15px] font-bold">Preferences Updated! <span className="text-white/90 font-medium ml-2">Auto-regenerating your meal plan...</span></div>
              </div>
              <button className="text-white/70 hover:text-white transition z-10">×</button>
              <div className="absolute right-0 top-0 bottom-0 w-64 bg-white/10 skew-x-30 translate-x-32" />
            </div>

            <div className="h-24 rounded-3xl bg-emerald-500 text-white flex items-center justify-between px-8 shadow-xl shadow-emerald-100">
              <div className="flex items-center gap-6">
                <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center"><Activity size={24} /></div>
                <div>
                  <div className="text-[12px] font-black text-white uppercase tracking-wider">Weekly Budget Tracking</div>
                  <div className="text-2xl font-black">{currencySymbol}{weeklyBudget} <span className="text-[12px] font-bold text-white/90 ml-2">≈ {currencySymbol}{Math.round(weeklyBudget / 21)} per meal</span></div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-black text-white uppercase tracking-wider">Activity Level</div>
                <div className="text-[14px] font-black capitalize">{activity || 'Not Set'}</div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Render Badge Unlocks */}
      <BadgeUnlock badge={unlockedBadge} onClose={() => setUnlockedBadge(null)} />
      <BadgeUnlock badge={milestoneBadge} onClose={() => setMilestoneBadge(null)} />

      {/* Confetti Animation */}
      <Confetti active={showConfetti} />
    </div>
  );
}
