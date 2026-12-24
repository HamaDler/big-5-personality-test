# Big Five Personality Test

A free Big Five personality test that runs entirely in the browser. It uses the published **IPIP-NEO-120** questionnaire and compares your answers with those of 410,376 other people.

![Big Five Test](https://img.shields.io/badge/IPIP--NEO--120-Public%20Domain-green)
![React](https://img.shields.io/badge/React-18.3-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4)
![License](https://img.shields.io/badge/License-MIT-yellow)

## ✨ Features

### Assessment

- **The published IPIP-NEO-120**: all 120 public domain items, in the original order and with the original scoring key
- **Percentile scores**: see how you compare with others, optionally of the same sex and age
- **Likely ranges**: every score shows where your true score probably falls, since no test is exact
- **30 facets**: 6 narrower traits behind each of the five
- **Answer checks**: a notice appears when answers look rushed or inconsistent

### Results

- **Charts** for the five traits and all facets
- **Trait blends**, ranked by how well they fit
- **Strengths, watch-outs and ideas for growth** for each trait
- **PDF report** to download

### User Experience

- **One question at a time**, with keyboard shortcuts 1–5
- **Pause and resume**: progress survives a refresh
- **Private**: answers and results stay in your browser, and you can delete them on the About page
- **Works on phones** and with reduced motion

## 🧠 The Big Five Traits

| Trait                   | Description                                       |
| ----------------------- | ------------------------------------------------- |
| **Openness**            | Creativity, curiosity, and preference for novelty |
| **Conscientiousness**   | Organization, dependability, and self-discipline  |
| **Extraversion**        | Sociability, assertiveness, and positive emotions |
| **Agreeableness**       | Cooperation, trust, and empathy                   |
| **Emotional Stability** | Calm and resilience (the reverse of neuroticism)  |

## 🛠 Tech Stack

- **Frontend**: React 18, TypeScript
- **Styling**: Tailwind CSS with custom design tokens
- **Routing**: React Router v6
- **Charts**: Plain HTML and SVG
- **PDF Generation**: jsPDF + html2canvas
- **Icons**: Lucide React
- **Build**: Vite
- **Tests**: Vitest

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/big-5-personality-test.git
cd big-5-personality-test

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

In development, a **Dev: prefill** button in the bottom-left corner fills in a whole test, so you can check the results, charts and PDF right away. It is not part of the production build.

### Checks

```bash
npm run lint
npm test
```

### Build for Production

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
src/
├── components/   # Layout, charts, dialog, PDF report
├── context/      # Test state, saved to localStorage
├── data/         # The 120 questions and the comparison data
├── dev/          # Prefill panel (development only)
├── lib/          # Scoring, percentiles, answer checks, texts, storage (with tests)
├── pages/        # Home, test, results, insights, about
└── types/        # Shared types
scripts/
└── build_norms.py  # Rebuilds the comparison data
```

## Scoring Methodology

### Likert Scale

- 1 = Very Inaccurate
- 2 = Moderately Inaccurate
- 3 = Neither Accurate Nor Inaccurate
- 4 = Moderately Accurate
- 5 = Very Accurate

### Reverse Scoring

For reverse-scored items: `adjusted_score = 6 - response`

### Score Calculation

1. **Facet score**: mean of its 4 items (1–5)
2. **Trait score**: mean of its 6 facets (1–5)
3. **Percentile**: the share of the comparison group with a lower score, counting ties as half
4. **Likely range**: 80% range, based on how reliable each scale is

### Score Ranges

- **Lower**: 30th percentile and below
- **Middle**: 31st–69th
- **Higher**: 70th and above

### Comparison Data

Percentiles come from 410,376 complete records in [Johnson's public IPIP-NEO data](https://osf.io/tbmh5/). These people chose to take the test online, 72% live in the United States, and half are 21 or younger, so they do not represent everyone. `scripts/build_norms.py` rebuilds the data.

## Ethical Considerations

This application follows responsible assessment practices:

- ✅ Clear disclaimers that this is not a clinical tool
- ✅ Results framed as tendencies, not fixed traits
- ✅ No deterministic or identity-defining language
- ✅ Privacy-first design with local data storage
- ✅ Educational purpose clearly stated

## Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Netlify

```bash
npm run build
# Deploy the `dist` folder
```

### Docker

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## Contributing

Contributions are welcome! Please read our contributing guidelines and code of conduct.

## License

This project is licensed under the MIT License. The IPIP-NEO-120 items are in the public domain.

## Acknowledgments

- [International Personality Item Pool (IPIP)](https://ipip.ori.org/)
- Johnson, J. A. (2014) for the IPIP-NEO-120 and its public data
- Costa, P. T., & McCrae, R. R. (1992) for the original NEO-PI-R
- The open-source community for the amazing tools used in this project

## Disclaimer

This assessment is for educational and self-reflection purposes only. It is not a clinical diagnosis tool and should not be used to make medical, psychological, employment, or legal decisions. If you have concerns about your mental health, please consult a qualified professional.
