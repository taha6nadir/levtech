// [icon, label, part count, API slug]
export const categories = [
  ['fan', 'Case Fans', '636', 'case-fans'], ['fan', 'Coolers', '741', 'coolers'], ['cpu', 'CPUs', '505', 'cpus'],
  ['external-drive', 'External Storage', '444', 'external-storage'], ['gamepad', 'Game Controllers', '109', 'controllers'],
  ['headphones', 'Gaming Headsets', '555', 'headsets'], ['keyboard', 'Gaming Keyboards', '659', 'keyboards'],
  ['laptop', 'Gaming Laptops', '495', 'laptops'], ['mouse', 'Gaming Mice', '753', 'mice'],
  ['monitor', 'Gaming Monitors', '3,915', 'monitors'], ['gpu', 'GPUs', '1,199', 'gpus'],
  ['cpu', 'HBA & RAID Cards', '131', 'hba-raid-cards'], ['drive', 'HDDs', '212', 'hdds'],
  ['mic', 'Microphones', '80', 'microphones'], ['cpu', 'Mini PCs', '182', 'mini-pcs'],
  ['motherboard', 'Motherboards', '3,249', 'motherboards'], ['cpu', 'NAS', '156', 'nas'],
  ['network', 'Network Cards', '118', 'network-cards'], ['switch', 'Network Switches', '757', 'network-switches'],
  ['case', 'PC Cases', '1,381', 'pc-cases'], ['speaker', 'PC Speakers', '45', 'speakers'],
  ['computer', 'Prebuilt PCs', '1,071', 'prebuilts'], ['bolt', 'PSUs', '687', 'psus'],
  ['cpu', 'Rack Cabinets', '271', 'rack-cabinets'], ['ram', 'RAM', '1,058', 'ram'],
  ['server', 'Servers', '381', 'servers'], ['bolt', 'SSDs', '465', 'ssds'],
  ['drop', 'Thermal Paste', '36', 'thermal-paste'], ['battery', 'UPS', '646', 'ups'],
  ['webcam', 'Webcams', '89', 'webcams'],
];

export const hardwareMenu = ['CPUs', 'GPUs', 'Motherboards', 'RAM', 'SSDs', 'HDDs', 'PC Cases', 'Case Fans', 'Power Supplies', 'CPU Coolers', 'Gaming Keyboards', 'Gaming Mice', 'Gaming Monitors', 'Webcams', 'Gaming Headsets', 'Prebuilt PCs', 'Game Controllers', 'Microphones', 'Gaming Laptops', 'External Storage', 'PC Speakers', 'Network Cards', 'Thermal Paste'];

export const homelabMenu = ['Servers', 'NAS', 'Network Cards', 'Network Switches', 'Rack Cabinets', 'UPS', 'HBA & RAID Cards', 'Mini PCs'];

export const menuIconByName = {
  CPUs: 'cpu', GPUs: 'monitor', Motherboards: 'motherboard', RAM: 'ram', SSDs: 'bolt', HDDs: 'drive',
  'PC Cases': 'case', 'Case Fans': 'fan', 'Power Supplies': 'bolt', 'CPU Coolers': 'fan',
  'Gaming Keyboards': 'keyboard', 'Gaming Mice': 'mouse', 'Gaming Monitors': 'monitor', Webcams: 'webcam',
  'Gaming Headsets': 'headphones', 'Prebuilt PCs': 'computer', 'Game Controllers': 'gamepad',
  Microphones: 'mic', 'Gaming Laptops': 'laptop', 'External Storage': 'external-drive',
  'PC Speakers': 'speaker', 'Network Cards': 'network', 'Thermal Paste': 'drop', Servers: 'server',
  NAS: 'server', 'Network Switches': 'switch', 'Rack Cabinets': 'server', UPS: 'battery',
  'HBA & RAID Cards': 'cpu', 'Mini PCs': 'computer',
};

// Menu labels that don't exactly match the grid label -> API slug.
export const menuSlugByName = {
  ...Object.fromEntries(categories.map(([, name, , slug]) => [name, slug])),
  'Power Supplies': 'psus',
  'CPU Coolers': 'coolers',
};

// Every category the API can serve; only CPUs is wired to a page for now.
export const API_CATEGORY_SLUGS = categories.map(([, , , slug]) => slug);

// Categories that have a working products page today.
export const ENABLED_CATEGORY_SLUGS = ['cpus'];

export const categoryLabelBySlug = Object.fromEntries(categories.map(([, name, , slug]) => [slug, name]));
