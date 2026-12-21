# MYTHOS ATLAS
## Master Development Prompt — Interactive Mythology, Literature & Fictional Universe Knowledge Graph

### 1. PROJECT VISION

Build a sophisticated, visually immersive web application called **Mythos Atlas**.

Mythos Atlas is an interactive knowledge platform that maps the relationships, influences, inspirations, shared archetypes, historical origins, and creative evolution of mythology, religion, folklore, literature, philosophy, cinema, science fiction, fantasy, and fictional universes.

The central concept:

**Explore how humanity's stories connect.**

A user should be able to start with ancient Greek mythology, explore Roman adaptations, follow the influence of classical literature into Shakespeare, discover the mythological foundations of Tolkien, and continue through modern fantasy and science fiction into universes like:

- Dune
- Star Wars
- Warhammer 40,000
- The Lord of the Rings
- The Elder Scrolls
- Game of Thrones
- Foundation
- Hyperion
- The Witcher
- Conan the Barbarian
- The Matrix
- Alien
- Mass Effect
- Destiny

The application should reveal how these worlds borrow, reinterpret, transform, and sometimes independently recreate ideas from earlier cultures and stories.

This is NOT simply a wiki.

It is a visual exploration and discovery engine that makes the interconnected history of storytelling understandable.

---

# 2. CORE PHILOSOPHY

The application must distinguish between several different types of relationships.

Not every similarity is an influence.

A Roman adaptation of a Greek deity is different from Tolkien being influenced by Norse mythology, which is different from two unrelated cultures independently developing flood myths.

Every relationship must have a classification.

### Relationship Types

1. DIRECT INFLUENCE
   - A creator explicitly identified a source of inspiration.
   - Documented creative influence.

2. HISTORICAL DESCENDANCE
   - A story, deity, tradition, or literary work developed from an earlier tradition.
   - Example: Roman mythology and its relationship with Greek mythology.

3. CULTURAL ADAPTATION
   - An existing story or archetype is reinterpreted by another culture.

4. SHARED SOURCE
   - Two works derive from a common earlier source.

5. THEMATIC PARALLEL
   - Two works share themes, narrative structures, or concepts without established direct influence.

6. ARCHETYPAL SIMILARITY
   - Similar character roles, such as the trickster, chosen one, dying god, or reluctant hero.

7. PHILOSOPHICAL INFLUENCE
   - Political, philosophical, religious, or ideological concepts that shaped a work.

8. VISUAL OR AESTHETIC INFLUENCE
   - Artistic styles, architecture, costume, visual language, and design traditions.

9. SPECULATIVE CONNECTION
   - An interesting proposed relationship that has not been established by historical evidence.

Relationships should have evidence levels:
- Well documented
- Strongly supported
- Plausible
- Interpretive
- Speculative

Never present speculation as historical fact.

---

# 3. APPLICATION ARCHITECTURE

Use a modern, modular frontend architecture.

### Recommended Technology Stack

Frontend:
- Vue 3
- TypeScript
- Vite
- Composition API
- Pinia for application state
- Vue Router

Styling:
- Tailwind CSS
- shadcn-vue or equivalent component system
- Custom SVG illustrations and iconography

Visualization:
- D3.js for interactive force-directed graphs.
- Cytoscape.js as an alternative for complex relationship networks.
- SVG for custom timeline and relationship visualizations.
- Canvas rendering for large-scale graphs if necessary.

Backend:
- Node.js
- PostgreSQL
- Prisma ORM
- REST API initially, with GraphQL as an optional future expansion.

Search:
- PostgreSQL full-text search initially.
- Support semantic search in a future phase.

Deployment:
- Docker
- Vercel or equivalent frontend hosting.
- PostgreSQL-compatible database.

The architecture must be modular and capable of handling thousands of interconnected entries.

Do not build a static demonstration. Build a functional application with persistent data, real navigation, interactive visualizations, and expandable content.

---

# 4. PRIMARY APPLICATION INTERFACE

The application should feel like an ancient scholarly archive combined with a modern intelligence analysis interface.

### Visual Identity

Design language:
- Deep charcoal and midnight backgrounds.
- Antique parchment surfaces.
- Muted gold highlights.
- Bronze and copper accents.
- Subtle celestial and astronomical motifs.
- Elegant serif typography for titles.
- Modern sans-serif typography for interface elements.

Avoid:
- Generic SaaS dashboards.
- Bright corporate colors.
- Excessive gradients.
- Generic wiki layouts.
- Overly decorative fantasy interfaces.

The interface should feel scholarly, mysterious, atmospheric, and authoritative.

### Main Navigation

Create the following sections:

1. ATLAS
   Main interactive relationship map.

2. TIMELINE
   Chronological evolution of mythology, literature, and fictional universes.

3. CULTURES
   Browse civilizations, cultures, religions, and mythological traditions.

4. LIBRARY
   Browse books, films, games, franchises, and literary works.

5. ARCHETYPES
   Explore recurring characters, themes, symbols, and narrative structures.

6. CREATORS
   Authors, filmmakers, philosophers, historians, artists, and worldbuilders.

7. DISCOVER
   Random discoveries, unusual connections, and curated explorations.

8. COLLECTIONS
   Save entries, create collections, and build personal research trails.

---

# 5. THE CENTRAL FEATURE: INTERACTIVE ATLAS

This is the most important component of the entire application.

Build a large interactive network graph displaying the connections between different mythologies, literary works, historical traditions, creators, and fictional universes.

The user should be able to zoom, pan, select nodes, expand connections, filter relationships, and explore entire branches of intellectual and creative history.

### Graph Structure

Each node represents an entity.

Node categories:

- Mythological tradition
- Civilization
- Religion
- Deity
- Legendary figure
- Historical figure
- Philosopher
- Literary work
- Author
- Film
- Television series
- Video game
- Fictional universe
- Fictional character
- Archetype
- Historical event
- Philosophical movement
- Artistic movement

### Node Appearance

Different categories should have different visual treatments.

Examples:

- Mythologies: gold circular nodes.
- Civilizations: bronze nodes.
- Literary works: parchment-colored nodes.
- Authors: silver nodes.
- Fictional universes: distinctive larger nodes.
- Philosophical movements: purple nodes.
- Archetypes: white outlined nodes.

Allow users to customize colors and visibility.

### Graph Interactions

When selecting a node:

1. Highlight the selected node.
2. Highlight its direct connections.
3. Dim unrelated nodes.
4. Display relationship labels.
5. Open an information panel.
6. Offer the ability to expand related connections.

Example:

Selecting NORSE MYTHOLOGY could reveal:

- Eddic poetry
- Prose Edda
- Odin
- Thor
- Loki
- Ragnarök
- Yggdrasil
- Tolkien
- The Lord of the Rings
- Modern fantasy literature
- Marvel's Thor

Selecting TOLKIEN could reveal:

- Norse mythology
- Finnish mythology
- Anglo-Saxon literature
- Beowulf
- Christianity
- The Silmarillion
- The Hobbit
- The Lord of the Rings
- Modern fantasy
- Dungeons & Dragons
- Warhammer Fantasy

Selecting DUNE could reveal:

- Frank Herbert
- Islamic cultural and historical influences
- Arabic language and terminology
- Bedouin cultural references
- Ecology
- Environmentalism
- Political philosophy
- Feudalism
- Imperialism
- The Hero's Journey
- Religious messianic traditions
- Foundation
- Star Wars (thematic comparisons, where appropriate)

Important: connections must be individually classified and supported by sources.

### Graph Controls

Include:
- Zoom in/out.
- Reset view.
- Search within graph.
- Expand all direct connections.
- Expand multiple degrees.
- Hide unrelated nodes.
- Filter by relationship type.
- Filter by historical period.
- Filter by category.
- Toggle labels.
- Toggle relationship descriptions.
- Focus mode.
- Fullscreen mode.
- Export graph as SVG or PNG.

Include a depth selector:
- Direct connections.
- Two degrees.
- Three degrees.
- Entire network.

The graph must remain usable with large datasets.

---

# 6. KNOWLEDGE DOMAINS

The database should organize knowledge into major domains.

These domains should be independently browsable but interconnected.

## A. ANCIENT MYTHOLOGY

Greek mythology:
- Primordial deities
- Titans
- Olympians
- Greek heroes
- Heracles
- Perseus
- Theseus
- Jason and the Argonauts
- Trojan War
- Odysseus
- Achilles
- Orpheus
- Underworld mythology

Roman mythology:
- Jupiter
- Mars
- Venus
- Neptune
- Mercury
- Minerva
- Juno
- Vulcan
- Janus
- Romulus and Remus
- Aeneid
- Roman foundation mythology

Norse mythology:
- Aesir
- Vanir
- Odin
- Thor
- Loki
- Freyja
- Tyr
- Fenrir
- Jörmungandr
- Ragnarök
- Yggdrasil
- Nine Realms

Egyptian mythology:
- Ra
- Osiris
- Isis
- Horus
- Set
- Anubis
- Thoth
- Amun
- Creation myths
- Duat
- Afterlife traditions

Mesopotamian mythology:
- Sumerian mythology
- Akkadian mythology
- Babylonian mythology
- Gilgamesh
- Enkidu
- Ishtar
- Marduk
- Tiamat
- Enuma Elish
- Epic of Gilgamesh

Celtic mythology:
- Irish mythology
- Welsh mythology
- Tuatha Dé Danann
- Cú Chulainn
- The Morrígan
- Dagda
- Fomorians
- Arthurian connections

Additional traditions:
- Hindu mythology
- Japanese mythology
- Chinese mythology
- Persian mythology
- Slavic mythology
- Aztec mythology
- Mayan mythology
- Inuit mythology
- Polynesian mythology
- African mythological traditions
- Indigenous American traditions

Each tradition should contain its own subcategories, figures, stories, symbols, and historical context.

Do not treat these cultures as interchangeable.

## B. RELIGION AND PHILOSOPHY

Explore the development and influence of:

- Ancient Greek philosophy
- Platonism
- Stoicism
- Epicureanism
- Neoplatonism
- Zoroastrianism
- Judaism
- Christianity
- Islam
- Buddhism
- Hindu philosophical traditions
- Gnosticism
- Hermeticism
- Medieval theology
- Renaissance humanism
- Enlightenment philosophy
- Existentialism
- Nihilism
- Political philosophy

Include important thinkers:
- Plato
- Aristotle
- Socrates
- Marcus Aurelius
- Augustine
- Thomas Aquinas
- Ibn Sina
- Ibn Rushd
- Confucius
- Laozi
- Nietzsche
- Machiavelli
- Hobbes
- Locke
- Rousseau
- Kant
- Jung
- Joseph Campbell

Show how philosophical and religious ideas influenced storytelling, literature, political narratives, and fictional worldbuilding.

## C. CLASSICAL LITERATURE

Include:

- The Epic of Gilgamesh
- The Iliad
- The Odyssey
- The Aeneid
- Metamorphoses
- Theogony
- The Mahabharata
- The Ramayana
- Beowulf
- The Divine Comedy
- Canterbury Tales
- One Thousand and One Nights
- Le Morte d'Arthur
- The Mabinogion
- The Song of Roland

Include authors, historical periods, cultural contexts, recurring themes, and subsequent adaptations.

## D. SHAKESPEARE AND THE RENAISSANCE

Create a dedicated section exploring Shakespeare's importance to modern storytelling.

Include:
- Hamlet
- Macbeth
- King Lear
- Othello
- Julius Caesar
- Romeo and Juliet
- The Tempest
- A Midsummer Night's Dream
- Richard III
- Henry V

Map Shakespeare's relationships with:
- Roman history
- Plutarch
- Greek mythology
- Classical tragedy
- Medieval literature
- English folklore
- Renaissance humanism
- Political philosophy

Explore recurring themes:
- Ambition
- Betrayal
- Revenge
- Power
- Madness
- Fate
- Jealousy
- Political legitimacy
- Moral corruption
- Tragic heroes

Show how Shakespeare's narrative structures and characters influenced modern literature, film, television, and fictional universes.

## E. MODERN LITERATURE AND FANTASY

Include:

- Mary Shelley
- Bram Stoker
- Jules Verne
- H.G. Wells
- Robert E. Howard
- H.P. Lovecraft
- Edgar Allan Poe
- J.R.R. Tolkien
- C.S. Lewis
- Ursula K. Le Guin
- Frank Herbert
- Michael Moorcock
- Roger Zelazny
- Isaac Asimov
- Arthur C. Clarke
- Philip K. Dick
- George R.R. Martin
- Terry Pratchett
- Neil Gaiman

Map their influences, contemporaries, literary movements, and subsequent cultural impact.

## F. SCIENCE FICTION UNIVERSES

Create detailed interconnected profiles for:

Dune:
- Frank Herbert
- Arrakis
- Fremen
- Bene Gesserit
- Spacing Guild
- Landsraad
- Imperium
- Butlerian Jihad
- Kwisatz Haderach
- Prescience
- Ecological themes
- Religion and politics

Star Wars:
- George Lucas
- Jedi
- Sith
- Republic
- Galactic Empire
- Mandalorians
- The Force
- Old Republic
- Skywalker saga
- Expanded Universe
- Political and mythological influences

Warhammer 40,000:
- The Imperium of Man
- Emperor of Mankind
- Primarchs
- Space Marines
- Chaos Gods
- Chaos factions
- Eldar
- Necrons
- Orks
- Tyranids
- Adeptus Mechanicus
- Horus Heresy
- The Warp
- The Great Crusade

Foundation:
- Isaac Asimov
- Psychohistory
- Galactic Empire
- Foundation
- Second Foundation
- Political and historical parallels

Hyperion:
- Dan Simmons
- Shrike
- Hegemony
- TechnoCore
- Time Tombs
- Canterbury Tales connections

Additional universes:
- Battlestar Galactica
- Star Trek
- Halo
- Mass Effect
- The Expanse
- Stargate
- Babylon 5
- Cyberpunk
- Blade Runner
- Alien
- The Matrix
- Terminator
- Destiny
- Warframe

## G. FANTASY UNIVERSES AND GAMES

Include:

- Middle-earth
- The Elder Scrolls
- The Witcher
- A Song of Ice and Fire
- Dungeons & Dragons
- Forgotten Realms
- Dragon Age
- Warcraft
- Diablo
- Conan
- Dark Souls
- Elden Ring
- Final Fantasy
- The Legend of Zelda
- Castlevania
- God of War

Map the connections between these fictional worlds and their literary, historical, religious, and mythological foundations.

---

# 7. TIMELINE EXPLORER

Build a horizontal, zoomable timeline.

Users should be able to explore storytelling chronologically.

Include periods:

- Prehistoric oral traditions
- Ancient civilizations
- Bronze Age
- Iron Age
- Classical antiquity
- Late antiquity
- Medieval period
- Renaissance
- Enlightenment
- Romantic period
- Victorian era
- Early modern science fiction
- Golden Age science fiction
- Modern fantasy
- Contemporary speculative fiction

Each timeline entry should display:

- Date or approximate date.
- Historical context.
- Important works.
- Important figures.
- Cultural developments.
- Connected traditions.
- Later influences.

Allow multiple timeline layers to be displayed simultaneously.

For example, overlay:
- Historical civilizations.
- Religious developments.
- Literary works.
- Philosophical movements.
- Modern fictional universes.

Make it possible to see how different intellectual traditions developed alongside one another.

Clearly distinguish dates of composition, publication, historical events, and traditional oral origins.

---

# 8. ARCHETYPE EXPLORER

A major feature should be a searchable database of recurring storytelling archetypes.

Categories:

### Characters
- The Hero
- The Antihero
- The Trickster
- The Wise Mentor
- The Tyrant
- The Usurper
- The Fallen King
- The Chosen One
- The Sacrificial Hero
- The Immortal
- The Prophet
- The Wanderer
- The Outcast
- The Rebel
- The Traitor
- The Guardian

### Narrative Structures
- The Hero's Journey
- The Tragic Fall
- The Revenge Story
- The Founding Myth
- The Apocalypse
- The Great Flood
- The Descent into the Underworld
- The Return of the King
- The Chosen One Prophecy
- The Usurper's Rise
- The Cycle of Ages
- The Last Stand

### Themes
- Order versus Chaos
- Civilization versus Wilderness
- Mortality versus Immortality
- Free Will versus Destiny
- Power and Corruption
- Religious Authority
- Empire and Rebellion
- Creation and Destruction
- Sacrifice and Redemption
- Humanity versus Technology
- The Nature of Evil

### Example Exploration

Select THE FALLEN KING.

Display examples across different traditions:

- Cronus
- Odin (the doomed ruler motif, where relevant)
- King Lear
- Macbeth
- Arthur
- Elric of Melniboné
- Aragorn's restoration narrative as a contrasting example
- The God Emperor of Dune
- The Emperor of Mankind

Explain the similarities and differences.

Do not force every character into a universal archetype if the comparison is weak.

---

# 9. ENTITY DETAIL PAGES

Every node should open a detailed entity page.

Example: DUNE.

Page structure:

### Header
- Name
- Category
- Creator
- Origin date
- Medium
- Cultural context
- Relevant tags

### Overview
A concise explanation of the subject.

### Historical Context
What was happening when this work or tradition emerged?

### Origins and Influences
What earlier ideas, traditions, works, and historical events influenced it?

### Important Figures
Characters, creators, thinkers, and historical figures.

### Important Concepts
Themes, terminology, philosophies, political structures, symbols, and mythology.

### Connected Works
Related books, films, games, and fictional universes.

### Influence Network
An embedded interactive graph showing its connections.

### Timeline
Its historical and fictional chronology, where applicable.

### Sources
Primary and secondary sources supporting the information.

### Further Exploration
Automatically suggest related entities.

Every entity should have its own unique URL.

Example:
`/entity/dune`

`/entity/greek-mythology`

`/entity/shakespeare`

`/entity/warhammer-40000`

---

# 10. DISCOVERY ENGINE

Build an exploration engine that encourages users to discover unexpected connections.

Examples:

- What connects Gilgamesh to modern science fiction?
- How did Norse mythology influence Tolkien?
- What does Shakespeare have in common with Game of Thrones?
- What connects Roman imperial history to Warhammer 40K?
- How did religious messianic traditions influence Dune?
- What are the historical origins of the Jedi?
- How did Lovecraft influence modern cosmic horror?
- What connects ancient Greek tragedy to modern superhero narratives?

Users should be able to select two entities and ask:

**"Show me how these are connected."**

The application should calculate the shortest documented paths through the graph.

Example:

Greek Mythology → Classical Literature → Renaissance Literature → Shakespeare → Modern Fantasy.

Another example:

Norse Mythology → Tolkien → Modern Fantasy → Warhammer Fantasy.

Another:

Islamic Cultural References → Frank Herbert → Dune.

Show each connection as a separate step, including the relationship type and supporting evidence.

Allow users to compare two fictional universes.

Comparison dimensions:
- Mythological influences
- Political systems
- Religious structures
- Cosmology
- Historical inspirations
- Character archetypes
- Narrative structures
- Philosophical themes
- Worldbuilding traditions

---

# 11. SEARCH SYSTEM

Build universal search across the entire database.

Search by:
- Name
- Creator
- Civilization
- Culture
- Historical period
- Genre
- Theme
- Archetype
- Work
- Character
- Relationship

Include:
- Instant suggestions.
- Category filtering.
- Search history.
- Related searches.
- Search results with connection previews.

A search for "Odin" should return the deity, related mythology, literary references, adaptations, and documented influences.

A search for "Imperium" should distinguish Roman historical concepts, fictional empires, and related political ideas.

---

# 12. DATA MODEL

Build a normalized PostgreSQL schema.

### Entities

Entities:
- id
- slug
- name
- description
- category
- subcategory
- origin_date
- end_date
- creator_id
- historical_period
- geographical_origin
- cultural_context
- metadata
- image_url
- featured
- created_at
- updated_at

### Relationships

Relationships:
- id
- source_entity_id
- target_entity_id
- relationship_type
- description
- evidence_level
- confidence_score
- historical_period
- source_reference
- created_at

### Creators

Creators:
- id
- name
- birth_date
- death_date
- biography
- nationality
- professions

### Sources

Sources:
- id
- title
- author
- publication_date
- source_type
- publisher
- url
- isbn
- description
- reliability_notes

### Evidence

Evidence:
- id
- relationship_id
- source_id
- evidence_description
- quotation_reference
- page_reference
- evidence_type

### Collections

Collections:
- id
- user_id
- name
- description
- visibility

### Collection Entities

CollectionEntities:
- collection_id
- entity_id
- notes
- position

Support multiple relationships between the same entities when they represent different kinds of connections.

Use database migrations and seed scripts.

---

# 13. DATA QUALITY AND RESEARCH STANDARDS

This is extremely important.

The application must prioritize historical accuracy and distinguish documented influence from interpretation.

Rules:

1. Never invent historical relationships.
2. Never claim an author was influenced by something without evidence.
3. Distinguish historical facts from literary interpretation.
4. Distinguish mythology from historical events.
5. Distinguish original publication dates from fictional chronology.
6. Record sources for important claims.
7. Prefer primary sources and scholarly publications.
8. Use reputable academic and museum resources.
9. Record uncertainty when historical evidence is incomplete.
10. Allow competing scholarly interpretations.

Potential research sources:

- Perseus Digital Library
- Internet Archive
- Project Gutenberg
- British Library
- Library of Congress
- Oxford Reference
- Stanford Encyclopedia of Philosophy
- JSTOR
- university publications
- museum collections
- original literary texts
- published author interviews

Do not scrape copyrighted books or reproduce substantial copyrighted text.

For modern franchises, use original summaries and properly attributed factual descriptions.

---

# 14. SEED DATA

The application must launch with a substantial initial dataset.

Do not populate the entire database with placeholders.

Create a carefully curated initial knowledge graph.

Minimum initial target:

- 25 mythological and cultural traditions.
- 40 philosophical and religious movements.
- 75 historical and literary works.
- 60 authors, philosophers, and creators.
- 25 fictional universes.
- 100 archetypes, themes, and concepts.
- 500 meaningful relationships.

These numbers are initial targets, not permission to generate fabricated content.

Prioritize a smaller, accurate dataset over a larger collection of invented connections.

Every important relationship should have a source or an explicitly identified interpretive basis.

Create seed scripts that can be extended as the project grows.

---

# 15. ADDITIONAL FEATURES

### A. Influence Trails

Allow users to select a starting entity and follow its influence through history.

Example:

Greek Mythology → Roman Mythology → Renaissance Literature → Shakespeare → Modern Fantasy.

### B. Cultural Comparison

Compare how different cultures approach the same mythological concept.

Example:
- Greek underworld.
- Egyptian Duat.
- Norse Hel.
- Christian Hell.
- Buddhist Naraka.

Display similarities, differences, and historical contexts.

### C. Worldbuilding Analysis

Explore how fictional universes construct:

- Cosmology.
- Religion.
- Politics.
- Geography.
- Species.
- Languages.
- Technology.
- History.
- Mythology.
- Social hierarchies.

Allow side-by-side comparisons.

### D. Creator Profiles

Explore a creator's influences, contemporaries, works, and subsequent impact.

Example: J.R.R. Tolkien.

Show:
- Historical and literary sources.
- Personal interests.
- Academic background.
- Major works.
- Contemporary authors.
- Later writers and franchises influenced by his work.

### E. Mythology Generator Explorer

Not a random AI mythology generator.

Instead, provide structured exploration of how myths are constructed.

Let users explore:
- Creation narratives.
- Pantheon structures.
- Divine genealogies.
- Cosmological models.
- Heroic traditions.
- Afterlife systems.
- Sacred symbols.

### F. Personal Research Collections

Allow users to build collections such as:

- Origins of Science Fiction.
- Roman Influences on Modern Fantasy.
- The Evolution of the Messiah Archetype.
- Mythology Behind Warhammer 40K.
- Ancient Sources of Modern Horror.

Allow notes, bookmarks, and export.

---

# 16. MAIN LANDING PAGE

The landing page should immediately communicate the scale and ambition of the project.

Hero heading:

**EVERY STORY HAS AN ORIGIN.**

Subtitle:

"Explore the interconnected mythology, literature, philosophy, and imagination that shaped the worlds we know."

Primary CTA:
EXPLORE THE ATLAS

Secondary CTA:
DISCOVER A CONNECTION

### Landing Page Sections

1. Interactive preview of the knowledge graph.
2. Featured mythological traditions.
3. The evolution of storytelling timeline.
4. Featured fictional universes.
5. Famous creators and their influences.
6. Unexpected connections.
7. Recently added discoveries.
8. Featured exploration trails.

Use atmospheric background artwork inspired by antique astronomical charts, manuscript illustrations, classical sculptures, and historical cartography.

Do not use copyrighted franchise artwork as a substitute for original design.

---

# 17. ADMINISTRATION AND CONTENT MANAGEMENT

Create an administrative interface.

Administrators should be able to:

- Create entities.
- Edit entities.
- Delete entities.
- Create relationships.
- Edit relationship classifications.
- Add citations.
- Add sources.
- Upload images.
- Manage categories.
- Review unverified relationships.
- Approve or reject proposed connections.
- Import structured JSON datasets.
- Export database content.

Create a relationship review queue.

New AI-generated relationships must never automatically become verified historical facts.

---

# 18. AI INTEGRATION — FUTURE EXPANSION

Design the system so an AI research assistant can eventually be integrated.

The assistant should be able to:

- Answer questions about an entity.
- Explain connections between two works.
- Generate influence trails.
- Summarize historical contexts.
- Compare mythological traditions.
- Suggest missing relationships for editorial review.
- Identify potentially incorrect or unsupported connections.
- Recommend additional entities to research.

The AI must retrieve information from the database and supporting sources.

It must not invent citations or present speculative relationships as confirmed.

---

# 19. DEVELOPMENT PHASES

Build the project incrementally.

### PHASE 1 — FOUNDATION

- Vue 3 application.
- TypeScript configuration.
- Tailwind styling.
- Navigation.
- Landing page.
- PostgreSQL database.
- Prisma schema.
- Entity and relationship models.
- Seed data.

### PHASE 2 — INTERACTIVE ATLAS

- D3.js graph visualization.
- Node categories.
- Relationship edges.
- Zoom and pan.
- Search.
- Node selection.
- Detail panels.
- Expandable connections.
- Relationship filters.

This phase is the core product milestone.

### PHASE 3 — EXPLORATION

- Timeline explorer.
- Entity pages.
- Creator profiles.
- Archetype explorer.
- Universal search.
- Influence trails.

### PHASE 4 — CONTENT AND RESEARCH

- Source management.
- Evidence records.
- Admin dashboard.
- Content verification.
- Import/export.

### PHASE 5 — ADVANCED FEATURES

- Comparison engine.
- Shortest-path discovery.
- Personal collections.
- AI research assistant.
- Advanced visualization.
- Graph export.

---

# 20. ENGINEERING REQUIREMENTS

- Use reusable Vue components.
- Maintain strict TypeScript types.
- Separate data access from presentation.
- Use composables for shared application logic.
- Implement proper loading and error states.
- Support responsive desktop, tablet, and mobile layouts.
- Use lazy loading for large datasets.
- Optimize graph rendering.
- Implement database indexes for search and relationships.
- Use pagination for large entity collections.
- Include automated tests.
- Validate API inputs.
- Implement authentication before exposing private collections.
- Ensure administrative operations require authorization.
- Never expose database credentials in frontend code.

The graph must support future expansion to tens of thousands of entities and relationships without requiring a complete architectural rewrite.

---

# 21. DELIVERABLES

Produce a complete working application, not just a design mockup.

Required deliverables:

1. Functional Vue 3 application.
2. Complete project structure.
3. PostgreSQL schema.
4. Prisma models and migrations.
5. Seed dataset.
6. Interactive knowledge graph.
7. Timeline explorer.
8. Entity detail pages.
9. Archetype explorer.
10. Search system.
11. Admin interface.
12. API documentation.
13. Environment configuration example.
14. Docker configuration.
15. README with setup and deployment instructions.

Include sample data demonstrating meaningful relationships between ancient mythology, classical literature, Shakespeare, Tolkien, Dune, Star Wars, and Warhammer 40K.

### FINAL DEVELOPMENT INSTRUCTION

Think of this as building a permanent digital atlas of human imagination.

The most important feature is not the number of entries. It is the quality and discoverability of the connections.

A user should be able to start with a Roman god, discover the Greek deity behind that tradition, explore the classical literature surrounding it, follow the Renaissance reinterpretations, discover Shakespearean themes, and eventually arrive at a modern science fiction universe that shares some of those ideas.

Every click should open another door.

Build an application that makes the history of human storytelling feel like one enormous, interconnected world.