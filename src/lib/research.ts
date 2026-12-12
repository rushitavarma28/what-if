import type { BaselineFact, VisualTheme } from './types';

const W = (t: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`;
const F = (year: number, title: string, description: string, src: string): BaselineFact => ({ year, title, description, sourceTitle: src, sourceUrl: W(src) });

export interface BranchSpec {
  label: string; name: string; summary: string; assumptions: string[];
  events: [number, string, string, number][]; // year, title, description, confidence
}
export interface Topic {
  match: RegExp; category: string; theme: VisualTheme; period: string; region: string;
  keywords: string; baseline: BaselineFact[]; divergenceYear: number; divergenceLabel: string;
  branchSpecs: BranchSpec[]; coverageNote: string; gaps: string[];
  variantNames: [string, string, string];
}

export const TOPICS: Topic[] = [
  {
    match: /internet|world wide web|computer network|\bweb\b/i,
    category: 'TECHNOLOGY AND AI', theme: 'circuit',
    period: '1837–1995 · actual development', region: 'Britain · United States · Europe',
    keywords: 'History of the Internet',
    divergenceYear: 1850, divergenceLabel: 'A comparable packet network becomes available in 1850',
    coverageNote: 'Covers the documented chain that made the real internet possible — telegraphy, computing theory, packet switching, ARPANET, TCP/IP and the Web. It is a relevance-filtered baseline, not a complete history of computing.',
    gaps: ['Regional telegraph administrations and private cable companies are summarised, not enumerated.', 'Social and cultural uses of the 1990s Web are outside the baseline period.'],
    variantNames: ['The Archivist State', 'The Packet Merchant', 'The Wired Republic of Letters'],
    baseline: [
      F(1837, 'Electric telegraph patented in England', 'Cooke and Wheatstone patent an electric telegraph; Morse demonstrates his system in the United States in the 1840s. Long-distance electrical signalling becomes practical.', 'Electric telegraph'),
      F(1844, 'First long-distance telegraph line', 'Morse sends the first message on the Washington–Baltimore line. Governments, railways and newspapers adopt telegraphy rapidly.', 'Morse code'),
      F(1866, 'Durable transatlantic cable completed', 'After earlier failures, a lasting cable links Ireland and North America, cutting message time from weeks to minutes.', 'Transatlantic telegraph cable'),
      F(1936, 'Turing formalises computation', 'Alan Turing publishes “On Computable Numbers”, defining the universal computing machine.', 'On Computable Numbers'),
      F(1969, 'ARPANET connects its first nodes', 'Four US research sites exchange the first host-to-host messages using packet switching, proposed independently by Paul Baran and Donald Davies.', 'ARPANET'),
      F(1974, 'TCP/IP published', 'Vint Cerf and Bob Kahn publish the TCP/IP design, allowing different networks to interconnect.', 'Vint Cerf'),
      F(1983, 'ARPANET adopts TCP/IP', 'Standardisation on TCP/IP on 1 January 1983 is often treated as the birth of the modern internet.', 'Internet Protocol'),
      F(1991, 'World Wide Web released at CERN', 'Tim Berners-Lee releases the Web. Public browsing follows in the mid-1990s.', 'World Wide Web'),
    ],
    branchSpecs: [
      { label: 'BRANCH A', name: 'The Institutional Network', summary: 'Governments and universities adopt the network first. Ordinary citizens reach it slowly, through libraries, universities and licensed post offices.', assumptions: ['1850s computing is mechanical and clerical, not electronic', 'State control precedes commercial access'], events: [[1852, 'Packet standards codified', 'Telegraph administrations agree common codes for routing addressed message packets.', .55], [1861, 'University exchange network', 'Scholars share calculations and catalogue data across borders.', .5], [1874, 'Licensed public wire service', 'A public message service opens, but traffic is charged, licensed and logged.', .45], [1891, 'Census data by wire', 'Statistical offices pool population and trade figures across the network.', .42]] },
      { label: 'BRANCH B', name: 'The Commercial Wire', summary: 'Entrepreneurs build a marketplace decades early — booms, fraud, advertising and regulation included.', assumptions: ['Private capital funds expansion ahead of state science', 'Commercial pressure shapes the standards'], events: [[1850, 'A commercial packet service opens', 'Businesses in London and New York pay by the packet for routed messages.', .5], [1857, 'Share prices move in minutes', 'Traders at both ends of the Atlantic cable price the same securities almost simultaneously.', .55], [1869, 'Packet advertising begins', 'Firms buy “packet space” much as they later bought newspaper columns.', .48], [1883, 'First network panic', 'Duplicate, forged and misrouted messages spread faster than clerks can verify them.', .4]] },
      { label: 'BRANCH C', name: 'The Republic of Letters, Wired', summary: 'Libraries and journals interconnect first. Publishing and science change before shopping does.', assumptions: ['Scholars and libraries are the earliest mass users', 'Peer review adapts to network speed'], events: [[1855, 'Journals arrive by wire', 'Library subscribers receive articles days rather than months after acceptance.', .52], [1870, 'Shared star catalogues', 'Astronomers pool nightly observations, accelerating variable-star research.', .5], [1885, 'International storm-warning wire', 'Weather observations cross oceans by packet, giving ships earlier warnings.', .55], [1901, 'Reference desks go networked', 'Public libraries offer free network lookup — a Victorian search desk.', .45]] },
    ],
  },
  {
    match: /dinosaur|extinct|asteroid/i,
    category: 'SCIENCE AND DISCOVERY', theme: 'nature',
    period: '66 million years ago – present', region: 'Global',
    keywords: 'Cretaceous–Paleogene extinction event',
    divergenceYear: -66000000, divergenceLabel: 'The Chicxulub impact never occurs; non-avian dinosaurs survive',
    coverageNote: 'Follows the mainstream geological consensus: the K–Pg extinction at 66 million years ago, the Chicxulub impact evidence, and birds as surviving theropod dinosaurs. Numbers after the divergence are speculative ranges, not measurements.',
    gaps: ['Local extinction patterns across continents are summarised.', 'Any human-era outcome is deeply speculative and labelled as such.'],
    variantNames: ['The Feathered Dominion', 'The Giant’s World', 'The Continued Cretaceous'],
    baseline: [
      F(-68000000, 'Late Cretaceous ecosystems intact', 'Non-avian dinosaurs dominate large land-animal niches. Mammals are mostly small and nocturnal.', 'Late Cretaceous'),
      F(-66000000, 'K–Pg extinction event', 'Roughly three-quarters of species disappear, including all non-avian dinosaurs. Evidence includes the Chicxulub crater, iridium layer and impact signatures.', 'Cretaceous–Paleogene extinction event'),
      F(-66000000, 'Chicxulub impact', 'An asteroid strikes the Yucatán region. Global cooling, darkness and collapsed food webs follow.', 'Chicxulub crater'),
      F(-160000000, 'Birds evolve from theropods — much earlier', 'Avian dinosaurs appear in the Jurassic. Birds are the living remnant of Dinosauria.', 'Bird'),
      F(1800, 'Fossil dinosaurs recognised scientifically', 'Early 19th-century finds lead Richard Owen to coin “Dinosauria” in 1842.', 'Dinosaur'),
      F(1990, 'Impact hypothesis tested globally', 'The Alvarez iridium hypothesis (1980) and crater identification make the impact the leading explanation.', 'Alvarez hypothesis'),
    ],
    branchSpecs: [
      { label: 'BRANCH A', name: 'Dominance Continues', summary: 'Large dinosaurs retain major niches. Mammals stay smaller for far longer; no primate-dominated world emerges on schedule.', assumptions: ['Impact winter simply never happens', 'No equivalent extinction replaces it'], events: [[-65000000, 'Recovery without mammals in charge', 'Flowering plants spread in a dinosaur world; mammals diversify only in small niches.', .5], [-10000000, 'Giants persist, specialists shift', 'Climate change reshapes ranges, but large herbivores and predators remain dinosaurian.', .45], [-2000000, 'Ice ages in a dinosaur world', 'Pleistocene cooling stresses megafauna everywhere, as it did in real history.', .4]] },
      { label: 'BRANCH B', name: 'Feathered Intelligence', summary: 'Small, social, bird-like dinosaurs evolve larger brains. Cognition, not size, becomes the competitive frontier.', assumptions: ['Encephalisation continues in intelligent theropod lineages', 'Tool use emerges without hands — claws, beaks and carried objects'], events: [[-30000000, 'Tool-using feathered dinosaurs', 'Corvid-like dinosaurs fashion hooks and carry objects with dexterous forelimbs.', .35], [-5000000, 'Fire, cautiously', 'A dinosaur lineage learns controlled fire — and the dangers of being flammable.', .3], [0, 'A non-human civilisation question', 'Whether any lineage reaches symbolic culture is unknowable; the branch poses the question, not the answer.', .2]] },
      { label: 'BRANCH C', name: 'The Human Question, Deferred', summary: 'Hominins may still evolve — into a world already crowded with competitors that never vacated it.', assumptions: ['Primates still arise in tropical forests', 'Competition, not absence, shapes hominin evolution'], events: [[-10000000, 'Apes diversify under dinosaur skies', 'Forest primates evolve alongside large predators and grazers.', .4], [-300000, 'Homo meets the giants', 'Early tool-making hominins compete with predators that never went extinct.', .3], [0, 'No guaranteed ascendancy', 'Human dominance was contingent. Here it is contested from the first day.', .25]] },
    ],
  },
  {
    match: /roman empire|rome survived|roman/i,
    category: 'ALTERNATE HISTORY', theme: 'empire',
    period: '117 – 1453 · Roman and Byzantine record', region: 'Mediterranean world',
    keywords: 'Fall of the Western Roman Empire',
    divergenceYear: 476, divergenceLabel: 'The Western Roman Empire does not collapse in 476',
    coverageNote: 'Baseline covers political fragmentation in the West, survival of the Eastern (Byzantine) Empire to 1453, and the institutional continuities historians debate. “Fall” is itself contested — the baseline says so.',
    gaps: ['Regional variation across Gaul, Hispania, Africa and Italy is compressed.', 'Economic data for late antiquity are estimates with wide uncertainty.'],
    variantNames: ['The Reformed Empire', 'The Senatorial Commonwealth', 'The Two Crowns'],
    baseline: [
      F(117, 'Empire at greatest extent', 'Trajan’s empire reaches its largest territorial extent, from Britain to Mesopotamia.', 'Trajan'),
      F(212, 'Citizenship extended empire-wide', 'Caracalla grants Roman citizenship to nearly all free inhabitants.', 'Constitutio Antoniniana'),
      F(330, 'Constantinople founded', 'Constantine refounds Byzantium as a capital in the East; power shifts eastward over time.', 'Constantinople'),
      F(410, 'Sack of Rome', 'Visigothic forces sack Rome. The shock is immense; the Eastern state continues.', 'Sack of Rome (410)'),
      F(476, 'Last western emperor deposed', 'Romulus Augustulus is deposed. Historians debate whether this “fall” or earlier transformations matter most.', 'Romulus Augustulus'),
      F(1453, 'Constantinople falls', 'The Eastern Roman (Byzantine) Empire ends after nearly a millennium of continuity.', 'Fall of Constantinople'),
    ],
    branchSpecs: [
      { label: 'BRANCH A', name: 'The Reformed Empire', summary: 'The West survives by reforming taxation, the army and succession — becoming leaner and more federal.', assumptions: ['Reform succeeds where 476 failed', 'Eastern support continues'], events: [[500, 'Federal reform', 'Provinces gain fiscal autonomy in exchange for fixed military contributions.', .45], [700, 'A Mediterranean customs union', 'Imperial tolls standardise trade from Syria to Hispania.', .4], [1100, 'Steam is a workshop curiosity', 'Engineers experiment, but cheap labour and guild rules limit adoption.', .35]] },
      { label: 'BRANCH B', name: 'The Senatorial Commonwealth', summary: 'Emperors fade; the Senate becomes a real legislature. Rome becomes a republic in imperial dress.', assumptions: ['Succession crises end by constitutionalising power', 'The army is brought under civil budgets'], events: [[550, 'Civil list for the army', 'Senatorial budgets, not generals, fund the legions.', .4], [800, 'Courts before crowns', 'Roman law courts arbitrate between provinces — a legal empire first.', .38], [1200, 'Representative machinery spreads', 'Provincial assemblies demand the hearing Rome normalised.', .35]] },
      { label: 'BRANCH C', name: 'Two Crowns, One Law', summary: 'East and West endure as rival partners. Law, coinage and canals bind them even when politics divides them.', assumptions: ['Neither half monopolises survival', 'Shared legal code outlasts shared emperors'], events: [[600, 'The canal century begins', 'Jointly funded canals link the Danube, Nile and Euphrates systems.', .42], [900, 'A common commercial law', 'Merchants use one maritime code from Alexandria to Ravenna.', .4], [1400, 'Printing meets the scriptorium', 'Movable type arrives into a literate, legally unified market.', .38]] },
    ],
  },
  {
    match: /electricity disappeared|no electricity|electricity.*vanish|blackout/i,
    category: 'TECHNOLOGY AND AI', theme: 'circuit',
    period: '1800s – present · electrical revolution', region: 'Global',
    keywords: 'Electrification History of electric power',
    divergenceYear: 2026, divergenceLabel: 'Electricity stops working worldwide, for reasons unknown',
    coverageNote: 'Baseline is the documented electrification sequence. Forward outcomes are scenario reasoning with stated assumptions — grid engineers, hospitals and water systems are real dependencies; specific casualty or economic figures are NOT invented here.',
    gaps: ['No precise economic-loss figure is presented, because none can be derived honestly in this interface.', 'Duration of the outage changes everything; the branch assumes it is permanent.'],
    variantNames: ['The Mechanical Century', 'The Slow World', 'The Steam Restoration'],
    baseline: [
      F(1800, 'Voltaic pile demonstrated', 'Volta’s pile provides the first sustained electric current.', 'Voltaic pile'),
      F(1831, 'Electromagnetic induction', 'Faraday demonstrates induction — the principle behind generators and transformers.', 'Electromagnetic induction'),
      F(1879, 'Practical incandescent lamp', 'Edison demonstrates a durable high-resistance lamp; systems, not just bulbs, follow.', 'Incandescent light bulb'),
      F(1882, 'First central power stations', 'Edison’s Pearl Street station and rivals begin supplying electrical districts.', 'Pearl Street Station'),
      F(1965, 'Grids interconnect nationally', 'Large alternating-current networks pool generation across regions.', 'Electrical grid'),
      F(2020, 'Electricity underpins daily systems', 'Water, hospitals, finance, communications and food logistics all assume continuous power.', 'Electric power system'),
    ],
    branchSpecs: [
      { label: 'BRANCH A', name: 'The Mechanical Century', summary: 'Steam, hydraulics, clockwork and pneumatics are revived at fever pitch. Engineering restarts from 19th-century principles with 21st-century knowledge.', assumptions: ['The failure is permanent and unexplained', 'Mechanical and chemical knowledge is retained'], events: [[2026, 'The quiet week', 'Grids fall silent. Hospitals switch to stored fuel and manual records within hours.', .6], [2027, 'Water and wheels', 'Steam pumps and gravity-fed water systems are rebuilt in cities first.', .5], [2035, 'The pneumatic city', 'Tubes, belts and flywheels move goods; clocks coordinate what packets once did.', .42]] },
      { label: 'BRANCH B', name: 'The Slow World', summary: 'Society reorganises around distance and daylight. Communication returns to print, courier and semaphore speed.', assumptions: ['Return to pre-electric communication speeds', 'Urban density falls gradually, painfully'], events: [[2026, 'News travels at horse speed', 'Printed bulletins and couriers replace broadcasts overnight.', .55], [2030, 'Daylight economies', 'Work, school and markets re-sync to season and sun.', .5], [2050, 'Smaller cities, denser towns', 'Food grown within a day’s cart journey becomes the planning unit.', .4]] },
      { label: 'BRANCH C', name: 'The Steam Restoration', summary: 'The 19th century’s hardest-working machines return — this time built by people who know thermodynamics properly.', assumptions: ['Steam engineering matures fast with modern materials science', 'New failure modes (boilers) are learned publicly'], events: [[2027, 'Boiler schools open', 'States rush to train steam engineers who barely existed a year before.', .52], [2032, 'Rail supremacy restored', 'Railways become the freight and passenger backbone again.', .48], [2045, 'Computers, mechanical edition', 'Difference engines and punched-card systems run payrolls at warehouse scale.', .38]] },
    ],
  },
  {
    match: /mars|colon.*1960|moon race|space race/i,
    category: 'SPACE AND THE UNIVERSE', theme: 'cosmic',
    period: '1957 – 1975 · space race', region: 'United States · Soviet Union · Earth orbit',
    keywords: 'Space Race Apollo program',
    divergenceYear: 1961, divergenceLabel: 'A crewed Mars programme is funded and flown in the 1960s–70s',
    coverageNote: 'Baseline follows the documented space race: Sputnik, Gagarin, Apollo 11, and the real cancellations that followed. Mars transit physics (radiation, life support, propulsion) is represented honestly as the binding constraint.',
    gaps: ['A 1960s Mars landing required technology that did not exist; the branch states what must be assumed.', 'Soviet Mars plans are documented in outline; details remain partially archival.'],
    variantNames: ['The Mars Generation', 'The Permanent Outpost', 'The Rival Flags'],
    baseline: [
      F(1957, 'Sputnik 1 launched', 'The Soviet Union launches the first artificial satellite. The space race becomes a geopolitical contest.', 'Sputnik 1'),
      F(1961, 'Gagarin orbits Earth', 'Yuri Gagarin becomes the first human in space.', 'Yuri Gagarin'),
      F(1961, 'Kennedy commits to the Moon', 'The United States commits to landing on the Moon before the decade is out.', 'Moon landing'),
      F(1969, 'Apollo 11 lands on the Moon', 'Armstrong and Aldrin land in the Sea of Tranquility.', 'Apollo 11'),
      F(1972, 'Apollo programme ends', 'Apollo 17 is the last lunar landing. Budgets and political will contract sharply.', 'Apollo 17'),
      F(1976, 'Viking reaches Mars uncrewed', 'Robotic orbiters and landers characterise Mars, while crewed plans stall on cost and risk.', 'Viking program'),
    ],
    branchSpecs: [
      { label: 'BRANCH A', name: 'The Mars Generation', summary: 'Von Braun-style plans win funding. Landing is possible only with wartime-scale budgets and accepted risk.', assumptions: ['Chemical propulsion with orbital assembly', 'Political will survives two administrations'], events: [[1965, 'Nuclear upper stages tested in orbit', 'Crewed upper-stage trials proceed despite safety protests.', .45], [1971, 'First Mars expedition departs', 'A multi-ship flotilla begins the long transit with no rescue option.', .4], [1973, 'Landing in Elysium', 'A crew lands — resupply and return take years, not days.', .35]] },
      { label: 'BRANCH B', name: 'The Permanent Outpost', summary: 'Mars is treated like an Antarctic station that cannot be evacuated. Rotation, growing food and local manufacture become the programme.', assumptions: ['Supply ships continue for decades', 'In-situ resource use is developed early'], events: [[1975, 'Greenhouse module pressurised', 'Crews grow calories under lamps; diets are engineered before they are enjoyed.', .42], [1985, 'Local propellant plant', 'Methane and oxygen made from Martian air and water ice — if the chemistry holds at scale.', .38], [2000, 'A second generation born off-world', 'Children who have never seen Earth nowhere in this branch is treated as an endpoint to examine, not celebrate blindly.', .3]] },
      { label: 'BRANCH C', name: 'The Rival Flags', summary: 'Two programmes race to Mars. Duplication wastes resources — and keeps both honest.', assumptions: ['Soviet crewed Mars effort is funded in parallel', 'Racing sustains budgets both sides later regret'], events: [[1968, 'Two Mars programmes announced', 'Each side publishes its architecture; engineers critique the rival’s openly.', .45], [1974, 'First landing, second programme landing', 'Who arrives first matters less than the mutual rescue agreements signed beforehand.', .4], [1985, 'A shared safety regime', 'Rival outposts adopt common distress protocols — cooperation forced by physics.', .42]] },
    ],
  },
  {
    match: /alien|extraterrestrial|contact.*life|discovered life/i,
    category: 'SPACE AND THE UNIVERSE', theme: 'cosmic',
    period: '1960 – present · search for extraterrestrial intelligence', region: 'Earth · global observatories',
    keywords: 'Search for extraterrestrial intelligence',
    divergenceYear: 2027, divergenceLabel: 'A credible signal from an extraterrestrial civilisation is detected tomorrow',
    coverageNote: 'Baseline covers Project Ozma, the wow signal investigation, exoplanet detection and the Kepler/TESS surveys. Message content is never invented: branches specify what kinds of signal would change the situation.',
    gaps: ['Detection statistics (Drake equation terms) span orders of magnitude; no single probability is asserted.', 'Human reactions are modelled as ranges of institutional behaviour, not predictions.'],
    variantNames: ['The Listening World', 'The Reply Debate', 'The Quiet Sky Coalition'],
    baseline: [
      F(1961, 'Drake equation proposed', 'Frank Drake proposes a way to organise the unknowns in estimating communicative civilisations.', 'Drake equation'),
      F(1974, 'Arecibo message sent', 'A symbolic message is transmitted toward cluster M13. It cannot receive a reply for millennia, if ever.', 'Arecibo message'),
      F(1977, '“Wow!” signal recorded', 'A strong narrowband signal is detected once and never repeats. It remains unexplained, not confirmed as alien.', 'Wow! signal'),
      F(1992, 'First exoplanets confirmed', 'Planets around another star are confirmed, opening the modern era of exoplanet science.', 'Exoplanet'),
      F(2018, 'Kepler completes its survey', 'Thousands of exoplanets are catalogued, many in habitable zones of their stars.', 'Kepler space telescope'),
      F(2024, 'Atmospheric biosignature searches continue', 'Telescopes probe exoplanet atmospheres; no confirmed extraterrestrial life has been announced.', 'Biosignature'),
    ],
    branchSpecs: [
      { label: 'BRANCH A', name: 'The Listening World', summary: 'A repeatable signal is verified. Humanity argues — in public, in real time — about what to do.', assumptions: ['Signal repeats and is independently confirmed', 'Content is initially undecipherable'], events: [[2027, 'Verification week', 'Observatories worldwide confirm the same source. Speculation outruns evidence for months.', .5], [2028, 'A decode protocol', 'Mathematicians, linguists and engineers publish an open verification process.', .45], [2035, 'Listening becomes policy', 'Planetary protection and contact protocols enter law in dozens of states.', .4]] },

      { label: 'BRANCH B', name: 'The Reply Debate', summary: 'The signal contains structure. The argument is no longer “are they there?” but “who speaks for Earth?”', assumptions: ['Signal encodes mathematics at minimum', 'No state accepts another’s right to reply unilaterally'], events: [[2027, 'Structure found', 'Repeating mathematical sequences rule out most natural explanations.', .48], [2029, 'The reply charter debate', 'Institutions argue over authority, risk and representation — with no agreed answer.', .45], [2040, 'A cautious answer', 'A reply is sent by broad international process, or deliberately not sent. Both are branch endpoints to weigh.', .35]] },
      { label: 'BRANCH C', name: 'The Quiet Sky Coalition', summary: 'Fear of hostile attention — or of manipulation — wins. Civilisations agree to listen and say nothing.', assumptions: ['Risk arguments prevail politically', 'Detection technology improves anyway'], events: [[2027, 'Deliberate silence advocated', 'Astronomers and governments debate transmission restraint in earnest.', .45], [2032, 'Leakage discipline', 'Planetary radar and beacons are regulated as contact-relevant emissions.', .4], [2050, 'Two skies', 'We listen privately and publicly at once — openness and silence in permanent tension.', .38]] },
    ],
  },
];

/* ---------- live research (Wikipedia API, no key) ---------- */
export interface LiveHit { title: string; extract: string; url: string; }

export async function liveResearch(query: string): Promise<LiveHit[]> {
  const q = query.replace(/what if/gi, '').trim().slice(0, 80);
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=5&format=json&origin=*`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Wikipedia search failed (${res.status})`);
  const data: any = await res.json();
  const hits: LiveHit[] = [];
  for (const h of (data.query?.search ?? [])) {
    const detail = await fetch(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&exintro=1&redirects=1&titles=${encodeURIComponent(h.title)}&format=json&origin=*`).then(r => r.json()).catch(() => null);
    const pages = detail?.query?.pages ?? {};
    const page = Object.values(pages)[0] as any;
    hits.push({ title: h.title, extract: (page?.extract ?? h.snippet ?? '').replace(/<[^>]+>/g, '').slice(0, 600), url: W(h.title) });
  }
  return hits;
}

/* ---------- generic structured interpretation for any prompt ---------- */
export function classify(prompt: string): { category: string; theme: VisualTheme; topic?: Topic } {
  const topic = TOPICS.find(t => t.match.test(prompt));
  if (topic) return { category: topic.category, theme: topic.theme, topic };
  const p = prompt.toLowerCase();
  if (/mars|planet|star|space|alien|moon|orbit/.test(p)) return { category: 'SPACE AND THE UNIVERSE', theme: 'cosmic' };
  if (/climate|earth|ocean|forest|species|environment/.test(p)) return { category: 'ENVIRONMENT AND CLIMATE', theme: 'nature' };
  if (/money|econom|trade|market|city|government|war|empire|king|president/.test(p)) return { category: 'ECONOMICS AND SOCIETY', theme: 'civic' };
  if (/ai |artificial intelligence|robot|computer|digital|internet/.test(p)) return { category: 'TECHNOLOGY AND AI', theme: 'circuit' };
  if (/discover|science|invent|cure|energy|lightning|antibiotic|vaccine/.test(p)) return { category: 'SCIENCE AND DISCOVERY', theme: 'archival' };
  if (/i |my |me |job|marry|move|study|career/.test(p) && p.length < 90) return { category: 'PERSONAL HYPOTHETICALS', theme: 'personal' };
  if (/dragon|magic|wizard|kingdom of|fictional|story|character/.test(p)) return { category: 'FICTIONAL UNIVERSES', theme: 'fictional' };
  if (/\d{4}|century|empire|ancient|war|revolution/.test(p)) return { category: 'ALTERNATE HISTORY', theme: 'archival' };
  return { category: 'CUSTOM SCENARIOS', theme: 'archival' };
}

const clean = (s: string) => s.trim().replace(/\s+/g, ' ');

export function genericTopic(prompt: string, cls: ReturnType<typeof classify>): Topic {
  const subject = clean(prompt.replace(/what if/i, '').replace(/\?$/, '')).slice(0, 90) || 'this divergence';
  const now = new Date().getFullYear();
  const isPersonal = cls.category === 'PERSONAL HYPOTHETICALS';
  const ev = (off: number, a: string, b: string, c: string, conf: number): [number, string, string, number][] =>
    [[now + off, a, b, conf], [now + off + 4, b, c, Math.max(.2, conf - .07)]];
  const specs: BranchSpec[] = [
    { label: 'BRANCH A', name: 'The gradual path', summary: 'The change arrives slowly and is absorbed by existing institutions. Consequences compound quietly.', assumptions: ['Institutions adapt rather than collapse', 'The change is permanent but not instantaneous'], events: [[now + 1, 'First-order effects', `Daily life reorganises around one fact: ${subject}.`, .5], [now + 6, 'Second-order effects', 'Markets, habits and rules built on the new fact begin to diverge from the old timeline.', .42], [now + 15, 'A settled difference', 'A generation grows up taking the divergent world for granted.', .36]] },
    { label: 'BRANCH B', name: 'The contested path', summary: 'The change is fought over. Winners, losers and compromises — none of them inevitable.', assumptions: ['Interests conflict over the new reality', 'No single outcome is predetermined'], events: [[now + 1, 'The argument begins', `Voices divide over ${subject} — opportunity to some, threat to others.`, .5], [now + 5, 'Compromises and reversals', 'Policy swings, experiments and backlash shape the middle period.', .4], [now + 18, 'An uneven settlement', 'The world keeps some gains and some scars from the contest.', .34]] },
    { label: 'BRANCH C', name: 'The unexpected path', summary: 'The largest consequence is the one nobody forecast. Small change, strange destination.', assumptions: ['The change interacts with unrelated trends', 'Forecasts fail in instructive ways'], events: [[now + 2, 'An unrelated trend accelerates', `Something else entirely speeds up because ${subject} changed the incentives.`, .45], [now + 9, 'The surprise becomes structure', 'What began as side effect becomes load-bearing.', .36], [now + 22, 'A world sideways from ours', 'Familiar on the surface; different everywhere it matters.', .3]] },
  ];
  void ev;
  return {
    match: /never/, category: cls.category, theme: cls.theme,
    period: isPersonal ? 'Your life-course, from the decision point onward' : `${now - 60} – ${now} · documented context`,
    region: isPersonal ? 'Personal — your choices, people and places' : 'Relevant places named or implied by the question',
    keywords: subject, divergenceYear: now,
    divergenceLabel: isPersonal ? `You choose the divergent path: ${subject}` : `Imagine: ${subject}`,
    coverageNote: isPersonal
      ? 'Personal hypotheticals have no public archive. The baseline is your stated situation; every forward event is a labelled possibility with assumptions you can edit in the Temporal Console.'
      : 'No curated historical dossier exists for this exact question, so the engine builds a structured interpretation: stated assumptions, three causal branches, and live Wikipedia sources where a connection could be fetched. Forward events are hypotheses, not history.',
    gaps: ['Specific historical claims for this topic were not verified beyond the linked sources — open them and judge.', 'Forward-looking events are scenario reasoning, with confidence shown as uncertainty, not probability.'],
    variantNames: ['The Gradual Self', 'The Contested Path', 'The Unexpected Life'],
    baseline: [],
    branchSpecs: specs,
  };
}
