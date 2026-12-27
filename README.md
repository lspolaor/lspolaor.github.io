# lspolaor.github.io

Homepage of Luca Spolaor (UC San Diego), published with GitHub Pages at https://lspolaor.github.io.

| File | Content |
| --- | --- |
| index.html | About page with Map of my work at #map |
| research.html | Human Only and the publication list |
| ai-projects.html | AI-Human Projects, including a direct link to the joint ℝ⁹ project |
| r9.html, r9/ | Joint ℝ⁹ paper, proof maps and interactive figures adapted from [Aria Halavati’s project page](https://ariahala.github.io/projects/r9.html), updated for Theorem 1.1 on 27 December 2026 |
| analyticity.html, cylindrical.html | Interactive proof maps for the two preprints with Aria Halavati |
| varifolds-ii.html | Interactive proof map for Stationary varifolds with singularities II with Camillo De Lellis, Jonas Hirsch and Zachary Lihn |
| projects.css, diagrams/ | Project page styles and illustrations |
| events.html | Events |
| map.html | Full-page view of Map of my work |
| atlas-data.js | Luca Spolaor’s papers and projects, topic and technique labels, and connections between works |
| atlas.js, atlas.css | Interactive map shared by the homepage and map.html |
| style.css | Styles shared by all pages |
| figures.js | Draws the small figure shown in each paper summary |
| figures-extra.js | Draws the figures of papers added later (the keys in its FIG table) |
| portrait.jpg | Photo on the About page |

To add a paper to Human Only, copy one &lt;li&gt; block in research.html; the newest paper goes at the top and the numbering updates itself.

To include a work in the map, add one entry to `papers` in `atlas-data.js`. Use the arXiv identifier or a unique draft name, the first public year, and the corresponding topic and method keys. For a work in AI-Human Projects, include `project` with its local proof map URL. Adjacent IDs in each `paths` sequence link the works in both directions. The two views share this file and calculate their counts automatically.

To use your own picture for a paper, replace the empty &lt;div class="pf-art"&gt;&lt;/div&gt; in that paper's &lt;figure&gt; with &lt;img src="your-file.png" alt="..."&gt; and delete the figure's data-fig attribute.
