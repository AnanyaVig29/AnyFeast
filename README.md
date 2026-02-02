# AnyFeast — World Flavours • Kitchen Convenience

AnyFeast is a premium, high-fidelity culinary orchestration platform designed to bridge the gap between global recipe inspiration and local kitchen reality. This repository contains the **Onboarding Engine** and **Personalized Dashboard**, built as a high-performance, client-side React 19 application.

## 🌟 The AnyFeast Motive
The modern home cook faces significant "planning friction"—deciding what to cook, checking dietary alignments, and managing kitchen logistics. AnyFeast's motive is to eliminate this friction through:
- **Deep Personalization**: Moving beyond simple filters to a holistic "Digital Culinary Twin."
- **Seamless Transition**: Guiding users from high-level health goals to actionable daily kitchen tasks.
- **Seamless Aesthetic**: Using a "Simple & Subtle" design language to provide a calm, premium environment for meal orchestration.

## �️ Cutting-Edge Technology Stack

### Core Architecture
- **React 19**: Leveraging the newest concurrent rendering features and optimized hook patterns.
- **TypeScript (Strict)**: Ensures complete type safety across complex onboarding state machines.
- **Vite 7**: Providing the fastest possible developer experience and highly optimized production bundles.

### Design & UX
- **Tailwind CSS 4**: Utilizing the latest iteration of utility-first styling for a custom, zero-bloat design system.
- **Framer Motion**: Powering orchestrated entrance animations, SVG maze paths, and state transitions.
- **High-Fidelity UI**: A curated 14-component library optimized for performance, supporting **Glassmorphism** (`af-glass`) and **Mesh Gradients** (`af-mesh-gradient`).
- **Lucide React**: Premium, consistent iconography throughout the workflow.

### State & Routing
- **Wouter**: A minimalist, high-performance router designed for precise, low-overhead navigation.
- **Local Persistence**: A robust `localStorage`-based database structure that ensures user progress is retained across sessions without requiring a backend for this high-fidelity prototype.

## 🎨 The Onboarding Journey
AnyFeast features a sophisticated 11-step architectural flow that transforms raw user data into a personalized culinary dashboard:

1.  **Region & Localization**: Users select their region (India/UK), which instantly recalibrates the entire platform's currency (₹/£), recipe database, and local ingredient pricing.
2.  **Identity Engine**: Gender selection provides the baseline physiological data needed for accurate Basal Metabolic Rate (BMR) calculations.
3.  **Milestone Mapping**: Precise birthday input allows the engine to factor in age-related metabolic shifts.
4.  **Physical Calibration**: Large-scale input for Height and Weight (swappable between Metric/Imperial) featuring a **Live BMI Calculator** that provides immediate health category feedback.
5.  **Aspiration Setting**: Users define their primary objective:
    - **Lose Weight**: Focus on caloric deficit and high-satiety meals.
    - **Maintain Weight**: Focus on nutrient balance and metabolic stability.
    - **Gain Weight**: Focus on muscle-building protein benchmarks and caloric surplus.
6.  **Precision Targets**: Users set a mathematical target weight. The system provides real-time **Goal Alignment Feedback** based on the current BMI.
7.  **Intensity Selection**: A choice of four progress paces (Slow, Moderate, Aggressive, Maximum), mapping out specific weekly weight change predictions (e.g., 0.5kg/week).
8.  **Vitality Pulse**:
    - **Activity Multiplier**: From 'Sedentary' to 'Very Active', affecting the Total Daily Energy Expenditure (TDEE).
    - **Activity Types**: Multi-select preferences for Running, Yoga, Weight Training, and more.
9.  **Dietary Integrity**: Selection of broad dietary archetypes including Vegetarian, Vegan, Keto, Halal, Kosher, Jain, and High-Protein.
10. **Taste Prefabrication**:
    - **Allergy Filter**: Strict exclusion logic for Peanuts, Dairy, Gluten, etc. (with custom input support).
    - **Dislike Logic**: Minimizing ingredients the user simply doesn't enjoy (Broccoli, Onions, etc.).
11. **Kitchen Orchestration**: The final deep-dive into the user's culinary life:
    - **Cuisine Preferences**: Indian, Italian, Japanese, Mexican, etc.
    - **Secondary Health Goals**: Brain health, Skin health, Energy boost, etc.
    - **Operational Constraints**: Max cooking time, kitchen equipment availability (Air Fryer, etc.), and weekly budget limits.

### 🏆 The Result: The Finished Feast
Upon completion, the **Onboarding Engine** unlocks the Personalized Dashboard, featuring:
- **Nutritional Roadmap**: Daily calorie and protein targets.
- **Meal Frequency**: Personalized meal timing recommendations.
- **Maze Visualization**: A high-fidelity SVG walkthrough of the user's completed journey.
- **Achievement Badges**: 11 unique unlocked milestones reflecting the user's commitment.

## 📁 Project Structure
```text
web/
├── src/
│   ├── components/      # Refined UI core (Toast, Card, Footer, etc.)
│   ├── pages/
│   │   ├── anyfeast.tsx  # Core Maze & Dashboard logic
│   │   ├── auth.tsx      # Minimalist, concept-store authentication
│   │   ├── profile.tsx   # Personalized settings & meal preferences
│   │   └── not-found.tsx  # High-fidelity 404 experience
│   ├── data/            # Mock user databases & localized assets
│   ├── App.tsx          # Router orchestration & global providers
│   └── index.css        # Premium design tokens & glassmorphism utilities
├── index.html           # Professional branding & SEO metadata
└── package.json         # Lean, high-performance dependency manifest
```

## 🛠️ Installation & Setup

1. **Clone & Install**:
   ```bash
   npm install
   ```
2. **Dev Mode**:
   ```bash
   npm run dev
   ```
3. **Integrity Check**:
   ```bash
   npm run check
   ```

## 📝 Project Vision
AnyFeast is built for the global citizen who demands both sophistication and simplicity in their daily life. Every pixel and every line of code is optimized to make the kitchen a place of inspiration, not administration.

© 2026 AnyFeast™. All rights reserved.
