
# Intention Architect: Master Architectural Specification

This document serves as the technical and conceptual blueprint for the Intention Architect platform. Use this as a reference to restore, edit, or scale features.

---

## 1. Core Philosophy: The Triad of Alignment
The application is built on three pillars of human performance:
- **Protocol (Action):** The kinetic execution of daily habits.
- **Emotion (Vibration):** The internal state during execution.
- **Identity (Mindset):** The linguistic shift from 'Scarcity' to 'Future Self Abundance'.

---

## 2. Visual & Design Standards

### Color Palette (Light Mode)
- **Primary Sage (#F8F9F8):** Main backgrounds.
- **Secondary Sage (#D1DCCF):** Borders and UI dividers.
- **Accent Sage (#889689):** Primary action color and icons.
- **Deep Coral (#E28B85):** High Impact indicators.
- **Accent Gold (#D4AF37):** Visionary elements.

### Color Palette (Dark Mode Refinement)
- **Architectural Black (#121412):** Global background.
- **Deep Stone (#1C1E1C):** Card backgrounds.
- **Midnight Gold (#0D0C0A):** Specialized Future Self Tracker background.
- **Text Light (#E5E7E5):** Primary text.
- **Sage Glow (#889689):** Interactive accents.

### Iconography Protocol
- **Component:** Always use `<MinimalIcon />`.
- **Styling:** Stroke width must be set to `1.2`.
- **Mapping:** Icons must be mapped via string keys in `MinimalIcon.tsx`.

---

## 3. Feature Ledger

### A. Dashboard & Analytics
- **Strategic Intervention Center:** AI qualitative insights and visual RAG feedback.
- **Coherence Display:** Master synchronization metric based on weighted Protocol/Emotion/Identity math.

### B. Professional Empire Portfolio
- **Asset Calibration:** Manual and automated tracking for high-performance professional entities.

### C. Identity Architect (Future Self Tracker)
- **Protocol Pipeline:** Bi-directional sync between visionary goals and kinetic protocols.
- **Stark Gold Aesthetic:** Glowing borders and radiant animations distinguishing the "Higher Self" layer.

---

## 4. Technical Integration Patterns

### AI Services (`geminiService.ts`)
- **Strategic Gap Auditor:** Specialized schema for structured JSON risk reports.

### Coherence Engine (`coherenceEngine.ts`)
- **Calculations:** Proprietary logic for Protocol, Vibration, and Language shifts.
- **Stagnancy Logic:** Automatic transition to Deep Coral (#E28B85) for goals untouched for 7 days.
