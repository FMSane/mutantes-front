# Mutant Detector — DNA Matrix Visualizer & Scanner (Frontend)

Interactive web client built with **Angular 19**, **Server-Side Rendering (SSR)**, and **Tailwind CSS v4** to construct, edit, and validate square DNA matrices ($N \times N$) and test mutant sequence detection against a Spring Boot REST API.

- **Live Application:** [https://mutantes-front.vercel.app](https://mutantes-front.vercel.app) *(update with your Vercel URL)*
- **Backend Repository:** [Parcial-BackEnd-API-Mutantes](https://github.com/FMSane/Parcial-BackEnd-API-Mutantes---Fernanda-Mu-oz---3k9)
- **Live Backend API:** `https://parcial-backend-api-mutantes-fernanda.onrender.com`

## Features

- **Interactive Grid Painter:** Click-and-drag matrix editor supporting nitrogenous bases (`A`, `C`, `G`, `T`) with dynamic row and column resizing.
- **Bidirectional JSON & Plain-Text Sync:** Paste raw JSON payloads (`{"dna": [...]}`) or line-separated strings and see the visual grid update automatically in real time (and vice versa).
- **Live API Integration & Simulation Mode:** Connects to the deployed Spring Boot backend (`POST /mutant` and `GET /stats`), handling HTTP `200 OK` (mutant) and `403 Forbidden` (non-mutant / invalid format) responses, plus a built-in client-side simulation mode.
- **Real-Time Statistics Header:** Displays total human samples, mutant samples, and mutant-to-human ratio with manual refresh support.
- **Automatic Language Detection (`EN` / `ES`):** Detects browser/OS language preferences on initial load (SSR + client hydration) and includes a manual language switcher persisted via cookies.

## Tech Stack

- **Framework:** Angular 19 (Standalone Components, Signals, SSR)
- **Styling:** Tailwind CSS v4
- **Language:** TypeScript

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/FMSane/mutantes-front.git](https://github.com/FMSane/mutantes-front.git)
   cd mutantes-front

2. **Install dependencies::**
   ```bash
   npm install

3. **Run the development server:**
   ```bash
   npm start
   ```

   Navigate to http://localhost:4200/ in your browser.

4. **Build for production:**
   ```bash
   npm run build