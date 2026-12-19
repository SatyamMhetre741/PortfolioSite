# Portfolio Build Skills — Alpine Field Notes

## Mission

Redesign the existing personal portfolio into a distinctive, polished portfolio inspired by mountaineering, alpine exploration, and expedition field journals.

The site should communicate the owner as a serious software engineer who enjoys solving difficult technical problems. The mountain theme is a visual language—not a costume. Avoid obvious outdoor-template clichés, excessive illustrations, fake topographic clutter, and generic AI-generated landing-page patterns.

The result should feel like a carefully art-directed editorial website: restrained, functional, memorable, and technically credible.

## 1. First inspect, then build

Before changing anything:

1. Inspect the repository structure, package files, current framework, routing, styling system, assets, and existing components.
2. Identify the current entry point and understand how the site is built and deployed.
3. Reuse the existing stack and conventions wherever practical. Do not migrate frameworks or replace working infrastructure without a concrete reason.
4. Identify existing project content, resume files, profile links, and images. Preserve accurate information.
5. Make a short implementation plan, then execute it. Do not stop after producing a plan or a static mockup.

Do not invent personal details, employers, metrics, project outcomes, awards, or social URLs. If a value is missing, use a clearly marked placeholder in one central content/config file.

## 2. Creative direction

### Concept: “The Ascent / Field Notes”

Treat the portfolio as a record of an engineer's ongoing ascent: projects are completed routes, technical interests are terrain being explored, and the resume is the expedition record.

Use the concept subtly:
- A compact elevation/route-line motif can guide navigation or section transitions.
- Project cards can feel like expedition entries or route reports.
- Small metadata labels can use terms such as `FIELD NOTE`, `ROUTE 01`, `STATUS`, or `TECHNICAL TERRAIN`—only where they add meaning.
- A restrained contour-line texture may appear in one or two places, never behind every section.
- Use a small altitude/elevation-inspired graphic as a visual signature, not as a fake statistic.

Do not make the site look like a travel agency, trekking blog, outdoor gear store, gaming HUD, or a generic “mountain portfolio” template.

### Visual mood

- Clean, minimal, editorial, confident, and slightly adventurous.
- Strong typography and generous whitespace.
- Clear hierarchy; content must remain easy to scan.
- A balance of warm natural tones and crisp technical UI.
- Use asymmetry intentionally, but preserve alignment and rhythm.
- Avoid excessive rounded cards, glassmorphism, neon gradients, glowing borders, giant blobs, and decorative dashboard widgets.

### Suggested palette

Use these as starting points and tune them to the existing brand/assets:

- Deep alpine charcoal: `#17211F`
- Forest / pine: `#29443B`
- Mist / pale stone: `#E9E8E1`
- Warm paper: `#F5F3EC`
- Slate: `#66716C`
- Accent glacier blue: `#9CBCC0`
- Optional restrained summit orange: `#C8794D`

Use a light warm-paper base with dark sections or dark typography where useful. Maintain accessible contrast. Do not use every color equally.

### Typography

Use a distinctive but readable pairing:
- Display: an editorial serif or characterful grotesk.
- Body/UI: a clean sans-serif with excellent legibility.
- Monospaced type only for technical metadata, labels, dates, and small details.

Use no more than two primary font families plus an optional mono family. If remote fonts are unavailable, provide robust system fallbacks.

## 3. Information architecture

Build the following sections. The navigation should be compact and obvious.

### A. Hero — “A work in progress, built with intent.”

The first screen should immediately explain:
- Who the owner is.
- What kind of engineer/developer they are.
- What they focus on.
- Where to find projects and resume.

Include:
- A strong headline, not a generic “Hi, I'm a passionate developer.”
- A concise one- or two-sentence introduction.
- Primary CTA: `Explore selected work`.
- Secondary CTA: `View resume`.
- A subtle alpine route/elevation visual or custom graphic.
- A small availability/location line only if the source content supports it.

Possible copy direction (rewrite to fit verified portfolio content):
“Building reliable software, one difficult problem at a time.”
“Software engineer focused on backend systems, performance, and building things that hold up under pressure.”

Do not overdo mountain terminology in the copy.

### B. Selected work / Projects

This is a major section, not an afterthought.

Create a visually strong project collection with:
- Project name.
- One-sentence problem/solution summary.
- Relevant technology tags.
- Project status or type only when accurate.
- Links to source repository and live demo when available.
- A clear visual treatment for each project: abstract technical diagram, custom project screenshot, or restrained visual—not random stock photos.

Use existing project information and assets. Prioritize depth and clarity over a large number of cards. The layout may mix one featured project with smaller entries.

Potential projects to look for in existing content include TripNest, DNS Sentinel, an Ollama/Mistral chatbot, and other projects already present in the repository. Do not add any project unless it is supported by existing content or confirmed by the owner.

Project descriptions should explain the engineering problem and implementation—not just list technologies.

### C. About / Technical terrain

Present a concise professional introduction and engineering interests.

Organize skills into meaningful groups rather than a wall of badges. Possible categories:
- Backend engineering
- Languages
- Databases and data systems
- Infrastructure and DevOps
- Frontend
- AI-assisted development / applied AI, if supported by actual experience

Emphasize backend engineering, Java/Spring Boot, C++, databases, containers, and systems/performance interests when supported by the existing portfolio content.

Avoid skill-level percentages, progress bars, star ratings, and claims such as “expert” unless explicitly provided.

### D. Resume

Make the resume easy to find and use.

Include:
- A prominent `View resume` action.
- A `Download resume` action if a real resume file exists.
- A concise preview of experience, education, and selected technical strengths only if accurate data is available.

Never fabricate a resume PDF or pretend a missing file exists. If there is no resume file, create a clearly marked placeholder link/config entry and tell the owner what file to add.

### E. Socials / Contact

Include clear, accessible links for the social profiles that are actually configured:
- GitHub
- LinkedIn
- Email
- Other existing professional links, if present

Use recognizable but restrained icons with accessible labels. Do not invent URLs. The contact area should have one direct call to action and should not use a fake contact form unless a real submission mechanism already exists.

### F. Footer

Keep it quiet and intentional. A small route-line motif or “Still climbing” sign-off is acceptable, but avoid forced inspirational quotes.

## 4. Interaction and motion

Motion should support orientation and feedback, not become the product.

Good options:
- A subtle route-line draw or elevation marker movement on initial load.
- Small hover transitions on project entries.
- Smooth anchor navigation.
- A restrained reveal as sections enter the viewport.
- A compact active-section indicator.

Requirements:
- Keep animations short and subtle.
- Respect `prefers-reduced-motion`.
- Do not delay access to content behind an intro animation.
- Avoid scroll-jacking, parallax-heavy effects, cursor-following gimmicks, and constant motion.
- Ensure keyboard navigation and visible focus states.

## 5. Responsive behavior

Design mobile deliberately rather than shrinking the desktop layout.

- Navigation must work cleanly on narrow screens.
- Hero text must remain readable without awkward line breaks.
- Project cards should stack naturally.
- Keep tap targets comfortably sized.
- Avoid horizontal overflow.
- Test at approximately 360px, 768px, 1024px, and wide desktop widths.

## 6. Engineering requirements

- Follow the repository's current framework, language, and styling conventions.
- Prefer reusable components and a small, understandable component structure.
- Keep content in a central data/config file where practical so project entries and links are easy to update.
- Use semantic HTML landmarks and correct heading order.
- Add descriptive alt text to meaningful images; decorative images should have empty alt text.
- Ensure links have meaningful labels and external links are handled safely.
- Optimize images and avoid unnecessarily large dependencies.
- Avoid layout shifts and unnecessary client-side JavaScript.
- Do not add libraries for effects that can be achieved simply with existing tools.
- Keep the console free of avoidable errors and warnings.
- Preserve existing functionality unless a change is required for the redesign.

## 7. Anti-patterns — do not do these

Do not produce:
- A generic AI SaaS landing page.
- A hero with a giant gradient blob and floating glass cards.
- A grid of identical rounded rectangles for every section.
- Random mountain stock photography used as decoration.
- Excessive icons, badges, pills, and tech-logo clouds.
- Fake terminal windows or fake code snippets purely for aesthetics.
- Fake metrics, visitor counters, contribution counts, or availability claims.
- Overly poetic copy that hides what the owner actually builds.
- A navigation bar with too many items.
- A design that prioritizes visual novelty over reading and usability.

## 8. Quality bar and final checks

Before finishing:

1. Run the project's available lint, type-check, and build commands.
2. Fix errors introduced by the redesign.
3. Check all internal navigation and configured external links.
4. Check mobile and desktop layouts.
5. Check keyboard focus and reduced-motion behavior.
6. Verify that every project detail and personal claim is grounded in repository content.
7. Confirm that resume and social links work, or clearly identify missing assets/URLs.

At the end, report:
- What you changed.
- The main design decisions.
- Files/components added or modified.
- Commands run and whether they passed.
- Any missing content, resume file, screenshots, or social URLs the owner needs to supply.

## 9. Definition of done

The redesign is complete only when:
- It feels like a coherent, custom-designed portfolio rather than a template.
- The mountain-climbing concept is present but restrained.
- Projects, resume, and socials are immediately discoverable.
- The site communicates engineering credibility within a few seconds.
- The layout works on mobile and desktop.
- Existing project facts and links are preserved accurately.
- The app builds successfully, or any pre-existing build issue is clearly documented.
