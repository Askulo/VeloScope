# RaceStory Text Behind Image

A Next.js application for generating race stories and captions with text overlays on images. This project features a form-driven workflow, AI-powered text generation, and a modern UI built with reusable components.

## Features

- **Race Story Generator**: Input race details and generate a narrative.
- **Social & LinkedIn Captions**: Get AI-generated captions for sharing.
- **Performance Badges**: Visualize race achievements.
- **Modern UI**: Built with custom React components and Tailwind CSS.
- **API Integration**: Uses Next.js API routes for text generation.

## Project Structure

```
├── app/                # Next.js app directory
│   ├── api/            # API routes for text generation
│   ├── results/        # Results pages and layouts
│   ├── globals.css     # Global styles
│   └── layout.tsx      # Root layout
├── components/         # Reusable React components
│   ├── results/        # Result-specific components
│   └── ui/             # UI primitives (buttons, cards, etc.)
├── hooks/              # Custom React hooks
├── lib/                # Utility functions and types
├── public/             # Static assets
├── styles/             # Additional styles
├── package.json        # Project metadata and scripts
└── README.md           # Project documentation
```

## Getting Started

### Prerequisites

- Node.js (18+ recommended)
- pnpm (or npm/yarn)

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the app.

### Build for Production

```bash
pnpm build
pnpm start
```

## Usage

1. Fill out the race story form on the homepage.
2. Submit to generate a narrative and captions.
3. View results, copy captions, or share on social media.

## Customization

- **Components**: Modify or extend components in `components/`.
- **API Logic**: Update text generation logic in `app/api/generate/`.
- **Styling**: Edit `globals.css` or add styles in `styles/`.

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

## License

MIT
