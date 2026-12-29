# Field notes

Edit `src/content/blog.json` to publish a post. The JSON file is an array. Each entry requires a unique lowercase hyphen-separated `slug`, `date` (YYYY-MM-DD), `title`, `description`, `tags` (array of strings), `sections` (array of objects containing `heading` and `paragraphs`, an array of plain strings), and `sources` (array of objects containing `label` and an HTTPS `url`). All prose is rendered as escaped plain text.

Run `npm run build` to regenerate the home teaser, archive, each article, and production output. Stable routes: `/blog.html` and `/blog/<slug>.html`. Verify the newest article and home navigation with `npm run preview`, then run `npm run test:e2e`. When using a Git-connected Netlify deploy, confirm the live site's archive and article after updating main. Do not edit generated HTML manually. Do not include confidential work data or imply experimental metrics are production outcomes.

Keep the JSON as the source of truth and read the existing posts before adding one to avoid duplication.
