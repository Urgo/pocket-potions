'use strict';
/* Game data. Potion and ingredient names follow the 2011 original.
   Rows marked (orig) use numbers documented from the original; the rest are balanced to fit. */

// id: [name, coin price (0 = not sold for coins), gem price, plant name, plant gem price, grow seconds, unlock level]
const ING = {
  thorn:   ['Rose Thorn',10,0,'Rose Bush',2,120,1],            // plant price (orig)
  moon:    ['Moonflower',15,0,'Moonflower Plant',4,240,2],     // (orig)
  mandrake:['Mandrake Root',20,0,'Mandrake Plant',6,360,3],    // (orig)
  violet:  ['Shrinking Violet',22,0,'Shrinking Violets',7,480,4],
  flax:    ['Flaxen Fibers',24,0,'Flax Plant',8,600,5],
  wolf:    ['Wolfsbane',28,0,'Wolfsbane Plant',9,720,6],
  shroom:  ['Spooky Shroom',26,0,'Spooky Shrooms',9,600,8],
  fairy:   ['Fairy Dust',45,0,'Fairy Lantern',12,1200,9],
  fire:    ['Fire Flower',34,0,'Fire Flower Plant',11,900,10],
  sundew:  ['Sundew',36,0,'Sundew Plant',11,1000,11],
  nettle:  ['Singing Nettle',42,0,'Singing Nettles',13,1200,13],
  clover:  ['Lucky Clover',38,0,'Lucky Clover Patch',12,1100,14],
  bella:   ['Belladonna',48,0,'Belladonna Bush',15,1500,16],
  lily:    ['Star Lily',60,0,'Star Lily Bed',18,1800,43],
  dfruit:  ['Dragon Fruit',75,0,'Dragon Fruit Vine',22,2100,59],
  orchid:  ['Ghost Orchid',90,0,'Ghost Orchid Pot',26,2400,74],
  amulet:  ['Enchanted Amulet',0,0],
  petal:   ['Rose Petals',0,1],
  moth:    ['Mothballs',0,1],
  seaweed: ['Seaweed',0,1],
  clue:    ['Clue Goo',0,1],
  lamp:    ['Lamp Oil',0,1],
  carrot:  ['Charmed Carrot',0,1],
  dream:   ['Dream Dust',0,1],
  glow:    ['Glow Goo',0,1],
  compass: ['Pirate Compass',0,1],
  tie:     ["Dad's Tie",0,1],
  nugget:  ['Gold Nugget',0,2],
  bubbles: ['Bath Bubbles',0,1],
  peanut:  ['Magic Peanut',0,1],
  wisp:    ['Wisp',0,2],
  apple:   ['Crystal Apple',0,2],
  pinwheel:['Pinwheels',0,1],
  steel:   ['Steel Rose',0,2],
};

// id: [name, rare, level, seconds, {ingredients}, qty, coins, xp, bottle shape, colour, effect blurb]
const POT = {
  love:   ['Love Potion',0,1,30,{thorn:3},8,80,2,0,'#ff6fa5','Smitten, floating on hearts'],                 // (orig)
  invis:  ['Invisible Elixir',0,2,300,{moon:3},20,160,4,1,'#cfe9f5','Now you see them...'],                   // (orig)
  dash:   ['Double Dash Drink',0,3,120,{mandrake:2,thorn:2},12,140,3,2,'#ff9d2e','Zooms around at double speed'],
  suds:   ['Scrubbing Suds',0,4,900,{violet:3,moon:1},24,260,6,3,'#8fd6ff','Squeaky clean and foamy'],
  tonic:  ['Hair Tonic',0,5,1800,{flax:3,mandrake:2},28,340,8,1,'#b0702c','Hair! So much hair!'],
  wolfy:  ['Essence of Werewolf',0,6,3600,{wolf:3,moon:2},32,460,11,4,'#7d6a5a','Awooooo!'],
  wereman:['Ointment of Wereman',0,7,2700,{wolf:2,thorn:3},28,420,10,3,'#d9a05b','A wolf who turns into a man. Sort of'],
  stink:  ['Stink Bomb',0,8,600,{shroom:2,mandrake:2},16,300,7,2,'#a4b82b','Hold your nose'],
  aerial: ['Aerial Elixir',0,9,14400,{fairy:2,amulet:3},50,1000,22,0,'#9fd0ff','Up, up and away'],             // recipe and time (orig)
  blast:  ['Blasting Brew',0,10,1200,{fire:3,shroom:1},20,420,10,2,'#ff5a2b','Ka-boom, slightly singed'],
  rain:   ['Rain Remedy',0,11,7200,{violet:3,sundew:2},40,760,17,1,'#4f8fe0','Brings their own weather'],
  bliz:   ['Blizzard in a Bottle',0,12,10800,{moon:4,fairy:2},46,900,20,3,'#dff4ff','Frozen to the tip of the nose'],
  party:  ['Party Potion',0,13,21600,{nettle:5,fairy:3,amulet:3},60,1500,32,0,'#e85be0','Confetti everywhere'],  // recipe (orig)
  fizzy:  ['Fizzy Fortuna',0,14,3600,{clover:4,fire:1},30,700,15,1,'#7fdc4a','Fizzing with loose change'],
  swamp:  ['Swamp Still',0,15,28800,{sundew:4,shroom:3},70,1500,34,4,'#5d8a3a','Creature from the lagoon'],
  remover:['Hair Today Remover',0,16,1800,{bella:2,flax:3},24,620,13,3,'#f3c7b0','Gone tomorrow'],
  dance:  ['Dancing Drink',0,17,7200,{nettle:4,clover:2},40,1050,22,2,'#ffd23f','Cannot stop the boogie'],
  barf:   ['Barfing Bisque',0,18,900,{shroom:4,bella:1},16,520,11,4,'#9bbf4a','Regret, in soup form'],
  prince: ['Prince Potion',0,19,18000,{clover:3,sundew:3,fairy:1},55,1500,32,0,'#4cc46a','Ribbit. Royally'],
  shut:   ['Shut-Eye Soup',0,20,43200,{moon:4,bella:3,violet:3},90,2400,52,4,'#6a5bd0','Sweet dreams'],
  brawny: ['Brawny Brew',0,21,10800,{mandrake:4,fire:3},45,1350,28,2,'#c9402e','Biceps on their biceps'],
  tempest:['Tempest Tonic',0,22,28800,{fire:3,nettle:3,violet:3},72,2200,46,1,'#46507a','A storm in a teacup'],
  ghost:  ['Ghostly Gulp',0,24,14400,{moon:4,bella:2},50,1700,40,1,'#dfe8ff','Boo, and so on'],
  stone:  ['Stone Cold Soup',0,26,21600,{mandrake:5,shroom:4},64,2250,50,4,'#9a9aa6','Solid as a rock. Is a rock'],
  thimble:['Thimble Tincture',0,28,7200,{violet:5,fairy:2},44,1650,38,0,'#c58af0','Mind where you step'],
  beanst: ['Beanstalk Broth',0,30,28800,{clover:5,flax:4,sundew:2},80,3000,66,2,'#58b83a','Fee, fi, fo, thump'],
  count:  ["The Count's Cordial",0,32,14400,{bella:4,wolf:3},56,2250,52,3,'#8c1030','Prefers the evening shift'],
  cloud9: ['Cloud Nine',0,34,21600,{fairy:5,nettle:3},66,2800,62,0,'#bfe6ff','Heavenly, with a light breeze'],
  prism:  ['Rainbow Rinse',0,37,28800,{fire:3,sundew:3,clover:3,violet:3},84,3800,80,1,'#ff8ad0','Every color, one at a time'],
  starry: ['Starlight Supreme',0,40,43200,{fairy:5,moon:5,bella:3,amulet:3},100,5200,110,4,'#3f48b8','Out of this world'],
  siren:  ['Siren Song',0,43,14400,{lily:4,violet:3},70,4600,100,1,'#3fc8b0','Splendid voice, slippery tail'],
  viking: ['Viking Vigor',0,47,21600,{mandrake:5,wolf:4,lily:2},80,5600,120,3,'#c98a4a','Will row for snacks'],
  pump:   ['Pumpkin Punch',0,51,7200,{lily:3,fire:3},56,4400,90,0,'#f08a28','Round, orange and pleased about it'],
  titan:  ['Tiny Titan Tonic',0,55,28800,{lily:4,clover:4,shroom:3},92,7600,155,2,'#6ac05a','Small. Extremely strong. Small'],
  gum:    ['Bubblegum Bliss',0,59,14400,{dfruit:4,nettle:3},76,6600,135,3,'#ff9ac8','Chewy, with a good bounce'],
  dragon: ['Dragon Draught',0,64,36000,{dfruit:5,fire:4,amulet:3},104,9800,195,4,'#4aa84a','Please mind the curtains'],
  zap:    ['Lightning Lemonade',0,69,10800,{dfruit:3,sundew:4,lily:2},72,7400,150,1,'#ffe84a','Arrived before you poured it'],
  royal:  ['Royal Reserve',0,74,28800,{orchid:4,clover:4,fairy:3},100,11000,210,0,'#8a2f9c','One would like another'],
  frostf: ['Frostfire Fizz',0,80,21600,{orchid:4,fire:3,moon:4},90,10600,200,2,'#7ad8f0','Hot head, cold feet'],
  lunar:  ['Lunar Latte',0,86,36000,{orchid:5,lily:4,bella:3},112,14000,260,3,'#c9cbe8','One small sip'],
  child:  ['Second Childhood',0,93,28800,{orchid:4,dfruit:4,violet:4},106,14600,270,0,'#ffb45a','Are we there yet?'],
  phil:   ["Philosopher's Punch",0,100,43200,{orchid:6,dfruit:5,lily:5,amulet:5},130,21000,380,4,'#ffc83a','The answer. Nobody recalls the question'],
  cupid:  ['Cupid Potion',1,2,600,{petal:3},20,400,10,0,'#ff4d6d','Wings, bow and bad aim'],                    // recipe (orig)
  granny: ['Granny Potion',1,3,900,{moth:3},22,460,11,1,'#c9b8e8','Instant grandmother'],                       // recipe (orig)
  diver:  ['Diver Potion',1,4,1200,{seaweed:3},24,520,12,3,'#1fa3a3','Twenty thousand leagues under the shop'],
  detect: ['Detective Draft',1,6,1800,{clue:3},26,600,14,1,'#8a6a3a','The game is afoot'],
  genie:  ['Genie in a Bottle',1,8,3600,{lamp:3},30,760,17,4,'#3f6be0','Your wish is on the house'],
  bunny:  ['Bunny Bounce',1,9,1800,{carrot:3},26,700,15,0,'#ffc9de','Hop, hop, hop'],
  butter: ['Buttercup Potion',1,10,3600,{dream:3},30,820,18,0,'#ffe04a','In full bloom'],
  radio:  ['Radioactive Rage',1,11,5400,{glow:3},34,940,21,2,'#7bff3d','Big, green and grumpy'],
  pirate: ['Pirate Potion',1,12,7200,{compass:3},38,1080,24,4,'#3a3a44','Arrr'],
  dad:    ["Dad's Draft",1,13,3600,{tie:3},30,940,20,2,'#c98a3a','Knows a joke about that'],
  golden: ['Golden Fortuna',1,15,14400,{nugget:3},50,2200,40,1,'#ffc21f','Solid gold'],
  bath:   ['Bubble Bath',1,16,3600,{bubbles:3},32,1100,23,3,'#b9e6ff','Floating in a bubble'],
  voodoo: ['Big Bad Voodoo',1,17,7200,{peanut:3},40,1400,28,4,'#8a2f8f','A bit stitched up'],
  wisps:  ['Whispering Wisps',1,18,10800,{wisp:3},46,2000,38,1,'#7ff0e0','Psst. Over here'],
  slumber:['Eternal Slumber',1,19,28800,{apple:3},70,2800,55,0,'#b01838','Awaiting true love. Or lunch'],
  patriot:['Patriot Potion',1,20,7200,{pinwheel:3},40,1700,32,2,'#3a5fcf','Fireworks included'],
  armor:  ['Instant Armor',1,22,14400,{steel:3},52,2600,48,3,'#aab4c2','Just add knight'],
};
const pot = id => { const p = POT[id]; return {id, name:p[0], rare:p[1], lvl:p[2], sec:p[3], ing:p[4], qty:p[5], coins:p[6], xp:p[7], shape:p[8], col:p[9], blurb:p[10]}; };

// Catalogue. type: [category, name, coins, gems, level, popularity, options]
const CAT = {
  cauldron:   ['cauldron','Iron Cauldron',500,0,1,0,{c:'#4a4658'}],
  cauldron2:  ['cauldron','Copper Cauldron',1400,0,4,4,{c:'#c06a34'}],
  cauldron3:  ['cauldron','Candy Cauldron',3500,0,8,7,{c:'#f08ab8'}],
  cauldron4:  ['cauldron','Royal Cauldron',0,14,10,12,{c:'#6b3fb0'}],
  table:      ['table','Wooden Table',100,0,1,1,{c:'#8a4f28'}],
  table2:     ['table','Oak Table',220,0,3,2,{c:'#c08a4a'}],
  table3:     ['table','Candy Table',600,0,6,4,{c:'#f6b7cf'}],
  table4:     ['table','Marble Table',1200,0,10,6,{c:'#d9dde8'}],
  table5:     ['table','Table of Scrolls',2200,0,14,9,{c:'#6a3d8c',scroll:1}],
  chair:      ['decor','Spindle Chair',80,0,1,2],
  fern:       ['decor','Topiary',140,0,1,3],
  barrel:     ['decor','Cider Barrel',160,0,2,3],
  candles:    ['decor','Skull Candle',240,0,2,4],
  books:      ['decor','Bookcase',420,0,3,6],
  lectern:    ['decor','Spell Lectern',380,0,4,5],
  pumpkin:    ['decor','Grinning Pumpkin',300,0,4,5],
  hat:        ['decor','Rabbit in a Hat',650,0,5,8],
  globe:      ['decor','Star Globe',900,0,7,9],
  orb:        ['decor','Crystal Ball',1100,0,8,10],
  armorst:    ['decor','Suit of Armor',1600,0,10,13],
  clock:      ['decor','Grandfather Clock',1900,0,11,14],
  applest:    ['decor','Poison Apple',0,5,6,12],
  throne:     ['decor','Velvet Throne',3200,0,14,20],
  fountain:   ['decor','Potion Fountain',0,15,12,30],
  mirror:     ['decor','Honest Mirror',6500,0,24,24],
  scope:      ['decor','Moon Telescope',8000,0,26,26],
  carousel:   ['decor','Carousel Horse',11000,0,28,30],
  goose:      ['decor','Golden Goose',14000,0,30,33],
  well:       ['decor','Wishing Well',18000,0,33,36],
  hoard:      ['decor',"Dragon's Hoard",24000,0,36,42],
  crystree:   ['decor','Crystal Tree',32000,0,40,50],
  aquarium:   ['decor','Bubbling Aquarium',45000,0,44,55],
  gramo:      ['decor','Singing Gramophone',55000,0,49,60],
  rocket:     ['decor','Broomstick Rocket',68000,0,57,66],
  gargoyle:   ['decor','Polite Gargoyle',80000,0,62,72],
  harp:       ['decor','Golden Harp',95000,0,67,78],
  icethrone:  ['decor','Ice Throne',110000,0,72,84],
  volcano:    ['decor','Pocket Volcano',130000,0,77,92],
  galaxy:     ['decor','Captured Galaxy',160000,0,84,100],
  portal:     ['decor','Mysterious Portal',200000,0,91,115],
  statue:     ['decor','Golden Statue of You',300000,0,98,140],
  snowman:    ['decor','Snowman',600,0,1,8,{season:'winter'}],
  fir:        ['decor','Festive Fir',1200,0,2,12,{season:'winter'}],
  cane:       ['decor','Candy Cane Lamp',900,0,2,9,{season:'winter'}],
  lovebal:    ['decor','Heart Balloons',600,0,1,8,{season:'valentine'}],
  chocs:      ['decor','Giant Box of Chocolates',900,0,2,9,{season:'valentine'}],
  swans:      ['decor','Kissing Swans',1200,0,2,12,{season:'valentine'}],
  egg:        ['decor','Painted Egg',600,0,1,8,{season:'spring'}],
  butterfly:  ['decor','Butterfly Jar',900,0,2,9,{season:'spring'}],
  blossom:    ['decor','Blossom Tree',1200,0,2,12,{season:'spring'}],
  sandcastle: ['decor','Sandcastle',600,0,1,8,{season:'summer'}],
  parasol:    ['decor','Beach Umbrella',900,0,2,9,{season:'summer'}],
  lemonade:   ['decor','Lemonade Stand',1200,0,2,12,{season:'summer'}],
  tomb:       ['decor','Talkative Tombstone',600,0,1,8,{season:'halloween'}],
  ghostlamp:  ['decor','Ghost Lantern',900,0,2,9,{season:'halloween'}],
  battree:    ['decor','Bat Tree',1200,0,2,12,{season:'halloween'}],
  rugr:       ['rug','Red Rug',60,0,1,1,{c:'#b23a3a',d:'#e8b04a'}],
  rugp:       ['rug','Purple Rug',90,0,3,2,{c:'#8a3fb0',d:'#d8a0f0'}],
  rugb:       ['rug','Midnight Rug',130,0,6,3,{c:'#2c4a8c',d:'#ffe07a'}],
  rugg:       ['rug','Mossy Rug',130,0,8,3,{c:'#4a8a3a',d:'#c8e88a'}],
  window:     ['wall','Sunny Window',120,0,1,3],
  portrait:   ['wall','Godmother Portrait',200,0,1,4],
  shelf:      ['wall','Bottle Shelf',260,0,2,5],
  torch:      ['wall','Wall Candle',180,0,3,4],
  mask:       ['wall','Moon Mask',420,0,5,7],
  seapic:     ['wall','Mermaid Painting',700,0,7,9],
  banner:     ['wall','Royal Banner',850,0,9,10],
  cuckoo:     ['wall','Cuckoo Clock',1300,0,12,14],
  glass:      ['wall','Stained Glass',0,8,10,20],
  cat:        ['pet','Midnight Cat',1500,0,3,5,{egg:300,every:1200,n:1}],
  toad:       ['pet','Dapper Toad',2200,0,5,6,{egg:600,every:1500,n:1}],
  owl:        ['pet','Snowy Owl',3500,0,7,8,{egg:900,every:1500,n:2}],
  unicorn:    ['pet','Unicorn',0,16,8,18,{egg:3600,every:1500,n:3}],
  dragon:     ['pet','Baby Dragon',0,20,9,22,{egg:7200,every:1200,n:3}],
  phoenix:    ['pet','Phoenix',0,28,14,30,{egg:14400,every:1200,n:4}],
};
// Trophies: one for every fifth level, up to level 100. They cannot be bought or sold.
const AWARDS = [['Bronze Flask','flask','#c98a4a'],['Silver Flask','flask','#c3ccd9'],['Golden Cup','cup','#f5b82e'],['Diamond Cup','cup','#8fe0f8'],['Ruby Star','star','#e0405a'],['Emerald Star','star','#3fb870'],['Royal Crown','crown','#f5b82e'],['Amethyst Heart','heart','#a05ae0'],['Golden Dragon Egg','egg','#f0b428'],['Rainbow Flask','flask','#ff8ad0'],
 ['Sapphire Star','star','#4a7ae8'],['Emerald Heart','heart','#3fb870'],['Jade Dragon Egg','egg','#4ab88a'],['Obsidian Cup','cup','#5a566c'],['Frost Dragon Egg','egg','#a9def5'],['Sunset Flask','flask','#ff8a4a'],['Rose Gold Cup','cup','#f0a898'],['Midnight Star','star','#5a4ab8'],['Crimson Dragon Egg','egg','#d0303f'],["Legend's Cup",'cup','#ffd84a']];
AWARDS.forEach((a,i)=>{CAT['award'+(i+1)]=['decor',a[0]+' Trophy',0,0,(i+1)*5,10+i*5,{award:1,shape:a[1],c:a[2]}];});
// Month and day each season opens and closes. Anything bought is kept for good.
const SEASONS = {winter:['Winter',[12,1],[1,15]],valentine:['Valentine\u2019s',[2,1],[2,29]],spring:['Spring',[3,15],[4,30]],summer:['Summer',[6,1],[8,31]],halloween:['Halloween',[10,1],[11,5]]};
// Plants cost coins, or gems for anyone who would rather spend those (o.g).
for (const k in ING) if (ING[k][3]) CAT['p_'+k] = ['plant', ING[k][3], ING[k][4]*150, 0, ING[k][6], 3, {g:ING[k][4], ing:k, every:ING[k][5], n:3}];
const cat = t => { const a = CAT[t]; return {t, cat:a[0], name:a[1], coins:a[2], gems:a[3], lvl:a[4], pop:a[5], o:a[6]||{}}; };

// Surfaces: id: [name, coins, level, popularity]
const WALLS = {plank:['Timber Planks',0,1,0],plaster:['Cosy Plaster',400,2,4],green:['Green Wall',600,3,6],pink:['Rose Damask',900,5,8],stone:['Castle Stone',1400,7,10],night:['Midnight Stars',2200,10,14],candy:['Candy Stripe',2600,12,15],bamboo:['Bamboo Grove',30000,38,22],gold:['Golden Damask',50000,52,28],scale:['Mermaid Scales',90000,71,36],cosmos:['Swirling Cosmos',150000,87,45]};
const FLOORS = {wood:['Worn Boards',0,1,0],check:['Checkerboard',500,3,5],cobble:['Cobblestone',700,4,6],honey:['Honey Parquet',1100,6,8],violet:['Violet Path',1800,9,12],moss:['Mossy Slabs',2000,11,13],marble:['Royal Marble',35000,41,22],ice:['Frozen Lake',65000,61,30],lava:['Cooled Lava',100000,78,38],goldf:['Golden Tiles',180000,95,50]};
const DOORS = {oak:['Oak Door',0,1,0],red:['Red Door',250,2,3],round:['Round Door',800,6,7],iron:['Dungeon Door',1200,9,9],star:['Starry Door',2000,13,13],heart:['Sweetheart Door',30000,46,20],gold:['Golden Gate',120000,82,36]};
const BACKS = {night:['Starry Night',0,1,0],dusk:['Rosy Dusk',600,4,5],forest:['Deep Forest',1200,7,8],snow:['Snowy Hills',1600,10,10],candy:['Candy Kingdom',2400,14,14],
  sunny:['Sunny Meadow',300,2,3],autumn:['Autumn Woods',900,5,7],sea:['Seaside',1400,8,9],grave:['Spooky Graveyard',1900,11,12],castle:['Fairy-Tale Castle',2800,16,16],moon:['On the Moon',60000,50,30],deep:['Bottom of the Sea',110000,70,40]};
const WEATHER = {clear:['Clear Skies',0,1,0],random:['Surprise Me',0,1,0],rain:['Gentle Rain',300,2,3],leaves:['Autumn Leaves',450,3,4],snow:['Falling Snow',600,4,5],fireflies:['Fireflies',800,5,6],petals:['Cherry Blossoms',1000,6,8],fog:['Rolling Fog',1200,8,9],storm:['Thunderstorm',1600,9,11],stars:['Shooting Stars',2000,11,13],rainbow:['Rainbow',2500,13,15],aurora:['Northern Lights',25000,35,22],bubbles:['Rising Bubbles',50000,54,28],confetti:['Endless Confetti',120000,90,40]};
const EXPAND = {8:[1500,3],9:[4000,6],10:[9000,10],11:[18000,15],12:[35000,20],13:[60000,26],14:[100000,33]};
const MAXCAUL = [1,4,8,13,18,26,34,45,60];   // levels at which another cauldron is allowed

const xpEarly = L => L <= 1 ? 0 : 2.4*(L-1)**2.15 + 4*(L-1);
const xpFor = L => Math.round(xpEarly(L) + (L > 12 ? 17.6*(L-12)**1.9 : 0));   // total XP needed to be level L
const CURVE = 2;   // saves from before the longer climb are converted, keeping level and progress

// Quests: id, title, level, story, finish text, [kind, arg, count, label], [coins, xp, gems]
const QUESTS = [
 ['q1','Addicted to Love',1,"A young lady is certain her rival has been dosing the baker's boy. She would like something stronger, please, and quickly.","The baker's boy has now proposed to four people and a loaf of rye. You may have overdone it.",['brew','love',3,'Brew Love Potion'],[100,2,1]],
 ['q2','A Place to Put Things',1,"One table does not make an emporium, dear. Potions left on the floor get stepped on, and then you have a purple cat.","Much better. Now it looks like a shop and less like a break-in.",['own','cat:table',2,'Own tables'],[80,2,1]],
 ['q3','Tidy Up',1,"Customers will drop their rubbish anywhere. Tap it before it starts to move on its own.","Spotless! Well, spot-few.",['clean','',4,'Pick up litter'],[90,2,1]],
 ['q4','The Vanishing Suitor',2,"A knight owes money to three innkeepers and a very large troll. He'd like not to be seen for a while.","He walked out without paying. At least, we think he did.",['brew','invis',2,'Brew Invisible Elixir'],[180,4,1]],
 ['q5','First Impressions',2,"Folk judge a potion shop by its curtains. Hang something cheerful on those bare walls.","Three people stopped to look, and one of them even came in.",['own','cat:wall',3,'Hang wall decorations'],[150,3,1]],
 ['q6','Late for the Ball',3,"The coachman's horses have turned back into mice. He'll have to run the whole way carrying the carriage.","He arrived two days early.",['brew','dash',3,'Brew Double Dash Drink'],[220,5,1]],
 ['q7','Something With Whiskers',3,"Every proper shop has a creature or two. They shed Enchanted Amulets, which is far nicer than fur.","It has already claimed the best chair. That's how you know it's happy.",['own','cat:pet',1,'Adopt a pet'],[300,6,2]],
 ['q8','Room to Swing a Broom',3,"I hit my elbow on the cauldron again. Knock out a wall, would you?","Lovely and airy. I've lost my glasses in it already.",['size','',8,'Expand your shop to size'],[400,6,2]],
 ['q9','The Mudlark Twins',4,"Two small boys, one large puddle, and a grandmother visiting at four o'clock.","They turned out to be girls. Nobody had been able to tell.",['brew','suds',3,'Brew Scrubbing Suds'],[320,8,1]],
 ['q10','Good Neighbors',4,"Pop round and see how the other shops are getting on. Bring a gift, it's only manners.","They said yours is the nicest shop in the lane. I may have prompted them.",['gift','',2,'Leave gifts for neighbors'],[250,6,2]],
 ['q11','Rapunzel Has Regrets',5,"She cut it all off on a whim and now the prince is stuck at the bottom of the tower.","He is up. She would now like something for a stiff neck.",['brew','tonic',3,'Brew Hair Tonic'],[420,10,1]],
 ['q12','Rabbit in a Hat',5,"The Great Fandango has retired and left his assistant without a home. The assistant is a rabbit.","He does two shows a day and won't be told otherwise.",['own','hat',1,'Own a Rabbit in a Hat'],[300,8,2]],
 ['q13','Full Moon Discount',6,"The local pack meets on Tuesdays, and someone's cousin has yet to be bitten. He feels left out.","He's been elected treasurer.",['brew','wolfy',3,'Brew Essence of Werewolf'],[600,14,2]],
 ['q14','A Wolf at the Door',7,"There's a wolf outside who wants to be a man. He has his own hat. Be polite.","He's taken a job at the bank. No one has noticed.",['brew','wereman',3,'Brew Ointment of Wereman'],[640,14,2]],
 ['q15','Lunch Rush',7,"Word is getting around! Keep those tables full.","I've not seen a queue like it since the cursed doughnuts.",['serve','',80,'Serve customers'],[700,16,2]],
 ['q16','Clearing the Tavern',8,"The innkeeper cannot get the last guests to go home. He has tried hints.","The tavern is empty, and so is the rest of the street.",['brew','stink',3,'Brew Stink Bomb'],[700,16,2]],
 ['q17','Cat up a Tree',9,"The fire brigade's ladder is on loan to Rapunzel. We'll need another way up.","The cat came down on its own. The brigade have not.",['brew','aerial',2,'Brew Aerial Elixir'],[1200,26,3]],
 ['q18','The Tunnel Problem',10,"The dwarves have hit a stubborn bit of mountain and lost patience with pickaxes.","There's no longer a mountain. They've sent a fruit basket.",['brew','blast',4,'Brew Blasting Brew'],[1200,26,2]],
 ['q19','Green Fingers',10,"Nothing beats growing your own. Keep those pots busy.","Your thumbs have gone quite green. That may be the nettles.",['harvest','',60,'Harvest ingredients'],[1000,24,3]],
 ['q20','Dry Spell',11,"The farmers have tried a rain dance. Now they've got sore feet and dust.","Excellent rain. They've ordered an umbrella each.",['brew','rain',3,'Brew Rain Remedy'],[1500,30,2]],
 ['q21','The Snow Queen Moves In',12,"She finds our summers unbearable and has asked for a little something for the bedroom.","Her neighbors are now skiing.",['brew','bliz',3,'Brew Blizzard in a Bottle'],[1800,36,3]],
 ['q22','Happily Ever After-Party',13,"Six weddings in one Saturday, all of them royal. Somebody has to bring the fun.","The king was seen doing the worm. It was an actual worm. Long story.",['brew','party',3,'Brew Party Potion'],[2600,50,4]],
 ['q23','Beginner\u2019s Luck',14,"A leprechaun has mislaid his pot of gold. He'd rather not say how.","He found it. It had been behind the sofa, with the rainbow.",['brew','fizzy',4,'Brew Fizzy Fortuna'],[2200,44,3]],
 ['q24','Collector of Curiosities',15,"I'd love to see you master a good handful of recipes. A mastered potion pays half as much again.","I taught you everything I know. You then read the instructions, which I never did.",['master','',6,'Master recipes'],[4000,60,6]],
 ['q25','The Frog Chorus',19,"Fourteen princesses are waiting at the pond, and there's only one frog.","That's supply sorted. Now they'd like them a bit taller.",['brew','prince',3,'Brew Prince Potion'],[4000,80,5]],
 ['q26','Grand Emporium',20,"You had a leaky roof and one cauldron when you started. Look at this place now.","The keys are yours for good, dear. I'm off to the seaside.",['serve','',1500,'Serve customers in all'],[10000,150,20]],
 ['q27','A Change of Air',15,"I put my toe in the sea last week and it was delightful. Have you ever thought about a second shop?","Sand in the till already. That's how you know it's going well.",['shops','',2,'Run shops'],[6000,60,8]],
 ['q28','Things That Go Bump',24,"The manor's ghost has quit over pay. They need someone to rattle the chains by Friday.","The new ghost is very keen. Perhaps too keen.",['brew','ghost',4,'Brew Ghostly Gulp'],[9000,190,6]],
 ['q29','Up the Beanstalk',30,"Jack has sold another cow. We'd best send somebody of the right height to talk to the giant.","They've started a basketball team.",['brew','beanst',4,'Brew Beanstalk Broth'],[15000,320,7]],
 ['q30','A Royal Address',31,"The castle has a corner going spare, and the Queen is sick of fetching her own potions.","She's asked for a loyalty card.",['shops','',3,'Run shops'],[25000,350,12]],
 ['q31','Reach for the Stars',40,"The stargazers have found a gap in the sky and would like someone to fill in.","Nobody can tell. One of them winks, but so did the last one.",['brew','starry',4,'Brew Starlight Supreme'],[40000,600,10]],
 ['q32','One Giant Leap',51,"They tell me there's no shop on the moon. None at all. I couldn't sleep.","Very quiet up here, isn't it? The rent is nothing.",['shops','',4,'Run shops'],[90000,900,20]],
 ['q33','Here Be Dragons',64,"The dragon has gone on holiday and the princess has nobody to be rescued from.","She has rescued the knight. They're all having tea.",['brew','dragon',5,'Brew Dragon Draught'],[120000,1300,15]],
 ['q34','Twenty Thousand Tables',71,"The octopus down there could carry eight trays at once. Only think of it.","He's employee of the month. He's asked for eight badges.",['shops','',5,'Run shops'],[200000,1600,25]],
 ['q35','Master of the Craft',85,"I kept a list of everyone who ever learned twenty-five recipes by heart. It was a very short list.","I've added your name, in the good ink.",['master','',25,'Master recipes'],[300000,2400,30]],
 ['q36','The Last Page',100,"There is one recipe at the very back of the book. I never managed it myself, dear.","Oh, look at that. I always knew it would be you.",['brew','phil',5,"Brew Philosopher's Punch"],[1000000,5000,100]],
];

// Customer looks for the figure renderer in art.js
const LOOKS = [
 {n:'Wizard',skin:'#f3c9a5',hair:'#e8e8ee',top:'#3f56b0',bot:'#2c3c80',robe:1,hat:'wizard',hc:'#3f56b0',beard:'#e8e8ee'},
 {n:'Witch',skin:'#b9d48a',hair:'#3a2a4a',top:'#5b3a7a',bot:'#3a2450',robe:1,hat:'witch',hc:'#3a2a4a',style:'long',nose:1.5},
 {n:'Princess',skin:'#ffd9bd',hair:'#f6c945',top:'#f28ab2',bot:'#e06a9a',robe:1,hat:'crown',style:'long',lash:1},
 {n:'Knight',skin:'#e0a77c',hair:'#6b3d1e',top:'#9aa6b8',bot:'#66728a',hat:'helm'},
 {n:'Red Riding Hood',skin:'#ffdcc2',hair:'#7a4526',top:'#c92f3a',bot:'#a01f2c',robe:1,hat:'hood',hc:'#c92f3a',lash:1,s:.86},
 {n:'Woodcutter',skin:'#d99a6c',hair:'#8c3f1a',top:'#b5402f',bot:'#4a5a7a',beard:'#8c3f1a'},
 {n:'Elf',skin:'#ffdcb8',hair:'#d9e07a',top:'#4e9a4a',bot:'#7a5a34',hat:'elf',hc:'#3c7c3a',ears:1,s:.85},
 {n:'Dwarf',skin:'#eab48c',hair:'#c9682a',top:'#8a5a2a',bot:'#4a3a2a',hat:'elf',hc:'#c0392b',beard:'#c9682a',s:.72,nose:1.4},
 {n:'Vampire',skin:'#e6e2f0',hair:'#221c2e',top:'#2c2438',bot:'#1c1626',hat:'',cape:'#a01f2c',fangs:1},
 {n:'King',skin:'#c98a5c',hair:'#4a2f1c',top:'#7a2f8c',bot:'#53206a',robe:1,hat:'crown',beard:'#4a2f1c'},
 {n:'Milkmaid',skin:'#8a5636',hair:'#2a1a14',top:'#5fa8c9',bot:'#f2ead8',robe:1,hat:'bonnet',style:'long',lash:1},
 {n:'Adventurer',skin:'#a86c42',hair:'#1f1712',top:'#7c9a3c',bot:'#6a4a2a',hat:'feather',hc:'#7a4a22'},
 {n:'Goldilocks',skin:'#ffe0c8',hair:'#ffd23f',top:'#7ab6e8',bot:'#5a94cc',robe:1,style:'curls',lash:1,s:.86},
 {n:'Troll',skin:'#8fb3a8',hair:'#3f5a54',top:'#8a6a44',bot:'#5a4228',nose:1.8,s:1.12,ears:1},
];
const KEEPERS = [
 {n:'Poppy',skin:'#ffd9bd',hair:'#7a4526',top:'#4a78c4',bot:'#3c62a4',robe:1,apron:1,style:'long',hat:'kerchief',hc:'#f6f2e6',lash:1},
 {n:'Basil',skin:'#ffd3ae',hair:'#d9662a',top:'#3f8a5a',bot:'#5a4228',apron:1},
 {n:'Juniper',skin:'#8a5636',hair:'#241612',top:'#b0408a',bot:'#8c2f6c',robe:1,apron:1,style:'curls',lash:1},
 {n:'Sage',skin:'#c98a5c',hair:'#2a1a14',top:'#d08a2a',bot:'#4a4a6a',apron:1,beard:'#2a1a14'},
 {n:'Pip',skin:'#a9cf6a',hair:'#4a6a2a',top:'#8a5ab0',bot:'#5a4228',apron:1,ears:1,nose:1.9,s:.86},
 {n:'Hazel',skin:'#f0c8a0',hair:'#d8d8e0',top:'#5a5ab0',bot:'#45459a',robe:1,apron:1,hat:'witch',hc:'#45459a',glasses:1,lash:1},
];
const GODMOTHER = {skin:'#ffdcc2',hair:'#eceaf2',top:'#8fb4e8',bot:'#7aa0d8',robe:1,style:'bun',glasses:1,lash:1};
const NEIGHBORS = [
 {id:'n1',name:'The Bubbling Newt',look:1,lvl:9,seed:11,N:8,wall:'green',floor:'cobble',back:'forest',door:'round',sky:'fireflies'},
 {id:'n2',name:"Goldie's Porridge & Potions",look:12,lvl:12,seed:23,N:9,wall:'pink',floor:'honey',back:'sunny',door:'red',sky:'petals'},
 {id:'n3',name:'Count Corkula',look:8,lvl:17,seed:37,N:10,wall:'night',floor:'violet',back:'grave',door:'star',sky:'storm'},
 {id:'n4',name:'Frost & Sons',look:0,lvl:14,seed:58,N:9,wall:'stone',floor:'check',back:'snow',door:'iron',sky:'snow'},
 {id:'n5',name:'The Gingerbread Still',look:2,lvl:21,seed:71,N:10,wall:'candy',floor:'moss',back:'candy',door:'round',sky:'rainbow'},
];

/* ---------- things that never run out ---------- */
// Mastery ranks: name, brews needed, coin multiplier, gems on reaching it, medal colour
const RANKS = [['Bronze',10,1.5,2,'#c98a4a'],['Silver',30,1.75,4,'#c3ccd9'],['Gold',75,2,8,'#f5b82e'],['Diamond',150,2.5,15,'#8fe0f8']];
const REOPEN = 22;   // level needed for a grand reopening
const WHO = ['a nervous giant','the baker','three mice in a trench coat','a retired pirate','the mayor','a very small king','my cousin Mildred','the night watchman','a lost prince','the lighthouse keeper','a traveling circus','the village choir','a troll with good manners','the tooth fairy','a talking goose','the royal tailor'];
// Endless requests. {w} is who is asking, {p} the potion. [title, story, thanks]
const ASKS = {
 brew:[['A Quiet Word',"There's a request from {w} for {p}. No reason was given, and I thought it best not to ask.","It went to {w}, who left by the window."],
  ['Repeat Business',"Good news, dear. You have a new regular: {w}. The order is {p}, same as last time, only more.","You've been recommended to the whole family. I'm sorry."],
  ['For a Friend',"This one's from {w}, who wants {p} for a friend. It is always for a friend.","The friend is delighted. The friend was wearing a false mustache."],
  ['The Big Day',"There's a wedding on Saturday, and {w} is in charge of the drinks. They've settled on {p}.","A lovely service, by all accounts. The cake got up and left."],
  ['Doctor\u2019s Orders',"The doctor has run out of ideas and prescribed {p}. The patient is {w}.","Full recovery! The doctor is taking the credit."],
  ['A Bet Is a Bet',"I'm told {w} lost at cards and now has to drink {p} in the town square.","There was applause. They're playing again on Thursday."],
  ['Lost in the Post',"The last batch never arrived. Would you make {w} some more {p}?","It arrived! So did the first batch. It's a lively house now."],
  ['Shelf Life',"We're running low on {p}, and {w} has started looking at me in a meaningful way.","Shelves full, and nobody is staring at me any more."]],
 serve:[['Doors Open',"There's a queue halfway to the bridge. See if you can get through it before supper.","Not one of them asked for a refund. That's a record."],
  ['Market Day',"The whole valley is in town today, and I may have put up a sign.","I've taken the sign down. My feet hurt just watching you."],
  ['Word of Mouth',"The gossip says you're the best in the kingdom. I should know, I started it.","It's officially true now. Well done."]],
 earn:[['The Roof Again',"That drip is back, and the roofer only takes coins. Put a little by, would you?","Fixed! The drip has moved in next door."],
  ['A Rainy Day',"I like to see a full till. It helps me sleep.","I slept like a log. A rich one."],
  ['Tax Season',"The Sheriff is due, and he does love counting.","He counted twice and went away happy."]],
 harvest:[['Bare Cupboards',"I looked in the pantry and it echoed. Pick us a few things.","That's better. I can't shut the door."],
  ['Pruning Season',"Those plants are getting ideas. Keep them busy.","They look much calmer now. One of them waved."]],
 clean:[['Company\u2019s Coming',"My sister is visiting, and she runs a finger along things. Have a tidy.","She couldn't find a speck. She was furious."],
  ['Mind the Floor',"I just stepped on something that apologized.","Spotless. I can see my slippers in it."]],
 vip:[['Fussy Customers',"Some folk know exactly what they want. Look for the red mark above their heads, and give it to them.","They tipped! I've framed it."],
  ['The Critics',"There are food critics about. They'll ask for something particular.","Five cauldrons out of five, they said."]],
 gift:[['Something for Next Door',"It's been a while since we popped round to the neighbors. Take a little something.","They sent back a pie. I've had the pie."]],
};

/* Extra shops. id: [name, price, level, coin multiplier, XP multiplier, brewing time multiplier, blurb, starting look] */
const SHOPS = {
 home:['Village Shop',0,1,1,1,1,'Where it all began',{}],
 sea:['Seaside Stall',15000,15,1.25,1,1,'Holiday crowds pay 25% more coins',{wall:'plaster',floor:'wood',door:'red',back:'sea',sky:'clear'}],
 castle:['Castle Corner',60000,30,1,1.25,1,'Royal guests bring 25% more XP',{wall:'stone',floor:'check',door:'iron',back:'castle',sky:'clear'}],
 moon:['Moon Parlor',200000,50,1,1,.75,'Low gravity: potions brew 25% faster',{wall:'night',floor:'cobble',door:'star',back:'moon',sky:'stars'}],
 deep:['Sunken Shop',500000,70,1.5,1.25,1,'Sunken treasure: 50% more coins and 25% more XP',{wall:'green',floor:'moss',door:'round',back:'deep',sky:'bubbles'}],
};
