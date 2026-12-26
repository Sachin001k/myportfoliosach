# Sachin Kumar's portfolio

Next.js and TypeScript. All animation is drawn in code with canvas, SVG and CSS.

```bash
npm install
npm run dev      # http://localhost:3000, or the next free port
```

## Where to change things

| What | File |
| --- | --- |
| Links, journey, "What I do" text, projects, forked repos | `lib/content.ts` |
| About and contact text | `app/page.tsx` |
| Wait before the seed falls (10 seconds) | `WAIT` in `components/Hero.tsx` |
| Tree shape, growth timing, sky colours | `lib/sakura.ts` |
| Portrait | `public/portrait.webp` (transparent background) |

## Open source section

Stars and pull requests come from the GitHub API and refresh hourly. A project in `upstreams` changes from a bud to a blossom when you open a pull request there. Set `GITHUB_TOKEN` in `.env.local` if you hit GitHub's rate limit.
