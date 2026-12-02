# Aurum - Real-Time Gold Market Tracker

A modern, high-performance web application for tracking real-time gold prices (XAU/EGP) with beautiful animations, multi-language support, and comprehensive market analytics.

![Next.js](https://img.shields.io/badge/Next.js-16.2.1-black?logo=next.js)
![React](https://img.shields.io/badge/React-19+-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4+-06B6D4?logo=tailwindcss)
![Framer Motion](https://img.shields.io/badge/Framer%20Motion-11+-000000?logo=framer)

---

## 🚀 Features

- **Live Gold Prices**: Real-time spot prices with instant updates every 60 seconds
- **Currency Analytics**: Current price, previous close, daily change, and percentage change
- **Karat Price Breakdown**: Detailed pricing for 24K, 21K, and 18K gold
- **Market Insights**: High/Low, Bid/Ask spreads, and currency information
- **Multi-Language Support**: English (EN) and Arabic (AR) with RTL support
- **Beautiful UI**: Modern glassmorphism design with smooth animations
- **Responsive Design**: Mobile-first approach with seamless desktop experience
- **Dark Mode**: Optimized dark theme with yellow accent colors
- **Performance**: Server-side rendering, optimized builds, and fast load times

---

## 🛠️ Tech Stack

### Frontend

- **Framework**: [Next.js 16.2.1](https://nextjs.org/) with App Router
- **Language**: TypeScript 5+
- **Styling**: Tailwind CSS 4+ with custom color system
- **Animations**: Framer Motion 11+
- **UI Components**: Shadcn/ui with Lucide icons
- **Image Optimization**: Next.js Image component

### Backend

- **API**: Next.js Server Components & API Routes
- **Data Source**: [GoldAPI.io](https://www.goldapi.io/) - Real-time gold prices
- **Caching**: ISR (Incremental Static Regeneration) with 60-second revalidation

### Development Tools

- **Bundlers**: Webpack for local development, Turbopack for production builds
- **Linting**: ESLint with TypeScript support
- **Code Style**: Tailwind CSS class normalization

---

## 📋 Project Structure

```
aurum/
├── app/
│   ├── [lang]/                    # Dynamic locale routing
│   │   ├── layout.tsx            # Root layout with i18n
│   │   └── page.tsx              # Home page
│   ├── globals.css               # Global styles & color system
│   └── dictionaries/             # i18n translations
├── components/
│   ├── Navbar.tsx                # Navigation header
│   ├── Footer.tsx                # Footer with links
│   ├── AnimatedHome.tsx          # Main hero & data section
│   └── ui/                       # Shadcn/ui components
├── lib/
│   └── utils.ts                  # Utility functions
├── public/
│   └── aurum.png                 # Logo & assets
├── next.config.ts                # Next.js configuration
├── tailwind.config.ts            # Tailwind customization
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Dependencies
```

---

## 🎨 Color Theme System

The project uses a **Primary (Yellow) & Secondary (Zinc)** color scheme:

### CSS Variables (in `globals.css`)

**Primary Colors** (Yellow):

- `--color-yellow-500`: Main accent (RGB 234, 179, 8)
- `--color-yellow-200` through `--color-yellow-800`: Shades

**Secondary Colors** (Zinc):

- `--color-zinc-200` through `--color-zinc-900`: Grayscale for text & backgrounds

### Utility Classes

```tsx
// Text colors
<p className="text-primary">Yellow text</p>
<p className="text-secondary">Muted gray text</p>

// Background colors
<div className="bg-primary-subtle">Subtle yellow background</div>
<div className="bg-secondary">Dark background</div>

// Components
<div className="surface-card">Card with theme colors</div>
<div className="badge-primary">Primary badge</div>
```

---

## 🌐 Multi-Language Support

The app supports **English** and **Arabic** with automatic language detection and RTL support.

### Supported Languages

- `en` - English (LTR)
- `ar` - العربية (RTL)

### URL Structure

- English: `https://aurum.vercel.app/en`
- Arabic: `https://aurum.vercel.app/ar`

### Adding Translations

Add new keys in `app/dictionaries/en.json` and `app/dictionaries/ar.json`:

```json
{
  "live_market_data": "Live Market Data",
  "track_value": "Track the value of",
  "gold": "Gold"
}
```

---

## 📦 Installation & Setup

### Prerequisites

- Node.js 18+ or 20+
- npm or yarn

### 1. Clone the Repository

```bash
git clone https://github.com/lancer7178/Aurum.git
cd Aurum
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Environment Variables

Create a `.env.local` file in the root:

```env
# Gold API Configuration
GOLD_API_URL=https://www.goldapi.io/api/XAU/EGP
GOLD_API_KEY=your_api_key_here
```

Get your API key from [GoldAPI.io](https://www.goldapi.io/)

### 4. Run Development Server

```bash
npm run dev
```

The development script uses Webpack to avoid a Turbopack hot-reload crash on Windows with Next.js 16.2.1.

Open [http://localhost:3000/en](http://localhost:3000/en) in your browser.

---

## 🔨 Build & Deploy

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

The project is configured for seamless Vercel deployment with automatic optimizations.

---

## 📊 API Integration

### GoldAPI.io Data

The app fetches real-time gold prices from GoldAPI.io every 60 seconds using ISR.

**Endpoint**: `https://www.goldapi.io/api/XAU/EGP`

**Response Data**:

- `price` - Current spot price per troy oz
- `prev_close_price` - Previous closing price
- `high_price` - 24h high
- `low_price` - 24h low
- `bid` & `ask` - Bid/Ask spreads
- `price_gram_24k`, `price_gram_21k`, `price_gram_18k` - Prices by karat

---

## 🎯 Key Components

### AnimatedHome (`components/AnimatedHome.tsx`)

Main display component showing:

- Live spot price with trend indicators
- Daily price change (positive/negative)
- Quick stats grid (High/Low, Bid/Ask, Currency)
- Karat price breakdown (24K, 21K, 18K)
- Smooth Framer Motion animations

### Navbar (`components/Navbar.tsx`)

Header with language switcher and navigation links

### Footer (`components/Footer.tsx`)

Footer with quick links and copyright info

---

## ⚙️ Configuration Files

### `next.config.ts`

Next.js configuration for optimizations and build settings

### `tailwind.config.ts`

Tailwind CSS customization with extended colors and theme

### `tsconfig.json`

TypeScript strict mode with path aliases (`@/*`)

### `eslint.config.mjs`

ESLint configuration for code quality

---

## 🚀 Performance Optimizations

- **Turbopack**: Optimized production builds
- **ISR**: Server-side data caching with 60-second revalidation
- **Next.js Image**: Automatic image optimization
- **Code Splitting**: Automatic route-based code splitting
- **CSS Optimization**: Tailwind CSS purging unused styles
- **Animations**: GPU-accelerated Framer Motion animations

---

## 📱 Browser Support

- Chrome/Edge latest 2 versions
- Firefox latest 2 versions
- Safari latest 2 versions
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## 🛡️ Security

- Environment variables for sensitive API keys
- TypeScript strict mode for type safety
- No hardcoded credentials
- Secure API calls with proper headers

---

## 📜 License

MIT License - Feel free to use this project for personal or commercial purposes.

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📞 Support

For issues or questions:

- Open an issue on GitHub
- Check existing issues for solutions
- Contact the maintainers

---

## 🙏 Acknowledgments

- [GoldAPI.io](https://www.goldapi.io/) for real-time gold price data
- [Vercel](https://vercel.com/) for hosting and deployment
- [Next.js](https://nextjs.org/) team for the amazing framework
- [Framer Motion](https://www.framer.com/motion/) for smooth animations

---

**Made with ♦ by developers who love gold**
