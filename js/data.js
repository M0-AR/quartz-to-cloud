// All content for Quartz to Cloud. Facts are public; wording is original.
const SITE = 'Quartz to Cloud';

const SOURCES = {
  h100: ['NVIDIA · H100 Tensor Core GPU product page', 'https://www.nvidia.com/en-us/data-center/h100/'],
  hopper: ['NVIDIA · Hopper architecture in depth (developer blog)', 'https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/'],
  cuda: ['NVIDIA · CUDA C++ Programming Guide', 'https://docs.nvidia.com/cuda/cuda-c-programming-guide/'],
  b200: ['NVIDIA · Blackwell platform', 'https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/'],
  nv10k: ['NVIDIA · Annual reports and SEC filings', 'https://investor.nvidia.com/financial-info/sec-filings/default.aspx'],
  nvus: ['NVIDIA blog · AI supercomputers to be built in the US (2025)', 'https://blogs.nvidia.com/blog/nvidia-manufacture-american-made-ai-supercomputers-us/'],
  cowos: ['TSMC · CoWoS advanced packaging', 'https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/cowos.htm'],
  tsmc: ['TSMC · Company profile', 'https://www.tsmc.com/english/aboutTSMC/company_profile'],
  euv: ['ASML · EUV lithography systems', 'https://www.asml.com/en/products/euv-lithography-systems'],
  asml: ['ASML · Our history', 'https://www.asml.com/en/company/about-asml/history'],
  hbm: ['JEDEC · High Bandwidth Memory (HBM3) standard JESD238', 'https://www.jedec.org/standards-documents/docs/jesd238a'],
  hynix: ['SK hynix · Newsroom (HBM)', 'https://news.skhynix.com/'],
  micron: ['Micron · HBM3E', 'https://www.micron.com/products/memory/hbm/hbm3e'],
  mi300: ['AMD · Instinct MI300X accelerator', 'https://www.amd.com/en/products/accelerators/instinct/mi300/mi300x.html'],
  tpu: ['Google Cloud · Introduction to Cloud TPU', 'https://cloud.google.com/tpu/docs/intro-to-tpu'],
  tpupaper: ['Jouppi et al. · In-Datacenter Performance Analysis of a TPU (ISCA 2017)', 'https://arxiv.org/abs/1704.04760'],
  usgs: ['USGS · Mineral Commodity Summaries', 'https://www.usgs.gov/centers/national-minerals-information-center/mineral-commodity-summaries'],
  wafer: ['SUMCO · How silicon wafers are made', 'https://www.sumcosi.com/english/products/process/'],
  wacker: ['WACKER · Polysilicon', 'https://www.wacker.com/cms/en-us/products/brands/polysilicon/polysilicon.html'],
  abf: ['Ajinomoto · Build-up film (ABF)', 'https://www.ajinomoto.com/aboutus/abf'],
  amkorvn: ['Amkor · Vietnam factory', 'https://amkor.com/locations/vietnam/'],
  geforce: ['NVIDIA · GeForce 256, the first GPU (1999)', 'https://www.nvidia.com/en-us/about-nvidia/corporate-timeline/'],
  lam: ['Lam Research · Etch', 'https://www.lamresearch.com/products/our-processes/etch/'],
  kla: ['KLA · Process control', 'https://www.kla.com/products'],
  adv: ['Advantest · SoC test systems', 'https://www.advantest.com/en/products/soc-test-system/'],
  amat: ['Applied Materials · Deposition', 'https://www.appliedmaterials.com/us/en/semiconductor.html'],
  tel: ['Tokyo Electron · Coater/developer', 'https://www.tel.com/product/'],
  disco: ['DISCO · Dicing and grinding', 'https://www.disco.co.jp/eg/products/'],
  ti: ['Texas Instruments · Multiphase power for processors', 'https://www.ti.com/power-management/multi-channel-ics-pmic/overview.html'],
  supermicro: ['Supermicro · GPU servers', 'https://www.supermicro.com/en/products/gpu'],
  h200: ['NVIDIA · H200 Tensor Core GPU', 'https://www.nvidia.com/en-us/data-center/h200/'],
  rtx4090: ['NVIDIA · GeForce RTX 4090 specifications', 'https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4090/'],
  intelmax: ['Intel · Data Center GPU Max 1550 specifications', 'https://www.intel.com/content/www/us/en/products/sku/232873/intel-data-center-gpu-max-1550/specifications.html'],
  tpuv5p: ['Google Cloud · TPU v5p', 'https://docs.cloud.google.com/tpu/docs/v5p'],
  n5pitch: ['SemiAnalysis · TSMC’s 3nm conundrum (N5 gate, fin and metal pitch)', 'https://newsletter.semianalysis.com/p/tsmcs-3nm-conundrum-does-it-even'],
  tsmc2nm: ['TSMC · 2nm technology (nanosheet transistors, volume production 4Q25)', 'https://www.tsmc.com/english/dedicatedFoundry/technology/logic/l_2nm'],
  tpuh100: ['TechPowerUp · NVIDIA H100 SXM5 80 GB specifications (boost clock)', 'https://www.techpowerup.com/gpu-specs/h100-sxm5-80-gb.c3900'],
  silicon: ['Wikipedia · Silicon (crystal structure, lattice constant)', 'https://en.wikipedia.org/wiki/Silicon'],
  tcount: ['Wikipedia · Transistor count (Intel 4004: 2,250 transistors, 10 µm, 12 mm²)', 'https://en.wikipedia.org/wiki/Transistor_count'],
  chrono: ['Wikipedia · Microprocessor chronology (Intel 4004 clock)', 'https://en.wikipedia.org/wiki/Microprocessor_chronology'],
  epa: ['US EPA · Particulate matter basics (a hair is about 70 µm)', 'https://www.epa.gov/pm-pollution/particulate-matter-pm-basics'],
  nanowerk: ['Nanowerk · How big is a micron? (cells, viruses, DNA)', 'https://www.nanowerk.com/nanotechnology-glossary/micrometer.php']
};

const REGIONS = {
  US: { name: 'United States', focus: 'Design, tools and systems', lon: -121.95, lat: 37.37, src: 'nv10k nvus lam kla',
    text: 'Most of the chip architects are here: NVIDIA, AMD, Intel and Google draw the circuits, and Synopsys and Cadence write the software they draw with. Lam, Applied Materials and KLA build fab tools that ship worldwide.' },
  NL: { name: 'Netherlands', focus: 'The scanner', lon: 5.4, lat: 51.4, src: 'euv asml',
    text: 'ASML in Veldhoven assembles the only EUV lithography machines on the market. Parts arrive from hundreds of suppliers; finished machines leave in dozens of freight containers.' },
  DE: { name: 'Germany', focus: 'Optics, lasers, glass, silicon', lon: 10.1, lat: 48.8, src: 'euv wacker',
    text: 'ZEISS grinds the EUV mirrors, TRUMPF builds the laser that makes EUV light, SCHOTT supplies ultra-stable glass-ceramic, and WACKER refines silicon to eleven nines of purity.' },
  FR: { name: 'France', focus: 'Ultrapure gases', lon: 2.35, lat: 48.85, src: '',
    text: 'Air Liquide supplies nitrogen, hydrogen and specialty gases, often from plants built right next to a customer’s fab.' },
  JP: { name: 'Japan', focus: 'Wafers, chemicals, test', lon: 139.75, lat: 35.68, src: 'wafer abf adv',
    text: 'Japan quietly supplies a lot of the “in-between”: wafers (SUMCO, Shin-Etsu), substrate film (Ajinomoto), substrates (IBIDEN), coaters (Tokyo Electron), dicing saws (DISCO) and testers (Advantest).' },
  KR: { name: 'South Korea', focus: 'Memory', lon: 127.4, lat: 37.3, src: 'hynix',
    text: 'SK hynix and Samsung make most of the world’s high-bandwidth memory. Samsung also runs a logic foundry.' },
  TW: { name: 'Taiwan', focus: 'Fabrication and packaging', lon: 120.98, lat: 24.8, src: 'tsmc cowos',
    text: 'TSMC fabricates the logic dies for most AI accelerators and joins them to memory with CoWoS packaging. ASE, Foxconn and Wistron handle test, assembly and systems.' },
  VN: { name: 'Vietnam', focus: 'Assembly and test', lon: 106.08, lat: 21.18, src: 'amkorvn',
    text: 'Amkor’s plant in Bắc Ninh packages and tests chips. It shows how the last steps can happen far from the wafer fab.' }
};

// id: name, country, role, description, why it matters, related, sources, (optional) pin override
const COMPANIES = {};
[
  ['nvidia', 'NVIDIA', 'US', 'GPU architecture and software', 'Designs GPUs and the CUDA software stack, but owns no fab. Its designs are manufactured by foundries, mostly TSMC.', 'Most AI training today runs on its GPUs, largely because years of CUDA libraries make them easy to program.', 'tsmc hynix micron foxconn', 'nv10k h100'],
  ['amd', 'AMD', 'US', 'GPU and CPU chiplets', 'Designs CPUs and Instinct accelerators. The MI300X combines eight compute chiplets with stacked memory in one package.', 'A real second source of large AI accelerators, built around chiplets rather than one giant die.', 'tsmc hynix nvidia', 'mi300'],
  ['intel', 'Intel', 'US', 'Design, fabs and packaging', 'One of the few companies that both designs chips and runs leading-edge fabs, and it also sells foundry services.', 'Owns its own packaging technologies (EMIB, Foveros), an alternative to CoWoS.', 'tsmc samsung amd', ''],
  ['synopsys', 'Synopsys', 'US', 'Chip design software (EDA)', 'Sells the tools engineers use to describe, simulate and lay out circuits with billions of transistors.', 'Without EDA software, no modern chip could be designed or verified.', 'cadence nvidia tsmc', ''],
  ['cadence', 'Cadence', 'US', 'Design and verification software', 'Makes layout, simulation and hardware-emulation systems used to test a chip before it is built.', 'Emulating a design in hardware catches bugs that would cost a new mask set later.', 'synopsys amd tsmc', ''],
  ['google', 'Google', 'US', 'TPU design and cloud', 'Designs its own AI accelerator, the TPU, and rents it through Google Cloud.', 'Proof that a large customer can build its own chip instead of buying GPUs.', 'tsmc nvidia', 'tpu tpupaper'],
  ['asml', 'ASML', 'NL', 'Lithography systems', 'Builds the scanners that project circuit patterns onto wafers, including every EUV machine in use.', 'No other company sells EUV scanners, so every leading-edge fab depends on it.', 'zeiss trumpf schott tsmc', 'euv asml'],
  ['zeiss', 'ZEISS', 'DE', 'EUV optics', 'Polishes the mirrors that steer EUV light inside ASML scanners, to atomic-scale smoothness.', 'EUV light is absorbed by lenses and air, so the whole optical path uses mirrors in a vacuum.', 'asml trumpf', 'euv'],
  ['trumpf', 'TRUMPF', 'DE', 'High-power lasers', 'Builds the CO₂ laser that blasts tiny tin droplets into plasma, which then gives off EUV light.', 'The laser fires tens of thousands of times per second to keep the light source running.', 'asml zeiss', 'euv'],
  ['schott', 'SCHOTT', 'DE', 'Glass-ceramics', 'Makes glass-ceramic that barely expands with heat, used where optics must not move.', 'Nanometre accuracy needs materials that stay still when temperatures drift.', 'zeiss asml', ''],
  ['wacker', 'WACKER', 'DE', 'Ultrapure polysilicon', 'Turns metallurgical silicon into polysilicon with impurities measured in parts per billion.', 'Stray atoms change how transistors conduct, so wafers start from extremely pure silicon.', 'sumco shin', 'wacker'],
  ['air', 'Air Liquide', 'FR', 'Ultrapure gases', 'Supplies the nitrogen, hydrogen and specialty gases used throughout fabs.', 'A fab uses gases at every step, and many are made on site.', 'tsmc wacker', ''],
  ['sumco', 'SUMCO', 'JP', 'Silicon wafers', 'Grows single-crystal silicon ingots, slices them into 300 mm wafers and polishes them flat.', 'Two Japanese firms, SUMCO and Shin-Etsu, make over half of the world’s silicon wafers.', 'wacker shin tsmc', 'wafer'],
  ['shin', 'Shin-Etsu', 'JP', 'Wafers and photoresist', 'Makes silicon wafers and also the light-sensitive photoresist that lithography exposes.', 'Leads in both wafers and resists, two inputs every fab needs.', 'sumco asml', ''],
  ['aji', 'Ajinomoto', 'JP', 'Substrate insulating film', 'Better known for seasoning, it also makes ABF, the build-up film inside nearly all high-end chip substrates.', 'A food company sits inside nearly every high-end processor package.', 'ibiden tsmc', 'abf'],
  ['ibiden', 'IBIDEN', 'JP', 'Package substrates', 'Builds the multilayer substrates that carry signals from a chip out to the circuit board.', 'Large AI packages need very large, many-layer substrates that few firms can make.', 'aji tsmc', ''],
  ['advantest', 'Advantest', 'JP', 'Electrical test systems', 'Builds testers that run electrical checks on dies and finished packages.', 'A defective die is far cheaper to discard before it is bonded to expensive memory.', 'kla ase', 'adv'],
  ['tel', 'Tokyo Electron', 'JP', 'Coat, develop, etch', 'Builds the coater-developers that spread photoresist and develop it after exposure.', 'Nearly every EUV scanner is paired with one of its coater/developer tracks.', 'asml shin', 'tel'],
  ['screen', 'SCREEN', 'JP', 'Wafer cleaning', 'Makes the machines that clean wafers between steps.', 'Cleaning is the single most repeated step in a fab.', 'tel kla', ''],
  ['ebara', 'EBARA', 'JP', 'Polishing and pumps', 'Makes CMP polishers and the dry vacuum pumps fab tools rely on.', 'Each wiring layer must be polished flat before the next one goes on.', 'lam applied', ''],
  ['disco', 'DISCO', 'JP', 'Grinding and dicing', 'Grinds wafers thin and saws them into individual dies.', 'HBM dies are ground thinner than a human hair before stacking.', 'hynix micron', 'disco'],
  ['hoya', 'HOYA', 'JP', 'Photomask blanks', 'Makes the ultra-flat blanks that photomasks are written on.', 'A defect on a mask is copied to every chip it prints.', 'asml zeiss', ''],
  ['lam', 'Lam Research', 'US', 'Etch and deposition', 'Builds plasma etch tools that carve patterns into the layers on a wafer.', 'Stacked memory and 3D transistors need very deep, precise etching.', 'applied asml kla', 'lam'],
  ['applied', 'Applied Materials', 'US', 'Deposition and materials tools', 'The largest maker of chipmaking equipment, best known for depositing thin films.', 'Each transistor is built from dozens of films a few atoms thick.', 'lam kla tsmc', 'amat'],
  ['kla', 'KLA', 'US', 'Inspection and metrology', 'Makes tools that find defects and measure features on wafers.', 'Fabs can only improve yield on problems they can measure.', 'asml tsmc', 'kla'],
  ['tsmc', 'TSMC', 'TW', 'Contract fabrication and packaging', 'The largest contract chipmaker. It fabricates chips that other companies design and packages many of them with CoWoS.', 'Leading-edge processes plus CoWoS capacity plus decades of yield learning are hard to copy quickly.', 'nvidia asml amd', 'tsmc cowos'],
  ['ase', 'ASE', 'TW', 'Assembly and test', 'The biggest outsourced assembly and test (OSAT) company.', 'Spreads packaging capacity beyond the foundries.', 'amkor tsmc advantest', ''],
  ['foxconn', 'Foxconn', 'TW', 'System manufacturing', 'Assembles servers and racks; in 2025 it began building NVIDIA AI supercomputers in Houston.', 'Turns modules into complete, cooled, wired racks.', 'nvidia wistron', 'nvus'],
  ['wistron', 'Wistron', 'TW', 'System integration', 'Builds GPU boards and servers, with a plant in the Dallas–Fort Worth area announced for NVIDIA systems.', 'Another route from tested package to working server.', 'nvidia foxconn', 'nvus'],
  ['samsung', 'Samsung', 'KR', 'Memory and foundry', 'Makes DRAM and HBM and also fabricates logic chips for customers.', 'One of only three HBM suppliers, and the second-largest foundry.', 'tsmc hynix', ''],
  ['hynix', 'SK hynix', 'KR', 'High-bandwidth memory', 'Developed the first HBM in 2013 and is a major HBM supplier for AI accelerators.', 'AI chips are often limited by memory bandwidth, so HBM supply shapes AI supply.', 'micron samsung tsmc', 'hynix hbm'],
  ['micron', 'Micron', 'US', 'High-bandwidth memory', 'The US memory maker; its HBM3E was announced for NVIDIA’s H200.', 'The third HBM supplier, alongside SK hynix and Samsung.', 'hynix samsung nvidia', 'micron'],
  ['amkor', 'Amkor', 'US', 'Outsourced packaging and test', 'An OSAT with plants across Asia, including Vietnam, and a new site in Arizona.', 'Advanced packaging is moving closer to customers.', 'ase advantest', 'amkorvn', 'VN'],
  ['dell', 'Dell', 'US', 'AI server integration', 'Builds GPU servers for companies and cloud providers.', 'Packages, power and cooling all meet in the server chassis.', 'nvidia super', ''],
  ['super', 'Supermicro', 'US', 'Servers and liquid cooling', 'Builds GPU servers and liquid-cooled racks.', 'Modern AI racks draw so much power that air cooling is no longer enough.', 'dell nvidia', 'supermicro'],
  ['aws', 'AWS', 'US', 'Cloud infrastructure', 'Rents GPU servers by the hour and designs its own Trainium chips.', 'For most people, “using a GPU” means renting one in a cloud.', 'nvidia google', ''],
  ['ti', 'Texas Instruments', 'US', 'Power management', 'Makes power-stage and controller chips of the kind that step board voltage down for a GPU.', 'A GPU draws hundreds of amps at under one volt, and that current has to stay stable.', 'nvidia super', 'ti']
].forEach(([id, name, cc, role, desc, why, related, src, pin]) => COMPANIES[id] = { id, name, cc, role, desc, why, related: related.split(' '), src, pin: pin || cc });

// Monogram colours for company badges (no real logos are used).
const MARK = { nvidia: '#5a9e1a', amd: '#111', intel: '#0b6bc4', google: '#3b74e0', asml: '#1a2b8f', tsmc: '#c8102e', hynix: '#e3502c', samsung: '#1428a0', micron: '#0d5b7a', ase: '#1d4f9c', foxconn: '#0059a8', wistron: '#3a63b8', zeiss: '#0b2a6b', aws: '#f29111' };

// ---------- Components ----------
const COMPONENTS = [
  { id: 'compute', name: 'Compute die', sub: 'Runs the math', art: 'die', text: 'The silicon that does the arithmetic. Thousands of small units multiply and add numbers in parallel, so whole blocks of a matrix are worked on at once.', src: 'hopper h100' },
  { id: 'hbm', name: 'HBM stacks', sub: 'Store model data', art: 'hbm', text: 'Towers of DRAM dies stacked on a base die. They sit millimetres from the compute die so model weights can stream in at terabytes per second.', src: 'hbm hynix' },
  { id: 'interposer', name: 'Interposer', sub: 'Silicon wiring layer', art: 'interposer', text: 'A thin silicon slice with very fine wiring. It carries thousands of signals between the compute die and the memory beside it, more than a circuit board could route.', src: 'cowos' },
  { id: 'substrate', name: 'Package substrate', sub: 'Fans signals out', art: 'substrate', text: 'Layers of insulating film and copper that spread the interposer’s tiny connections out to the wider spacing of a circuit board.', src: 'abf' },
  { id: 'wiring', name: 'Wiring layers', sub: 'Interposer & substrate', art: 'interposer', text: 'Together the interposer and substrate form the wiring between chips and the board, which is why they are often counted as one step.', src: 'cowos abf' },
  { id: 'package', name: 'GPU package', sub: 'TSMC · CoWoS', art: 'package', text: 'Die, memory, interposer and substrate bonded and tested as one unit. This is the part usually pictured as “the GPU.”', src: 'cowos' },
  { id: 'board', name: 'Circuit board', sub: 'Power and connections', art: 'board', text: 'The module board carries power-delivery parts, the high-speed links to other GPUs, and the connector to the server.', src: 'ti' },
  { id: 'vrm', name: 'Voltage regulators', sub: 'Step power down', art: 'vrm', text: 'Rows of power stages and inductors turn 12–54 V supply into under 1 V at hundreds of amps, and keep it steady when the load jumps.', src: 'ti' },
  { id: 'sink', name: 'Cold plate / heat sink', sub: 'Pulls out heat', art: 'sink', text: 'A metal block pressed on top of the package. In liquid-cooled racks, coolant flows through channels in it.', src: 'supermicro' },
  { id: 'module', name: 'GPU module', sub: 'Ready for a server', art: 'module', text: 'Package plus board, ready to plug into a baseboard alongside seven others.', src: 'h100' },
  { id: 'server', name: 'AI server', sub: 'Eight GPUs and a network', art: 'server', text: 'A chassis with eight GPU modules, CPUs, network cards, power supplies and cooling.', src: 'supermicro' },
  { id: 'dram', name: 'DRAM die', sub: 'One memory layer', art: 'hbm', text: 'One layer of an HBM stack, ground thin and drilled with through-silicon vias so signals pass straight down.', src: 'hbm' },
  { id: 'basedie', name: 'Base die', sub: 'Bottom of the stack', art: 'substrate', text: 'The logic die under an HBM stack. It talks to the processor and controls the memory dies above.', src: 'hbm' }
];

// ---------- Materials (USGS estimates of 2025 mine production; units in metric tons) ----------
const MATERIALS = [
  { key: 'co', name: 'Cobalt', sym: 'Co', form: 'Cobalt metal', use: 'Chip contacts', art: 'cobalt', total: 310000, unit: 't', producers: [['CD', 230000], ['ID', 44000], ['RU', 7700]], goes: ['compute'],
    text: 'Fills and lines the tiniest contacts at the bottom of the wiring stack, where copper performs poorly.' },
  { key: 'si', name: 'Silicon', sym: 'Si', form: 'Quartz to wafer', art: 'quartz', total: 0, producers: [['NO', 0], ['AU', 0]], goes: ['compute', 'hbm', 'interposer'], use: 'Silicon wafers',
    text: 'High-purity quartz is reduced to silicon metal, refined to polysilicon and grown into single crystals. These quartz mines are examples, not a ranking.' },
  { key: 'cu', name: 'Copper', sym: 'Cu', form: 'Refined copper', use: 'Wires and heat pipes', art: 'copper', total: 23000000, unit: 't', producers: [['CL', 5300000], ['CD', 3200000], ['PE', 2700000]], goes: ['compute', 'interposer', 'board', 'sink'],
    text: 'Forms most of the on-chip wiring, the traces in substrates and boards, and the cold plates.' },
  { key: 'sn', name: 'Tin', sym: 'Sn', form: 'Solder or droplets', use: 'Solder and EUV light', art: 'tin', total: 290000, unit: 't', producers: [['CN', 71000], ['ID', 61000], ['PE', 33000]], goes: ['package', 'board'],
    text: 'Solder bumps join dies to interposers. Molten tin droplets are also the fuel of EUV light sources.' },
  { key: 'ta', name: 'Tantalum', sym: 'Ta', form: 'Thin films', use: 'Barriers around wires', art: 'tantalum', total: 2500, unit: 't', producers: [['CD', 1300], ['RW', 400], ['NG', 390]], goes: ['compute'],
    text: 'A thin tantalum layer stops copper from diffusing into the surrounding insulator.' },
  { key: 'w', name: 'Tungsten', sym: 'W', form: 'Contact plugs', use: 'Vertical contacts', art: 'tungsten', total: 85000, unit: 't', producers: [['CN', 67000], ['VN', 3000], ['KZ', 2400]], goes: ['compute', 'hbm'],
    text: 'Fills the vertical plugs that connect transistors to the first wiring layer.' },
  { key: 'au', name: 'Gold', sym: 'Au', form: 'Plating', use: 'Board contacts', art: 'gold', total: 3300, unit: 't', producers: [['CN', 380], ['RU', 310], ['AU', 280]], goes: ['board'],
    text: 'Plates connector fingers and pads, where contacts must not corrode.' },
  { key: 'ag', name: 'Silver', sym: 'Ag', form: 'Solder alloy', use: 'Solder joints', art: 'silver', total: 26000, unit: 't', producers: [['MX', 6300], ['PE', 3600], ['CN', 3400]], goes: ['package', 'board'],
    text: 'A few percent of silver in lead-free solder makes joints stronger.' },
  { key: 'al', name: 'Aluminum', sym: 'Al', form: 'From bauxite', use: 'Cooling fins', art: 'aluminum', total: 440000000, unit: 't', producers: [['GN', 150000000], ['AU', 97000000], ['CN', 87000000]], goes: ['sink', 'server'], ore: 'Bauxite',
    text: 'Light and conductive, used for heat-sink fins and server chassis. Shown here as bauxite ore.' },
  { key: 'f', name: 'Fluorspar', sym: 'CaF₂', form: 'Fluorine chemicals', use: 'Etching chemicals', art: 'fluorspar', total: 10000000, unit: 't', producers: [['CN', 6000000], ['MX', 1500000], ['MN', 1500000]], goes: ['compute', 'hbm'],
    text: 'The starting point for hydrofluoric acid and fluorine etch gases used to clean and carve wafers.' }
];
const MINE_SITES = {
  CD: ['DR Congo', 'Dem. Rep. Congo', 23.6, -2.9], ID: ['Indonesia', 'Indonesia', 117, -1], RU: ['Russia', 'Russia', 90, 60], CN: ['China', 'China', 104, 34],
  RW: ['Rwanda', 'Rwanda', 29.9, -2], NG: ['Nigeria', 'Nigeria', 8, 9.5], GN: ['Guinea', 'Guinea', -10.9, 10.4], CL: ['Chile', 'Chile', -70.5, -27],
  PE: ['Peru', 'Peru', -75, -10], MX: ['Mexico', 'Mexico', -102, 23.5], KZ: ['Kazakhstan', 'Kazakhstan', 67, 48], MN: ['Mongolia', 'Mongolia', 104, 46.8],
  VN: ['Vietnam', 'Vietnam', 106, 16], AU: ['Australia', 'Australia', 134, -25], NO: ['Norway', 'Norway', 9, 61]
};
// Trace silicon: quartz to wafer. Positions are illustrative.
const SILICON_TRACE = [
  { cc: 'AU', lon: 116, lat: -30.6, name: 'Quartz', place: 'Western Australia', art: 'quartz', text: 'Silicon starts as quartz, silicon dioxide. High-purity quartz rock is mined and crushed.' },
  { cc: 'AU', lon: 116.3, lat: -33.2, name: 'Silicon metal', place: 'Smelter', art: 'poly', text: 'An arc furnace heats quartz with carbon. The carbon pulls away the oxygen, leaving about 99% pure silicon.' },
  { cc: 'DE', lon: 12.8, lat: 48.2, name: 'Polysilicon', place: 'WACKER, Germany', art: 'poly', text: 'Silicon is turned into a gas, distilled, and deposited back as polysilicon with impurities in parts per billion.' },
  { cc: 'JP', lon: 130.3, lat: 33.3, name: 'Blank wafer', place: 'SUMCO, Japan', art: 'wafer', text: 'Polysilicon is melted and a seed crystal is slowly pulled out, growing one large crystal. It is sliced into 300 mm wafers and polished.' },
  { cc: 'TW', lon: 120.98, lat: 24.8, name: 'GPU die', place: 'TSMC, Taiwan', art: 'die', text: 'Over a few months the wafer passes through hundreds of steps, building up transistors and wiring layer by layer.' }
];

// ---------- Equipment ----------
const EQUIPMENT = [
  { id: 'expose', name: 'Expose', company: 'asml', art: 'scanner', text: 'A scanner shines light through a mask and shrinks the pattern onto the resist-coated wafer. EUV scanners use 13.5 nm light.', src: 'euv' },
  { id: 'etch', name: 'Etch patterns', company: 'lam', art: 'etch', text: 'Plasma removes material wherever the resist left an opening, carving the pattern into the layer below.', src: 'lam' },
  { id: 'inspect', name: 'Inspect & measure', company: 'kla', art: 'inspect', text: 'Optical and e-beam tools look for defects and measure line widths and overlay.', src: 'kla' },
  { id: 'test', name: 'Electrical test', company: 'advantest', art: 'tester', text: 'Probe cards touch each die and run electrical tests; packages are tested again after assembly.', src: 'adv' },
  { id: 'deposit', name: 'Deposit films', company: 'applied', art: 'deposit', text: 'Chemical and physical deposition lay down films, sometimes one atomic layer at a time.', src: 'amat' },
  { id: 'coat', name: 'Coat & develop', company: 'tel', art: 'coat', text: 'Spins photoresist onto the wafer before exposure, then develops it afterwards.', src: 'tel' },
  { id: 'clean', name: 'Clean wafers', company: 'screen', art: 'clean', text: 'Removes particles and residues between steps. A wafer is cleaned many times on its way through the fab.', src: '' },
  { id: 'polish', name: 'Polish flat', company: 'ebara', art: 'polish', text: 'Chemical-mechanical polishing (CMP) flattens each layer so the next one can be patterned accurately.', src: '' },
  { id: 'dice', name: 'Grind & dice', company: 'disco', art: 'dice', text: 'Thins the finished wafer and cuts it into separate dies.', src: 'disco' },
  { id: 'mask', name: 'Photomask blanks', company: 'hoya', art: 'mask', text: 'Ultra-flat plates with reflective layers that patterns are written onto to make masks.', src: '' }
];

// ---------- Glossary ----------
const GLOSSARY = [
  ['Accelerator', 'A processor built to make one kind of work much faster. GPUs and TPUs accelerate the matrix maths of neural networks.'],
  ['Bandwidth', 'Data moved per second. Capacity is how much fits; bandwidth is how fast it flows.'],
  ['Base die', 'The logic layer at the bottom of an HBM stack that connects the memory dies to the processor.'],
  ['Chiplet', 'A smaller die designed to sit beside others in one package instead of one huge die.'],
  ['CMP', 'Chemical-mechanical polishing: flattening a wafer surface with slurry and a rotating pad.'],
  ['CoWoS', 'Chip-on-Wafer-on-Substrate, TSMC’s method of placing logic and HBM side by side on an interposer.'],
  ['CUDA', 'NVIDIA’s platform for writing general-purpose programs that run on its GPUs.'],
  ['Die', 'One rectangular chip cut from a wafer.'],
  ['DRAM', 'Dynamic memory that stores each bit as charge in a tiny capacitor and must be refreshed.'],
  ['EDA', 'Electronic design automation: the software used to design and verify chips.'],
  ['Etching', 'Removing material selectively, usually with plasma, to transfer a pattern.'],
  ['EUV', 'Extreme ultraviolet light at 13.5 nm, used to print the finest chip features.'],
  ['Fab', 'A semiconductor fabrication plant, built around ultra-clean rooms.'],
  ['Fabless', 'A chip company that designs but does not manufacture, such as NVIDIA or AMD.'],
  ['Foundry', 'A fab that manufactures chips designed by other companies.'],
  ['GDDR', 'Graphics memory soldered around a GPU on the board, cheaper but slower than HBM.'],
  ['GPU', 'Graphics processing unit: a processor with thousands of parallel lanes, now used widely for AI.'],
  ['HBM', 'High-bandwidth memory: stacked DRAM placed right next to the processor on an interposer.'],
  ['Interposer', 'A silicon wiring layer between dies and the substrate that carries very dense connections.'],
  ['Lithography', 'Printing a pattern onto a wafer by exposing light-sensitive resist through a mask.'],
  ['Mask', 'A plate carrying one layer’s pattern; the scanner projects it onto the wafer.'],
  ['Node', 'A name for a generation of manufacturing process, such as “N4”. It no longer equals any physical length.'],
  ['OSAT', 'Outsourced semiconductor assembly and test: companies that package and test chips for others.'],
  ['Package', 'The finished assembly that protects dies and connects them to a board.'],
  ['Photoresist', 'A light-sensitive coating that changes where it is exposed so it can be developed away.'],
  ['Reticle', 'Another word for a photomask; also limits the largest die that can be printed in one exposure.'],
  ['Substrate', 'The layered base of a package that fans signals out from chip to board.'],
  ['Tape-out', 'The moment a finished design is sent to make masks.'],
  ['TPU', 'Tensor processing unit: Google’s accelerator built around large matrix-multiply arrays.'],
  ['Transistor', 'An electrical switch; a modern GPU has tens of billions.'],
  ['TSV', 'Through-silicon via: a vertical copper connection drilled through a die.'],
  ['Wafer', 'A thin disc of single-crystal silicon, usually 300 mm across, on which chips are built.'],
  ['Yield', 'The share of dies on a wafer that work.']
];

// ---------- History ----------
const HISTORY = [
  { year: 1984, title: 'ASML is founded', text: 'Philips and ASM International form a lithography joint venture near Eindhoven. Decades later it becomes the sole supplier of EUV scanners.', src: 'asml' },
  { year: 1987, title: 'The pure-play foundry', text: 'TSMC opens in Hsinchu with an unusual idea: make chips only for other people. That model later lets companies like NVIDIA exist without fabs.', src: 'tsmc' },
  { year: 1999, title: '“The first GPU”', text: 'NVIDIA markets the GeForce 256 as the first graphics processing unit, moving transform and lighting from the CPU onto the graphics chip.', src: 'geforce' },
  { year: 2006, title: 'CUDA opens the GPU', text: 'NVIDIA introduces CUDA, letting programmers use GPUs for general computation, not just graphics.', src: 'cuda' },
  { year: 2013, title: 'HBM is standardised', text: 'JEDEC adopts High Bandwidth Memory and SK hynix develops the first stacks; they reach products in 2015, putting DRAM right next to processors.', src: 'hbm hynix' },
  { year: 2015, title: 'Google runs its own chip', text: 'Google’s first TPU goes into its data centres, built for running neural networks rather than training them.', src: 'tpupaper' },
  { year: 2019, title: 'EUV reaches volume production', text: 'Chips made with EUV lithography begin shipping in volume, after more than two decades of development.', src: 'euv' },
  { year: 2022, title: 'Hopper and the transformer', text: 'NVIDIA announces the H100 with a “Transformer Engine” and HBM3, built on TSMC 4N and packaged with CoWoS.', src: 'hopper' },
  { year: 2024, title: 'HBM3E ships for H200', text: 'Micron starts volume production of HBM3E for NVIDIA’s H200. Memory bandwidth, not only arithmetic, now sets the pace of new AI parts.', src: 'micron h200' }
];

// ---------- Chip lifecycle ----------
const LIFECYCLE = [
  ['Years before', 'Design and supply in parallel', 'Architects simulate the chip while suppliers ramp up wafers, tools, chemicals and memory.'],
  ['Tape-out', 'The layout leaves the building', 'The verified layout becomes a set of masks, and the foundry schedules the first wafers.'],
  ['~3 months', 'A wafer crosses the fab', 'Hundreds of steps (coat, expose, etch, deposit, polish, inspect) repeat for every layer.'],
  ['First silicon', 'Test and fix', 'The first chips are compared with simulations. Bugs are worked around in software or fixed with new masks.'],
  ['Ramp', 'Package and test at volume', 'Good dies are joined to HBM, packaged, burned in and tested again.'],
  ['Service', 'Racked and running', 'Modules go into servers, servers into racks, racks into clusters that train and serve models.'],
  ['Retirement', 'Reuse, then recycle', 'Older GPUs move to lighter jobs. Eventually recyclers recover copper, gold and other metals.']
];

// ---------- Quiz ----------
const QUIZ = [
  ['What does a fabless chip company like NVIDIA send to its foundry?', ['Blank silicon wafers', 'A digital layout of the circuits', 'A lithography machine'], 1, 'The designer sends the layout. The foundry turns it into masks and builds the chips on its own wafers with its own tools.'],
  ['Why does HBM sit right next to the compute die?', ['To keep the die cool', 'Short, wide connections move far more data per second', 'HBM is cheaper there'], 1, 'Thousands of short wires through the interposer give terabytes per second of bandwidth, something a board could not route.'],
  ['Which country is home to the only maker of EUV scanners?', ['Japan', 'Netherlands', 'United States'], 1, 'ASML, in Veldhoven, is the sole supplier of EUV lithography systems.'],
  ['What is tin used for besides solder?', ['Making EUV light', 'Polishing wafers', 'Insulating substrates'], 0, 'Droplets of molten tin are hit by a laser, and the resulting plasma emits 13.5 nm EUV light.'],
  ['What does the interposer do?', ['Stores model weights', 'Carries dense wiring between dies', 'Converts voltage'], 1, 'It is a silicon wiring layer that links the compute die and HBM stacks with very fine connections.'],
  ['Where does most of the world’s cobalt come from?', ['DR Congo', 'Chile', 'Australia'], 0, 'USGS estimates put roughly three quarters of 2025 mine production in the DR Congo.'],
  ['A model runs slowly because the arithmetic units sit idle, waiting for weights to arrive. What helps most directly?', ['A bigger silicon wafer', 'More memory bandwidth', 'A thicker package substrate'], 1, 'If the units are starved of data, faster memory links feed them sooner. That is why each GPU generation adds HBM stacks and bandwidth.'],
  ['A wafer still costs the same, but twice as many of its dies now pass test. What happens to the cost of each working die?', ['It roughly halves', 'It doubles', 'It does not change'], 0, 'The wafer cost is shared by the dies that work. Twice as many good dies means each one carries about half the cost. Yield is money.'],
  ['Can a finished chip layout be sent straight to a different advanced foundry?', ['Yes, any modern fab can build it', 'Only if both use ASML scanners', 'No, it must be reworked for the new process rules'], 2, 'Every process has its own design rules, cell libraries and electrical behaviour. Moving a design means redoing much of the physical layout and checking it again.']
];

// ---------- Supply chain graph ----------
const CHAIN = [
  { id: 'design', name: 'Chip design', sub: 'NVIDIA · AMD', art: 'design', col: 0, row: 0, ids: 'nvidia amd synopsys cadence google', mats: [], next: ['logic'], text: 'Engineers describe the circuits, simulate them, and lay out billions of transistors with EDA software. The output is a layout file, not a physical object.' },
  { id: 'wafers', name: 'Wafers & chemicals', sub: 'WACKER · SUMCO', art: 'quartz', col: 0, row: 1, ids: 'wacker sumco shin air', mats: ['si', 'f'], next: ['logic', 'memory'], text: 'Purified silicon becomes 300 mm wafers. Gases, acids and photoresists flow into every fab alongside them.' },
  { id: 'tools', name: 'Fab equipment', sub: 'ASML · Lam · KLA', art: 'scanner', col: 0, row: 2, ids: 'asml lam kla applied tel', mats: ['sn'], next: ['logic', 'memory'], text: 'Scanners, etchers, deposition, polishing and inspection tools. A leading fab installs hundreds of them.' },
  { id: 'logic', name: 'Logic fab', sub: 'TSMC · Samsung', art: 'fab', col: 1, row: 0, ids: 'tsmc samsung intel', mats: ['co', 'cu', 'ta', 'w'], next: ['compute'], text: 'The foundry turns the layout into masks and builds the compute dies layer by layer.' },
  { id: 'memory', name: 'Memory fab', sub: 'SK hynix · Micron', art: 'rainbow', col: 1, row: 1, ids: 'hynix micron samsung', mats: ['cu', 'w'], next: ['hbmc'], text: 'DRAM wafers are built, thinned and drilled with through-silicon vias, ready to stack.' },
  { id: 'film', name: 'Substrate film', sub: 'Ajinomoto', art: 'film', col: 1, row: 2, ids: 'aji ibiden', mats: ['cu'], next: ['wiring'], text: 'Insulating build-up film and copper are laminated into multilayer package substrates.' },
  { id: 'compute', name: 'Compute die', sub: 'Runs the math', art: 'die', col: 2, row: 0, ids: 'tsmc', mats: [], next: ['package'], text: 'Tested logic dies, cut from the wafer.' },
  { id: 'hbmc', name: 'HBM stacks', sub: 'Store model data', art: 'hbm', col: 2, row: 1, ids: 'hynix micron samsung', mats: [], next: ['package'], text: 'Eight to twelve DRAM dies stacked on a base die and tested as a unit.' },
  { id: 'wiring', name: 'Wiring layers', sub: 'Interposer & substrate', art: 'interposer', col: 2, row: 2, ids: 'tsmc ibiden', mats: ['cu'], next: ['package'], text: 'The silicon interposer and organic substrate that will hold everything together.' },
  { id: 'package', name: 'GPU package', sub: 'TSMC · CoWoS', art: 'package', col: 3, row: 0.5, ids: 'tsmc ase amkor advantest', mats: ['cu', 'sn', 'ag'], next: ['module'], text: 'Here the three paths meet. Dies and HBM are bonded onto the interposer, the interposer onto the substrate, and the package is tested again.' },
  { id: 'power', name: 'Board & power', sub: 'PCB · regulators', art: 'vrm', col: 3, row: 2, ids: 'ti', mats: ['cu', 'au'], next: ['module'], text: 'The module board, with voltage regulators and high-speed connectors.' },
  { id: 'module', name: 'GPU module', sub: 'Ready for a server', art: 'module', col: 4, row: 0.5, ids: 'nvidia foxconn wistron', mats: ['au'], next: ['server'], text: 'The package is mounted on its board and fitted with a cold plate.' },
  { id: 'server', name: 'Server & cooling', sub: 'Dell · Supermicro', art: 'server', col: 4, row: 2, ids: 'dell super foxconn aws', mats: ['al', 'cu'], next: [], text: 'Eight modules, CPUs, network and liquid cooling become one server, and many servers become a cluster.' }
];
const CHAIN_MATS = ['si', 'cu', 'co', 'w', 'ta', 'f', 'sn', 'ag', 'au', 'al'];

// ---------- Journey (one illustrative route) ----------
const PLACES = {
  design: { name: 'GPU design', where: 'California', co: 'NVIDIA', role: 'Design', lon: -121.95, lat: 37.37, art: 'design', color: '#2f62e0' },
  wafers: { name: 'Wafers', where: 'Japan', co: 'SUMCO', role: 'Wafers', lon: 139.75, lat: 35.68, art: 'wafer', color: '#0f8a6a' },
  scanner: { name: 'Scanner', where: 'Netherlands', co: 'ASML', role: 'Scanner', lon: 5.4, lat: 51.4, art: 'scanner', color: '#c26a14' },
  logic: { name: 'Logic fab', where: 'Taiwan', co: 'TSMC', role: 'Logic fab', lon: 120.98, lat: 24.8, art: 'fab', color: '#2f62e0' },
  memory: { name: 'Memory fab', where: 'South Korea', co: 'SK hynix', role: 'Memory fab', lon: 127.44, lat: 37.27, art: 'memfab', color: '#7c4dd6' },
  die: { name: 'GPU die', where: 'Taiwan', co: 'TSMC', role: 'Die sort', lon: 120.98, lat: 24.8, art: 'die', color: '#2f62e0' },
  hbm: { name: 'HBM stacks', where: 'South Korea', co: 'SK hynix', role: 'Stacking', lon: 127.44, lat: 37.27, art: 'hbm', color: '#7c4dd6' },
  substrate: { name: 'Substrate', where: 'Japan', co: 'IBIDEN', role: 'Substrate', lon: 136.6, lat: 35.36, art: 'substrate', color: '#0f8a6a' },
  package: { name: 'Package', where: 'Taiwan', co: 'TSMC', role: 'CoWoS', lon: 120.3, lat: 23.1, art: 'package', color: '#2f62e0' },
  module: { name: 'GPU module', where: 'Taiwan', co: 'Board maker', role: 'Assembly', lon: 121.5, lat: 25.05, art: 'module', color: '#2f62e0' },
  server: { name: 'AI server', where: 'Houston', co: 'Foxconn', role: 'Server', lon: -95.37, lat: 29.76, art: 'server', color: '#2f62e0' }
};
const FLOW_COLS = [['design', 'wafers', 'scanner'], ['logic', 'memory'], ['die', 'hbm', 'substrate'], ['package'], ['module'], ['server']];
const FLOW_EDGES = [['design', 'logic'], ['wafers', 'logic'], ['wafers', 'memory'], ['scanner', 'logic'], ['scanner', 'memory'], ['logic', 'die'], ['memory', 'hbm'], ['die', 'package'], ['hbm', 'package'], ['substrate', 'package'], ['package', 'module'], ['module', 'server']];
const JOURNEY = [
  { tag: 'Three inputs', title: 'What does a fab need first?', show: ['design', 'wafers', 'scanner', 'logic', 'memory'], routes: [['design', 'logic'], ['wafers', 'logic'], ['wafers', 'memory'], ['scanner', 'logic'], ['scanner', 'memory']], items: ['design', 'wafers', 'scanner'],
    body: ['From California, NVIDIA sends a layout file, not a box. From Japan, SUMCO ships blank 300 mm wafers. From the Netherlands, ASML ships scanners built with German optics and lasers.', '<b>Both fabs need wafers and machines; only the logic fab receives the GPU design.</b>'], src: 'nv10k wafer euv' },
  { tag: 'Two fabs', title: 'Logic and memory are made apart', show: ['logic', 'memory'], routes: [], items: ['logic', 'memory'],
    body: ['In Taiwan, TSMC builds the compute dies on its 4N process. In South Korea, SK hynix builds DRAM wafers for the memory.', 'The two fabs use different processes and can run months apart. Neither knows exactly which package its dies will end up in.'], src: 'tsmc hynix' },
  { tag: 'Parts', title: 'Three parts, three places', show: ['die', 'hbm', 'substrate'], routes: [], items: ['die', 'hbm', 'substrate'],
    body: ['Good logic dies are sorted from the wafer. DRAM dies are thinned, drilled with TSVs and stacked eight or twelve high into HBM. In Japan, multilayer substrates are built on Ajinomoto film.', 'Each part is tested before it moves on, because one bad part ruins a whole package.'], src: 'hbm abf' },
  { tag: 'Packaging', title: 'Everything meets in one package', show: ['hbm', 'substrate', 'package'], routes: [['hbm', 'package'], ['substrate', 'package']], items: ['package'],
    body: ['HBM stacks fly from Korea, substrates from Japan. With CoWoS, TSMC places the compute die and the HBM side by side on a silicon interposer, then bonds the interposer to the substrate.', 'The result is the part most people picture as “the GPU”.'], src: 'cowos' },
  { tag: 'Module', title: 'A package becomes a module', show: ['package', 'module'], routes: [['package', 'module']], items: ['module'],
    body: ['The package is soldered onto a board with voltage regulators and connectors, then fitted with a cold plate.', 'Eight modules share one baseboard so they can talk to each other at high speed.'], src: 'h100 ti' },
  { tag: 'Server', title: 'Into a rack, into a cluster', show: ['module', 'server'], routes: [['module', 'server']], items: ['server'],
    body: ['In 2025 NVIDIA announced that Foxconn in Houston and Wistron near Dallas would build its AI supercomputers. Modules become servers, servers become racks.', 'A cloud company then rents time on them, and that is usually where people meet the chip.'], src: 'nvus' }
];

// ---------- GPU anatomy panel content ----------
const PARTS = {
  compute: { name: 'Compute die', tag: 'Computation', icon: 'cpu', zoom: 'inside', zl: 'Zoom into the die',
    text: 'The blue rectangle is the processor. It is tiled with identical compute blocks that each multiply and add numbers in parallel, so a large matrix is processed many pieces at a time.',
    why: ['Why so many units?', 'Neural networks are mostly matrix multiplication: millions of independent multiply-adds. A CPU has a few dozen fast cores; a GPU has thousands of simpler lanes, so it finishes this kind of work far sooner.'], src: 'hopper h100' },
  hbm: { name: 'HBM stacks', tag: 'Memory', icon: 'memory-stick', zoom: 'stack', zl: 'Unstack the memory',
    text: 'The dark towers are high-bandwidth memory. Each one is a stack of DRAM dies that holds model weights and activations, placed millimetres from the processor.',
    why: ['Why not ordinary memory?', 'Generating each word of a language model means reading the model’s weights again. A stack’s 1024-bit interface is many times wider than a GDDR chip’s, so data arrives fast enough to keep the compute units busy.'], src: 'hbm hynix' },
  interposer: { name: 'Interposer', tag: 'Connection', icon: 'network', zoom: 'wiring', zl: 'Follow one read',
    text: 'The copper-coloured layer is a silicon interposer. Its very fine wires connect the compute die to every HBM stack, with thousands of signals per stack.',
    why: ['Why use silicon for wiring?', 'Silicon can be patterned with the same lithography as chips, so wires can be packed far more densely than in a circuit board.'], src: 'cowos' },
  substrate: { name: 'Substrate', tag: 'Connection', icon: 'layers', zoom: 'layers', zl: 'Cut through the layers',
    text: 'The green base of the package. Layers of insulating film and copper spread the connections out to the board, with a metal ring to keep everything flat.',
    why: ['Why the metal ring?', 'A large package heats unevenly and can warp. A stiffener ring keeps it flat so the solder joints underneath survive.'], src: 'abf' },
  board: { name: 'Circuit board', tag: 'Power', icon: 'zap', zoom: 'power', zl: 'Follow the power',
    text: 'The module board. The rows of small black parts are voltage regulators that turn the server’s supply into the less-than-one-volt power the chip uses. The gold fingers carry data out.',
    why: ['Why so many regulators?', 'A GPU can draw several hundred amps. Splitting that current across many phases keeps each one cool and lets the voltage recover quickly when the load changes.'], src: 'ti' }
};
const PART_ORDER = ['compute', 'hbm', 'interposer', 'substrate', 'board'];
const DATA_PATH = [['hbm', 'HBM'], ['interposer', 'Interposer'], ['compute', 'Compute die']];

// Zoom levels inside the compute die and HBM.
const ZOOMS = {
  inside: { parent: 'compute', title: 'Many blocks work at once', tag: 'Compute die · Compute units', art: 'floorplan',
    body: ['Each blue tile stands for a streaming multiprocessor (SM). The H100 SXM, used here as the example, has 132 working SMs, and each can run a different part of the same job.', 'Between the rows sits a large L2 cache shared by all SMs; along the edges, memory controllers talk to the HBM stacks.'],
    spots: [['sm', 'Inside one SM', 18, 22, 'zoom'], ['l2', 'L2 cache', 62, 88], ['mc', 'Memory controllers', 88, 22]], src: 'hopper' },
  sm: { parent: 'inside', title: 'Inside one SM', tag: 'Compute die · One SM', art: 'sm',
    body: ['Each SM has four processing blocks. Each block has its own warp scheduler, a register file for its threads’ data, CUDA cores for ordinary arithmetic and a tensor core.', 'A tensor core multiplies small matrices in one step, and that is where most AI arithmetic happens. Below, a shared L1 cache lets the blocks exchange data.'],
    spots: [['ws', 'Warp scheduler', 62, 20], ['rf', 'Register file', 37, 43], ['cuda', 'CUDA cores', 88, 46], ['tc', 'Tensor core', 12, 76], ['l1', 'L1 / shared memory', 82, 90]], src: 'hopper cuda' },
  stack: { parent: 'hbm', title: 'Unstack the memory', tag: 'HBM · One stack', art: 'hbm',
    body: ['An HBM stack is eight or twelve DRAM dies, each ground thinner than a hair, on top of a logic base die.', 'Thousands of through-silicon vias (TSVs), copper pillars running straight through the dies, carry data up and down the stack.'],
    spots: [['dram', 'DRAM dies', 78, 30], ['base', 'Base die', 20, 74], ['tsv', 'Through-silicon vias', 80, 62]], src: 'hbm hynix' },
  wiring: { parent: 'interposer', title: 'Follow one read', tag: 'Interposer · Side view', art: 'interposerX',
    body: ['Cut the package in half and look from the side. The memory stack and the compute die both stand on tiny solder bumps, and between them runs the interposer, a thin slab of silicon with several layers of very fine copper wire.', 'The glowing line is one read: bits leave a DRAM layer, drop down a through-silicon via to the base die, cross the interposer in a few millimetres of wire and arrive at the die. An H100 has about a thousand such wires per stack, all working at once.'],
    spots: [['ihbm', 'HBM stack', 22, 30], ['wire', 'Fine wiring', 40, 74], ['idie', 'GPU die', 72, 52]], src: 'cowos' },
  layers: { parent: 'substrate', title: 'Cut through the layers', tag: 'Substrate · Side view', art: 'substrateX',
    body: ['The substrate is a stack of thin insulating film and copper sheets built on a stiff core. Each copper sheet is etched into wiring, and small plated holes called vias join one sheet to the next.', 'Its job is to fan out. Contacts on top are packed tightly to meet the interposer; by the bottom, the same signals and power are spread to solder balls large enough to join a circuit board.'],
    spots: [['fine', 'Fine contacts', 26, 10], ['cul', 'Copper layers', 62, 38], ['balls', 'Solder balls', 40, 80]], src: 'abf' },
  power: { parent: 'board', title: 'Follow the power', tag: 'Circuit board · Top view', art: 'boardX',
    body: ['Power reaches the module at around 50 volts or 12 volts, depending on the server. The chip needs less than one volt, at hundreds of amps.', 'So a ring of regulators surrounds the package. Each one handles a slice of the current and switches very fast, and together they hold the voltage steady when the load jumps.'],
    spots: [['pwr', 'Power input', 10, 68], ['vreg', 'Regulators', 78, 22], ['pkg', 'GPU package', 50, 50]], src: 'ti' }
};

const SPOT_TEXT = {
  sm: 'One streaming multiprocessor. Zoom in to see its four processing blocks.',
  l2: 'About 50 MB of on-chip cache on the H100, shared by every SM, so data fetched from HBM can be reused.',
  mc: 'Controllers that turn read and write requests into signals for each HBM stack.',
  tc: 'Multiplies small matrices and accumulates the result in one instruction, the core of AI arithmetic.',
  rf: 'The fastest storage on the chip. Each thread keeps its working numbers here.',
  l1: 'Fast memory shared by the blocks in one SM, used to swap data between threads.',
  dram: 'Each layer stores billions of bits as charge in tiny capacitors.',
  base: 'Logic die at the bottom that links the stack to the processor.',
  tsv: 'Vertical copper connections drilled through every die.',
  ws: 'Picks which group of 32 threads (a warp) runs next, so the lanes stay busy while other warps wait for memory.',
  cuda: 'Simple lanes that each do one multiply-add on ordinary numbers per clock tick. Many of them run side by side.',
  ihbm: 'Eight DRAM layers on a base die. Data leaves through the bumps underneath, never through the sides.',
  wire: 'Copper lines only about a micrometre wide, patterned like a chip. They are short, so they switch fast and use little energy.',
  idie: 'The memory controllers along the edge of the die receive the bits and pass them to the L2 cache.',
  fine: 'Bumps about 0.1 mm apart that meet the underside of the interposer.',
  cul: 'A dozen or more copper sheets separated by film. They carry signals sideways and spread power evenly.',
  balls: 'Solder balls around 1 mm apart. When heated they melt slightly and join the package to the board.',
  pwr: 'Where the supply from the server enters the module.',
  vreg: 'Each regulator turns the input into well under one volt and feeds a share of the current.',
  pkg: 'The finished package: substrate, interposer, compute die and memory stacks as one part.'
};

const TPU_COMPARE = [
  ['Designed by', 'NVIDIA (sold to everyone)', 'Google (mostly used in-house and rented through Google Cloud)'],
  ['Core idea', 'Thousands of programmable lanes plus tensor cores', 'Large systolic arrays (matrix units) that pass data in a wave'],
  ['Flexibility', 'Graphics, simulation, AI, almost anything', 'Built for neural-network math'],
  ['Programming', 'CUDA and a big library ecosystem', 'JAX, TensorFlow and PyTorch through the XLA compiler'],
  ['Memory', 'HBM stacks beside the die', 'Also HBM stacks beside the die'],
  ['Made by', 'TSMC, CoWoS packaging', 'TSMC, also with advanced packaging'],
  ['Where you get one', 'Buy it, or rent it from almost any cloud', 'Rent it from Google Cloud']
];

// ---------- What if? supply shocks (a simplified, illustrative model) ----------
const RISK_STAGES = [
  { id: 'design', name: 'GPU design', art: 'design', needs: 'engineers, EDA software and a finished layout' },
  { id: 'euv', name: 'EUV scanners', art: 'scanner', needs: 'ZEISS optics, TRUMPF lasers and assembly at ASML' },
  { id: 'logic', name: 'Logic dies', art: 'die', needs: 'EUV scanners, wafers, photoresist and a leading-edge foundry' },
  { id: 'hbm', name: 'HBM stacks', art: 'hbm', needs: 'DRAM fabs, wafers and die stacking' },
  { id: 'pack', name: 'Packaging', art: 'package', needs: 'logic dies, HBM stacks, interposers and substrate film' },
  { id: 'servers', name: 'AI servers', art: 'server', needs: 'packaged GPUs, boards and a system builder' }
];
// s = status: run · slow (slower growth) · risk (at risk) · stop (paused)
const RISK_STATUS = { run: ['Running', '#2558e6'], slow: ['Slower growth', '#c98a14'], risk: ['At risk', '#e06a1b'], stop: ['Paused', '#d23c3c'] };
const RISK_STAGE_WHY = {
  run: 'Not affected at this point. Work continues as normal.',
  slow: 'Existing lines keep running, but new capacity cannot be added, so output grows more slowly than planned.',
  risk: 'Still running on parts already in stock. Output falls once that stock runs out.',
  stop: 'This stage loses its supply directly, so new output stops.'
};
// Map nodes: one company per role, placed at a headquarters or a key site.
const RISK_NODES = {
  zeiss: { cc: 'DE', role: 'Optics', lon: 10.1, lat: 48.8, feeds: ['asml'] },
  asml: { cc: 'NL', role: 'Scanners', lon: 5.4, lat: 51.4, feeds: ['tsmc', 'hynix'] },
  sumco: { cc: 'JP', role: 'Wafers', lon: 139.75, lat: 35.68, feeds: ['tsmc', 'hynix'] },
  nvidia: { cc: 'US', role: 'Design', lon: -121.95, lat: 37.37, feeds: ['tsmc'] },
  hynix: { cc: 'KR', role: 'Memory', lon: 127.44, lat: 37.27, feeds: ['tsmc'] },
  tsmc: { cc: 'TW', role: 'Logic + package', lon: 120.98, lat: 24.8, feeds: ['foxconn'] },
  foxconn: { cc: 'US', role: 'Servers', lon: -95.37, lat: 29.76, feeds: [] }
};
const RISK_COUNTRIES = { DE: [10.1, 50.5], NL: [5.4, 52.2], JP: [138, 36], KR: [127.8, 36.4], TW: [121, 23.7], US: [-100, 38], CD: [23.6, -2.9] };
// first / lasts: stage statuses in the order of RISK_STAGES, after a few weeks and if the stop lasts many months.
const RISK_CASES = {
  zeiss: { kind: 'co', who: 'zeiss', title: 'What if ZEISS stopped making EUV optics?', src: 'euv asml',
    first: 'run risk run run run run', lasts: 'run stop slow slow risk risk',
    firstText: 'Scanners already built keep shipping, and fabs keep running the machines they have. The pipeline of new mirror sets starts to run dry.',
    lastsText: 'ASML cannot finish new EUV scanners. Fabs that planned to add capacity miss their targets, so new logic and memory output grows more slowly, and packaging and servers feel it later.',
    alt: 'Not soon. ZEISS is the only supplier of the mirrors inside EUV scanners, and building a second optics maker would take many years.' },
  asml: { kind: 'co', who: 'asml', title: 'What if ASML stopped shipping scanners?', src: 'euv asml',
    first: 'run stop run run run run', lasts: 'run stop slow slow risk risk',
    firstText: 'No new EUV scanners leave the factory, but the machines already in fabs keep printing wafers.',
    lastsText: 'Fabs that planned to add EUV machines miss their production targets. New GPU and memory output grows more slowly, even while older lines keep running. Servicing and spare parts become a worry too.',
    alt: 'No. ASML is the only commercial maker of EUV scanners, and other lithography tools cannot print the finest layers in the same way.' },
  sumco: { kind: 'co', who: 'sumco', title: 'What if SUMCO stopped shipping wafers?', src: 'wafer',
    first: 'run run risk risk run run', lasts: 'run run slow slow risk risk',
    firstText: 'Fabs keep weeks of wafers in stock, so production continues while buyers look for more.',
    lastsText: 'Other wafer makers raise output, but every fab qualifies wafers process by process, which takes months. Logic and memory growth slows while that happens.',
    alt: 'Partly. Shin-Etsu, GlobalWafers, Siltronic and SK Siltron also make 300 mm wafers, but switching needs requalification.' },
  nvidia: { kind: 'co', who: 'nvidia', title: 'What if NVIDIA stopped sending new designs?', src: 'nv10k',
    first: 'stop run run run run run', lasts: 'stop run slow run risk risk',
    firstText: 'Chips already designed keep being made, so supply barely changes at first.',
    lastsText: 'Without new designs, foundry slots fill with other customers’ chips and fewer NVIDIA packages reach server builders. AI servers depend on other accelerators.',
    alt: 'Partly. AMD GPUs, Google TPUs and in-house chips such as AWS Trainium exist, but much AI software is written for CUDA and would need to be ported.' },
  hynix: { kind: 'co', who: 'hynix', title: 'What if SK hynix stopped shipping HBM?', src: 'hbm hynix micron',
    first: 'run run run risk risk run', lasts: 'run run run slow risk risk',
    firstText: 'Packaging lines use HBM already in stock, then start to run short.',
    lastsText: 'Samsung and Micron cannot cover the gap quickly, so fewer complete GPU packages are built and AI server output falls.',
    alt: 'Partly. Samsung and Micron also make HBM, but each GPU is qualified with specific memory parts and HBM has been sold out well in advance.' },
  tsmc: { kind: 'co', who: 'tsmc', title: 'What if TSMC stopped making chips?', src: 'tsmc cowos',
    first: 'run run stop run stop risk', lasts: 'run run stop slow stop stop',
    firstText: 'New compute dies and CoWoS packages stop at once. Server builders use GPUs already in the pipeline.',
    lastsText: 'Without new packages, AI server production stops. HBM piles up with nowhere to go, so memory makers slow down too.',
    alt: 'Not quickly. Samsung and Intel run leading-edge fabs, but moving a design to another process means redoing much of the physical design, typically a year or more, and advanced packaging capacity is scarce.' },
  foxconn: { kind: 'co', who: 'foxconn', title: 'What if Foxconn stopped building servers?', src: 'nvus supermicro',
    first: 'run run run run run risk', lasts: 'run run run run run slow',
    firstText: 'Finished GPU modules wait in warehouses while orders move to other builders.',
    lastsText: 'Wistron, Quanta, Dell and Supermicro take on more work. Server output grows more slowly, but chips keep flowing.',
    alt: 'Yes, in part. Several companies build GPU servers, so capacity can shift within months.' },
  DE: { kind: 'cc', cc: 'DE', title: 'What if supplies from Germany stopped?', src: 'euv wacker',
    first: 'run risk risk risk run run', lasts: 'run stop slow slow risk risk',
    firstText: 'ZEISS optics, TRUMPF lasers and WACKER polysilicon stop shipping. Scanners and wafers in the pipeline keep fabs busy for now.',
    lastsText: 'No new EUV scanners can be finished, and wafer makers must find polysilicon elsewhere. New chip capacity grows more slowly.',
    alt: 'Polysilicon has other suppliers, but EUV mirrors and drive lasers do not.' },
  NL: { kind: 'cc', cc: 'NL', title: 'What if supplies from the Netherlands stopped?', src: 'euv asml',
    first: 'run stop run run run run', lasts: 'run stop slow slow risk risk',
    firstText: 'ASML is in Veldhoven, so new scanners stop. Installed machines keep running.',
    lastsText: 'Fabs cannot add EUV capacity, and service and parts for existing machines get harder. New chip output grows more slowly.',
    alt: 'No. The only EUV scanner maker is here.' },
  JP: { kind: 'cc', cc: 'JP', title: 'What if supplies from Japan stopped?', src: 'wafer abf tel',
    first: 'run run risk risk risk run', lasts: 'run run slow slow stop risk',
    firstText: 'Wafers, photoresist, substrate film and many tools come from Japan. Fabs and packaging lines use their stock.',
    lastsText: 'Without Japanese wafers and resist, fabs slow down. Without ABF film, substrates for large packages cannot be made, so packaging stops.',
    alt: 'Only in part. Other wafer makers exist, but Japan dominates photoresist and ABF film.' },
  KR: { kind: 'cc', cc: 'KR', title: 'What if supplies from South Korea stopped?', src: 'hbm hynix micron',
    first: 'run run run risk risk run', lasts: 'run run run stop stop risk',
    firstText: 'SK hynix and Samsung, two of the three HBM makers, stop shipping. Packaging uses what is in stock.',
    lastsText: 'Micron alone can cover only a small part of HBM demand, so most GPU packages cannot be completed.',
    alt: 'Barely. Micron is the only other HBM maker.' },
  TW: { kind: 'cc', cc: 'TW', title: 'What if supplies from Taiwan stopped?', src: 'tsmc cowos',
    first: 'run run stop run stop risk', lasts: 'run run stop slow stop stop',
    firstText: 'TSMC fabs and packaging lines, and many board makers, stop at once.',
    lastsText: 'Leading-edge logic and CoWoS packaging have no ready substitute, so AI server production stops.',
    alt: 'Not for years. Fabs in Arizona, Japan and Germany are growing, but far smaller.' },
  CD: { kind: 'cc', cc: 'CD', title: 'What if cobalt from DR Congo stopped?', src: 'usgs',
    first: 'run run run run run run', lasts: 'run run risk run run run',
    firstText: 'Refiners and fabs hold stock, and a chip uses only tiny amounts of cobalt and tantalum. Prices rise first.',
    lastsText: 'Chipmakers can usually outbid battery makers for the small amounts they need, but supply of contact and barrier metals gets tighter.',
    alt: 'Yes, at a cost. Indonesia, Russia and others also mine cobalt, and Rwanda and Nigeria mine tantalum.' }
};

// ---------- The manufacturing trip (Inside a GPU → How it's made) ----------
// chain: the node of CHAIN highlighted in the mini map. acts: [label, icon, data-go | open:key | do:action].
const TRIP = {
  design: { rail: 'Design', art: 'design', place: 'Santa Clara, California · Example', chain: 'design', title: 'How is a GPU designed?',
    body: ['Engineers describe the chip in code, simulate it for months and turn it into a layout: tens of billions of transistors drawn as shapes on dozens of layers.', 'Nothing physical leaves this building. What goes to the factory is a file.'],
    who: 'nvidia synopsys cadence', why: ['Why use design software?', 'A chip like the H100 has about 80 billion transistors. Nobody places them by hand: design tools turn code into logic, place every block, route the wires and check timing and power long before any silicon exists.'],
    acts: [['Send the design', 'send', 'do:send'], ['See parallel paths', 'network', 'made/supply/design']], src: 'nv10k hopper' },
  transfer: { rail: 'Transfer', art: 'mask', place: 'California → Taiwan', chain: 'logic', title: 'What crosses the Pacific?',
    body: ['The design travels as data. At the foundry, each layer of the layout is written onto a photomask, a quartz plate that carries the pattern light will print.', 'A leading chip needs dozens of masks, made before the first wafer starts.'],
    who: 'nvidia tsmc hoya', why: ['What is a mask?', 'A plate of ultra-flat quartz with one layer’s pattern written in a thin absorbing film. The scanner shrinks it onto the wafer. A defect on a mask would be printed on every chip, so masks are inspected obsessively.'],
    acts: [['Go to the foundry', 'factory', 'trip/foundry']], src: 'tsmc' },
  foundry: { rail: 'Foundry', art: 'fab', place: 'Hsinchu, Taiwan · Example', chain: 'wafers', title: 'Where does the silicon come from?',
    body: ['Blank 300 mm wafers arrive from wafer makers such as SUMCO. They are sliced from crystals grown from polysilicon that companies like WACKER purify from quartz.', 'Inside the fab is a cleanroom with air many thousands of times cleaner than outdoors.'],
    who: 'wacker sumco tsmc', why: ['Why is a wafer round?', 'A silicon crystal is grown by slowly pulling a rotating seed out of molten silicon, which makes a round ingot. Slicing it gives round wafers; 300 mm is today’s standard size.'],
    acts: [['Enter the fab', 'factory', 'trip/fab/coat'], ['Trace silicon', 'route', 'made/minerals/trace/1']], src: 'wafer wacker' },
  fab: { rail: 'Fab floor', art: 'scanner', place: 'Fab floor · Cleanroom', chain: 'tools', subs: ['coat', 'expose', 'etch', 'inspect'] },
  coat: { title: 'Coat the wafer', n: 1, tool: 'Coater / developer',
    body: ['A track tool spins the wafer and spreads an even film of photoresist, a light-sensitive coating, then bakes it.', 'The wafer travels between tools in a sealed carrier along an overhead rail.'],
    who: 'tel shin', why: ['What is resist for?', 'Where light hits the resist, its chemistry changes. Developing it leaves a stencil, so the next step only touches the uncovered areas.'],
    acts: [['Expose the pattern', 'arrow-right', 'trip/fab/expose'], ['Inside the tool', 'scan-search', 'open:eq:coat'], ['Raw materials', 'gem', 'made/supply/wafers']], src: 'tel' },
  expose: { title: 'Print with light', n: 2, tool: 'EUV scanner',
    body: ['The scanner fires extreme ultraviolet light, 13.5 nm wavelength, off the mask and through a chain of mirrors that shrink the pattern four times onto the wafer, one field at a time.'],
    who: 'asml zeiss trumpf', why: ['Why extreme ultraviolet?', 'Shorter wavelengths print smaller features. EUV is absorbed by air and glass, so it travels in a vacuum and bounces off mirrors instead of passing through lenses.'],
    acts: [['Etch the pattern', 'arrow-right', 'trip/fab/etch'], ['Inside the tool', 'scan-search', 'open:eq:expose'], ['What if ASML stopped?', 'triangle-alert', 'made/risk/asml/lasts']], src: 'euv' },
  etch: { title: 'Etch the pattern', n: 3, tool: 'Plasma etcher',
    body: ['A plasma etcher removes material wherever the resist left openings, carving trenches only nanometres wide.', 'Deposition tools then fill them with metal or insulator, and polishing makes the surface flat again.'],
    who: 'lam applied tel', why: ['Why use plasma?', 'Ions in a plasma can be pulled straight down, so they cut deep, vertical walls instead of eating sideways like a liquid would.'],
    acts: [['Inspect the wafer', 'arrow-right', 'trip/fab/inspect'], ['Inside the tool', 'scan-search', 'open:eq:etch']], src: 'lam amat' },
  inspect: { title: 'Inspect and repeat', n: 4, tool: 'Inspection',
    body: ['Inspection tools scan for particles and pattern defects, and metrology measures line widths and how well each layer lines up with the last.', 'Then the loop starts again. A leading chip goes round it dozens of times over about three months.'],
    who: 'kla tsmc', why: ['Why repeat so many times?', 'Each pass builds one layer: transistors first, then more than a dozen layers of copper wiring stacked above them.'],
    acts: [['Test the dies', 'arrow-right', 'trip/test'], ['Repeat the cycle', 'rotate-ccw', 'trip/fab/coat'], ['Inside the tool', 'scan-search', 'open:eq:inspect']], src: 'kla' },
  test: { rail: 'Testing', art: 'dice', place: 'Die sort · Taiwan', chain: 'compute', title: 'Which chips work?',
    body: ['Every die on the finished wafer is probed: fine needles touch its pads and a tester runs electrical checks.', 'Dies that fail are marked and never packaged.'],
    picked: ['Yield is the share of dies that pass. Big dies yield worse, because one defect anywhere ruins the whole die.', 'This passing die is sawn out of the wafer and sent to packaging.'],
    who: 'advantest tsmc', why: ['How does testing work?', 'A probe card with thousands of needles lands on each die in turn. The tester sends patterns in, reads results out and checks speed and power. The finished package is tested again later.'],
    acts: [['Run the test', 'play', 'do:test'], ['Package this die', 'package', 'trip/assembly'], ['How testing works', 'circle-help', 'open:eq:test']], src: 'adv' },
  assembly: { rail: 'Assembly', art: 'package', place: 'Advanced packaging · Taiwan', chain: 'package', title: 'Where did the memory come from?',
    body: ['HBM stacks arrive from memory makers in Korea and the US, and substrates from Japan.', 'With CoWoS, the compute die and the HBM stacks are bonded side by side on a silicon interposer, which is then mounted on the substrate.'],
    who: 'tsmc hynix micron', why: ['Why put memory so close?', 'Thousands of wires join each stack to the die. Running millimetres instead of centimetres, they can be very wide and fast while spending less energy per bit.'],
    acts: [['Assemble', 'combine', 'do:assemble'], ['Inside HBM', 'layers', 'hbm'], ['Build the server', 'arrow-right', 'trip/server'], ['What if packaging stalls?', 'triangle-alert', 'made/risk/tsmc/first']], src: 'cowos hbm' },
  server: { rail: 'Server', art: 'server', place: 'Houston, Texas · Example', chain: 'server', title: 'What goes into a server?',
    body: ['Eight GPU modules share one baseboard, linked so they can work as one large GPU. Host CPUs, network cards and liquid cooling complete the machine.'],
    who: 'foxconn nvidia dell', why: ['Why Houston?', 'In 2025 NVIDIA announced that Foxconn would build AI supercomputers in Houston and Wistron near Dallas. Building near customers shortens shipping and reduces trade risk.'],
    acts: [['Visit the data center', 'arrow-right', 'trip/datacenter'], ['Server route', 'route', 'made/journey/6/server']], src: 'nvus supermicro' },
  datacenter: { rail: 'Data center', art: 'rack', place: 'A data center · Example', chain: 'server', title: 'Running an AI model',
    body: ['Racks of servers fill long rows. A prompt lands on one of them: the model’s weights stream from HBM into the compute die, and tokens flow back over the network many times a second.'],
    who: 'dell super aws', why: ['What happens to an old server?', 'After a few years, newer chips do more work per watt. Old servers are resold for lighter jobs or taken apart, and metals such as copper and gold can be recovered.'],
    acts: [['Inspect the GPU', 'scan-search', 'gpu/compute'], ['Run a prompt', 'zap', 'open:prompt'], ['Take the quiz', 'graduation-cap', 'open:quiz'], ['Replay the journey', 'rotate-ccw', 'trip/design']], src: 'h100' }
};
const TRIP_ORDER = ['design', 'transfer', 'foundry', 'fab/coat', 'fab/expose', 'fab/etch', 'fab/inspect', 'test', 'assembly', 'server', 'datacenter'];
const TRIP_SPOTS = {
  design: { send: 'Send layout', emu: 'Emulator' },
  server: { gpus: 'GPUs × 8', cpus: 'Host CPUs', net: 'Network', cool: 'Cooling' },
  datacenter: { gpu: 'Inspect GPU', cool: 'Cooling loop' },
  foundry: { door: 'Enter fab', truck: 'Wafer delivery' },
  transfer: { sc: 'Santa Clara', tw: 'Hsinchu' }
};
const TRIP_NOTES = {
  emu: 'Hardware emulators run a new design far slower than the real chip, but fast enough to boot software before the design is finished.',
  truck: 'Wafers travel in sealed boxes of 25, so they never meet outside air.',
  sc: 'Design teams in California. What leaves is a file describing every layer.',
  tw: 'The foundry writes the masks and plans the wafer start.',
  gpus: 'Eight modules on one baseboard, joined by a high-speed switch so they can share data as if they were one GPU.',
  cpus: 'Two server CPUs run the operating system, load data and hand work to the GPUs.',
  net: 'Fast network cards, often one per GPU, link this server to thousands of others for training.',
  cool: 'Cold plates on each GPU carry liquid to the rack’s cooling loop. One AI server can draw more than 10 kW.'
};

// ---------- Journey place cards: what happens at each place, what it hands on, how we know ----------
// [title, what happens, hand-off, companies, [link, label], how we know, sources]
const PLACE_NOTES = {
  design: ['A design leaves as a file', 'Engineers decide where every arithmetic unit, memory controller and wire goes, then check the layout for months before releasing it to the foundry.', 'Only the logic fab receives this layout. The memory fab works from its own memory design.', 'nvidia synopsys cadence', ['trip/design', 'Visit the design studio'], 'NVIDIA is headquartered in Santa Clara and says in its annual report that it relies on foundries such as TSMC. Real design work is spread across many teams; one site stands for all of them here.', 'nv10k'],
  wafers: ['Blank wafers for two fabs', 'Wafer makers grow single crystals of silicon, slice them into 300 mm discs and polish them to a mirror finish.', 'Batches can go both to a logic fab in Taiwan and to a memory fab in South Korea.', 'sumco shin wacker', ['made/minerals/trace/1', 'Trace silicon from quartz'], 'SUMCO and Shin-Etsu describe their wafer production in Japan. Which wafer maker supplies a particular fab is not public, so the pairing here is an example.', 'wafer wacker'],
  scanner: ['Machines from Europe', 'In Germany, ZEISS polishes mirrors and TRUMPF builds the laser. In the Netherlands, ASML combines them with thousands of other parts into an EUV scanner.', 'A scanner stays in one fab for years and prints many different designs, so it often arrives long before any given layout.', 'asml zeiss trumpf', ['fab', 'Explore the fab'], 'ASML, ZEISS and TRUMPF all describe their EUV partnership publicly. A fab also needs many other tools, from deposition to inspection.', 'euv asml'],
  logic: ['The compute dies are printed', 'TSMC turns blank wafers into GPU dies one layer at a time, using the design, the scanners and hundreds of other tools.', 'Finished wafers go to test, where each die is probed before anything is cut.', 'tsmc', ['trip/fab/coat', 'Walk the fab floor'], 'NVIDIA names TSMC as the foundry for its data-center GPUs, and the H100 uses TSMC’s 4N process. The exact fab site for a given chip is not published.', 'tsmc h100'],
  memory: ['Memory is made elsewhere', 'SK hynix builds DRAM wafers in South Korea. The process is tuned for dense memory cells, not for fast logic.', 'DRAM dies are thinned and stacked into HBM before they ever meet the GPU.', 'hynix samsung micron', ['hbm', 'Inside HBM'], 'SK hynix, Samsung and Micron all make HBM. SK hynix has announced HBM supply for NVIDIA accelerators, but the supplier for a single module can vary.', 'hynix micron'],
  die: ['Only good dies go on', 'Probe needles test every die on the finished wafer. The wafer is then cut, and only the dies that passed are kept.', 'Good dies travel to packaging, often in the same region.', 'tsmc advantest', ['trip/test', 'Run the wafer test'], 'Testing dies before packaging is standard practice, with testers from firms such as Advantest. The yields shown on this site are examples, not real data.', 'adv'],
  hbm: ['Stacks of memory', 'Eight or twelve DRAM dies are stacked on a base die and joined by thousands of vertical links.', 'Finished stacks are tested and shipped to the packaging site.', 'hynix micron samsung', ['gpu/hbm/stack', 'Unstack the memory'], 'JEDEC’s HBM3 standard defines how a stack connects. Stack heights and capacities vary by product.', 'hbm hynix'],
  substrate: ['The base of the package', 'IBIDEN builds many-layer substrates on Ajinomoto build-up film in Japan.', 'Substrates go to the packaging site to receive the interposer.', 'ibiden aji', ['gpu/substrate/layers', 'Cut through the layers'], 'Ajinomoto states that its film is used in most high-end chip substrates. Which substrate maker serves a given GPU is not public; IBIDEN is an example.', 'abf'],
  package: ['Everything meets', 'With CoWoS, the compute die and the HBM stacks are bonded side by side on a silicon interposer, which is then mounted on the substrate and tested.', 'The tested package goes on to board assembly.', 'tsmc ase amkor', ['trip/assembly', 'Assemble the package'], 'TSMC describes CoWoS as the packaging behind leading AI accelerators. Other packaging firms handle some steps for some products.', 'cowos'],
  module: ['A package gets a board', 'The package is soldered to a board with power regulators and connectors, then topped with a cold plate.', 'Modules go to the server builder, eight to a baseboard.', 'foxconn wistron ti', ['gpu/board/power', 'Follow the power'], 'Board assembly sites vary by product; Taiwan is used here as an example.', 'ti h100'],
  server: ['Into a server', 'Foxconn builds complete AI servers and racks in Houston: GPUs, CPUs, networking and liquid cooling.', 'Racks ship to data centers, where cloud companies rent them out.', 'foxconn wistron dell super', ['trip/server', 'Build the server'], 'In 2025 NVIDIA announced AI supercomputer manufacturing with Foxconn in Houston and Wistron in Dallas. Many other server builders exist worldwide.', 'nvus']
};

// Glossary term → a related place to go next.
const TERM_LINK = {
  Accelerator: ['tpu', 'GPU vs. TPU'], Bandwidth: ['hbm', 'Inside HBM'], 'Base die': ['hbm/base', 'Inside HBM'], Chiplet: ['open:co:amd', 'AMD'], CMP: ['open:eq:polish', 'Polish flat'],
  CoWoS: ['stage/pack', 'Packaging'], CUDA: ['gpu/compute/sm', 'Inside one SM'], Die: ['stage/fab', 'Fabrication'], DRAM: ['hbm/dram', 'Inside HBM'], EDA: ['stage/design', 'Chip design'],
  Etching: ['trip/fab/etch', 'Etch in the tour'], EUV: ['stage/tools', 'How a scanner prints'], Fab: ['fab', 'Explore the fab'], Fabless: ['open:co:nvidia', 'NVIDIA'], Foundry: ['open:co:tsmc', 'TSMC'],
  GDDR: ['hbm', 'Which memory holds a model?'], GPU: ['gpu', 'Take a GPU apart'], HBM: ['hbm', 'Inside HBM'], Interposer: ['gpu/interposer/wiring', 'Follow one read'], Lithography: ['trip/fab/expose', 'Print with light'],
  Mask: ['open:eq:mask', 'Photomask blanks'], Node: ['stage/fab', 'Fabrication'], OSAT: ['open:co:ase', 'ASE'], Package: ['stage/pack', 'Packaging'], Photoresist: ['trip/fab/coat', 'Coat the wafer'],
  Reticle: ['open:eq:mask', 'Photomask blanks'], Substrate: ['gpu/substrate/layers', 'Cut through the layers'], 'Tape-out': ['trip/transfer', 'What crosses the Pacific?'], TPU: ['tpu', 'GPU vs. TPU'],
  Transistor: ['gpu/compute/inside', 'Inside the die'], TSV: ['hbm/tsv', 'Vertical links'], Wafer: ['made/minerals/trace/1', 'Quartz to wafer'], Yield: ['trip/test', 'Run the wafer test']
};

// Materials found in each GPU part (see also the uses table).
const PART_MATS = { compute: ['si', 'cu', 'co', 'w', 'ta'], hbm: ['si', 'w', 'cu'], interposer: ['si', 'cu', 'sn'], substrate: ['cu', 'sn', 'ag'], board: ['cu', 'au', 'ag', 'sn'] };

// A worked example for each close-up hotspot.
const SPOT_EXAMPLE = {
  sm: 'While a model reads a long prompt, different SMs can work on different parts of the text at the same time.',
  l2: 'If several SMs need the same block of weights, the second one finds it in L2 instead of asking HBM again.',
  mc: 'One request for a block of weights becomes a burst of reads spread across several stacks at once.',
  tc: 'A tensor core multiplies a whole small block of a matrix in one step, where CUDA cores would need many separate multiply-adds.',
  rf: 'A thread adding up a long sum keeps the running total in a register and updates it every step.',
  l1: 'Threads in one SM load a tile of a matrix into shared memory once, then all reuse it.',
  ws: 'When one warp stalls waiting for memory, the scheduler switches to another warp on the next clock tick.',
  cuda: 'Applying an activation function to every number in a layer is ordinary arithmetic, done by CUDA cores.',
  dram: 'A 24 GB stack holds the weights of a model with about 12 billion parameters at 16 bits each.',
  base: 'It collects bits from all eight layers and drives them out over the wide bus to the GPU.',
  tsv: 'A read from the top layer travels down through every layer below it in a fraction of a nanosecond.',
  ihbm: 'Every word a chatbot writes needs the model’s weights read again, much of them from these stacks.',
  wire: 'About a thousand wires run side by side to each stack, so a whole block of data crosses at once.',
  idie: 'The arriving block lands in L2 cache, where SMs can pick it up.',
  fine: 'Thousands of these bumps sit under the interposer, many of them only carrying power.',
  cul: 'Some sheets are solid copper planes that spread power and ground evenly under the chip.',
  balls: 'A large AI package can have several thousand solder balls on its underside.',
  pwr: 'A server power shelf supplies the module at a fixed voltage such as 54 V.',
  vreg: 'When the GPU suddenly starts a big matrix multiply, the regulators must supply extra current within microseconds.',
  pkg: 'This is the part that gets swapped if a GPU fails, not the dies inside it.'
};

// ---------- How it started (company backstories, own wording) ----------
const CO_STORY = {
  nvidia: 'NVIDIA began in graphics. In 1999 it sold the GeForce 256 as a “GPU”, a chip that drew 3D scenes with many small units working side by side. In 2006 CUDA let programmers use those same units for ordinary maths, and neural networks turned out to need exactly that kind of parallel work.',
  intel: 'Intel has designed and built its own chips since 1968. Its Ponte Vecchio data-center GPU, shown in 2021 and sold as the Max 1550, mixes tiles from Intel’s fabs with tiles made by TSMC, so even the company that owns fabs buys some silicon from a foundry.',
  google: 'Around 2013 Google estimated that speech recognition alone could double its data-center needs if run on ordinary processors. A small team designed, built and deployed the first TPU in about 15 months, and it began serving Google’s own products in 2015.',
  asml: 'ASML was set up in 1984 as a joint venture of Philips and ASM International, in a shed beside a Philips building near Eindhoven. It bet on EUV for decades: it bought the light-source maker Cymer in 2013 and shipped production EUV scanners to fabs from about 2017.',
  zeiss: 'Ordinary lithography uses lenses, but EUV light is absorbed by glass. ZEISS spent roughly a quarter of a century learning to make multilayer mirrors smooth to a fraction of an atom’s width so that EUV light could be steered at all.',
  tsmc: 'In 1987 Taiwan’s government research institute and Philips helped Morris Chang start TSMC. Its idea was new: a fab that makes chips only for others and never sells its own. That let small design teams order leading-edge chips without building a factory.',
  hynix: 'SK hynix made the first HBM in 2013. For years stacked memory was a niche product for a few graphics cards and supercomputers. When AI training made bandwidth the bottleneck, HBM moved to the centre of every accelerator package.',
  aji: 'Ajinomoto is famous for seasoning made from amino acids. Its chemists applied what they had learned from amino-acid chemistry to make a thin insulating resin film, and in the late 1990s that film started appearing in PC processor packages, which needed many more fine wiring layers.'
};
const CO_STORY_SRC = { nvidia: 'geforce cuda', intel: 'intelmax', google: 'tpupaper', asml: 'asml euv', zeiss: 'euv', tsmc: 'tsmc', hynix: 'hynix hbm', aji: 'abf' };

// ---------- More on each fab tool (what it depends on, who else is involved) ----------
const EQ_MORE = {
  expose: ['The scanner is an assembly of many countries’ work: German mirrors and lasers, US light-source engineering, Dutch integration. It also needs a mask for every layer and resist that reacts to 13.5 nm light.', 'asml zeiss trumpf schott'],
  etch: ['Plasma etching needs exact gas flows, steady low pressure and strong vacuum pumps. A small drift in any of them changes the depth or the shape of the trench.', 'lam applied ebara air'],
  inspect: ['Measurements only help if they feed back quickly. Results from one wafer are used to adjust alignment and focus for the next wafers in the same batch.', 'kla asml'],
  test: ['Toolmakers sell the testers; assembly-and-test companies run them as a service for chip designers. Those are two separate businesses, often in different countries.', 'advantest ase amkor'],
  deposit: ['Films are grown from gases that react on the wafer surface, so results depend on gas purity, temperature and pressure as much as on the tool.', 'applied lam air'],
  coat: ['A coat track depends on the chemistry it spreads. Photoresist has to match the scanner’s light, so resist makers, track makers and scanner makers tune their products together.', 'tel shin asml'],
  clean: ['Cleaning tools use ultrapure water and chemicals, and they must remove dirt without harming features only a few nanometres wide.', 'screen tel'],
  polish: ['CMP combines a spinning pad, an abrasive slurry and carefully controlled pressure. Too little removes nothing, too much damages the layer below.', 'ebara applied'],
  dice: ['Thin memory dies let more layers fit in one HBM stack. The toolmaker often supplies both the machine and the grinding wheels and blades it wears out.', 'disco hynix micron'],
  mask: ['Every layer of a new design needs its own mask, and a single defect on a mask repeats on every chip it prints. Blanks must be nearly perfect before any pattern is written.', 'hoya asml']
};

// ---------- Example accelerators (different generations, for orientation) ----------
const ACCELS = [
  ['nvidia', 'NVIDIA H100 SXM', 'GPU', 'One large die made on TSMC 4N, programmed with CUDA.', '80 GB HBM3', 'h100'],
  ['amd', 'AMD Instinct MI300X', 'GPU', 'Eight compute chiplets on 5 nm plus base dies on 6 nm, programmed with ROCm.', '192 GB HBM3', 'mi300'],
  ['intel', 'Intel Max 1550', 'GPU', 'Base tiles from Intel’s fabs joined to compute tiles made by TSMC.', '128 GB HBM2e', 'intelmax'],
  ['google', 'Google TPU v5p', 'TPU', 'Built only for machine learning and rented through Google Cloud rather than sold.', '95 GiB HBM usable per chip', 'tpuv5p']
];
