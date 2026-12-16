# Matriz de los cinco oficios · CAZ, MIN, AGR, GAS y HER

Versión del 15 de diciembre de 2026. Minecraft 1.21.1, NeoForge 21.1.268, KubeJS 2101.7.2. Generada desde `dev/src/25_catalogo_oficios.js` y cotejada por programa con el documento v0.4: 80 nombres, premios y bonos coinciden. Todos los objetos, criaturas y bloques de las listas existen en los archivos de los mods instalados, y cada objeto fabricable tiene una receta que registra autor.

**Estado.** Los 80 están programados. Ninguno está bloqueado. «Simulado» significa probado en Node con eventos imitados y cargado en Rhino 2101.2.8; su acción falta ensayarla a mano (L24 de la [lista de chequeos](F5_Chequeos_P00-P06.md)). «Local» significa contado en el juego con hechos reales provocados por el verificador, el 16 de diciembre de 2026; en las cantidades grandes de Minería y Agricultura, diez hechos reales y el resto simulado.

## Cazador de Bestias · CAZ

Capítulo de FTB Quests: `caza.snbt`. Número de libro en los ID: 12.

| Código | Detector | Criterio | Estado |
| --- | --- | --- | --- |
| CAZ-I-01 | Muerte con golpe final propio | 15 de `minecraft:cow`; sin dueño | Local |
| CAZ-I-02 | Muerte con golpe final propio | 15 de `minecraft:pig`; sin dueño | Local |
| CAZ-I-03 | Muerte con golpe final propio | 20 de `minecraft:chicken`; sin dueño | Local |
| CAZ-I-04 | Muerte con golpe final propio | 15 de `minecraft:sheep`; sin dueño | Local |
| CAZ-II-01 | Muerte con golpe final propio | 10 de `minecraft:rabbit`; sin dueño | Local |
| CAZ-II-02 | Muerte con golpe final propio | 10 en total, entre 2 especies; sin dueño | Local |
| CAZ-II-03 | Muerte con golpe final propio | 10 en total, entre 14 especies; sin dueño | Local |
| CAZ-II-04 | Muerte con golpe final propio | 5 en total, entre 20 especies; sin dueño | Local |
| CAZ-III-01 | Muerte con golpe final propio | 5 en total, entre 10 especies; sin dueño | Local |
| CAZ-III-02 | Muerte con golpe final propio | 5 en total, entre 4 especies; sin dueño | Local |
| CAZ-III-03 | Muerte con golpe final propio | 5 en total, entre 3 especies; sin dueño | Local |
| CAZ-III-04 | Muerte con golpe final propio | 12 especies de 66; sin dueño | Local |
| CAZ-IV-01 | Muerte con golpe final propio | 5 en total, entre 10 especies; sin dueño | Local |
| CAZ-IV-02 | Muerte con golpe final propio | 3 en total, entre 9 especies; sin dueño | Local |
| CAZ-IV-03 | Muerte con golpe final propio y arma del proyectil | 20 en total, entre 66 especies; sin dueño | Local |
| CAZ-IV-04 | Muerte con golpe final propio | 20 especies de 66; sin dueño | Local |

## Maestro Minero · MIN

Capítulo de FTB Quests: `mineria.snbt`. Número de libro en los ID: 13.

| Código | Detector | Criterio | Estado |
| --- | --- | --- | --- |
| MIN-I-01 | `BlockEvents.broken` + procedencia | 64 en total, entre 8 bloques | Local |
| MIN-I-02 | `BlockEvents.broken` + procedencia | 32 en total, entre 10 bloques | Local |
| MIN-I-03 | `BlockEvents.broken` + procedencia | 32 en total, entre 5 bloques | Local |
| MIN-I-04 | `BlockEvents.broken` + procedencia | 256 de `minecraft:stone` | Local |
| MIN-II-01 | `BlockEvents.broken` + procedencia | 32 en total, entre 7 bloques | Local |
| MIN-II-02 | `BlockEvents.broken` + procedencia | 64 en total, entre 4 bloques | Local |
| MIN-II-03 | `BlockEvents.broken` + procedencia | 16 en total, entre 5 bloques | Local |
| MIN-II-04 | `BlockEvents.broken` + procedencia | 8 en total, entre 8 bloques | Local |
| MIN-III-01 | `BlockEvents.broken` + procedencia | 32 en total, entre 8 bloques | Local |
| MIN-III-02 | `BlockEvents.broken` + procedencia | 8 en total, entre 4 bloques | Local |
| MIN-III-03 | `BlockEvents.broken` + procedencia | 512 de `minecraft:deepslate` | Local |
| MIN-III-04 | `BlockEvents.broken` + procedencia | 4 minerales de 18 | Local |
| MIN-IV-01 | `BlockEvents.broken` + procedencia | 16 de `minecraft:ancient_debris` | Local |
| MIN-IV-02 | `BlockEvents.broken` + procedencia | 64 en total, entre 8 bloques | Local |
| MIN-IV-03 | `BlockEvents.broken` + procedencia | 128 de `minecraft:nether_quartz_ore` | Local |
| MIN-IV-04 | `BlockEvents.broken` + procedencia | 2000 en total, entre 83 bloques | Local |

## Agricultura y Ganadería · AGR

Capítulo de FTB Quests: `agricultura.snbt`. Número de libro en los ID: 14.

| Código | Detector | Criterio | Estado |
| --- | --- | --- | --- |
| AGR-I-01 | Rotura o clic + edad o tallo | 64 de `minecraft:wheat` | Local |
| AGR-I-02 | Rotura o clic + edad o tallo | 64 de `minecraft:carrots` | Local |
| AGR-I-03 | Rotura o clic + edad o tallo | 64 de `minecraft:potatoes` | Local |
| AGR-I-04 | `BabyEntitySpawnEvent` | 10 en total | Local |
| AGR-II-01 | Rotura o clic + edad o tallo | 128 de `minecraft:beetroots` | Local |
| AGR-II-02 | Rotura o clic + edad o tallo | 64 de `minecraft:pumpkin` | Local |
| AGR-II-03 | Rotura o clic + edad o tallo | 4 especies de 33 | Local |
| AGR-II-04 | `BabyEntitySpawnEvent` | 25 en total | Local |
| AGR-III-01 | Rotura o clic + edad o tallo | 512 en total, entre 44 bloques | Local |
| AGR-III-02 | `BabyEntitySpawnEvent` | 5 especies | Local |
| AGR-III-03 | Rotura o clic + edad o tallo | 10 especies de 43 | Local |
| AGR-III-04 | Rotura o clic + edad o tallo | 128 en total, entre 34 bloques | Local |
| AGR-IV-01 | Rotura o clic + edad o tallo | 2000 en total, entre 44 bloques | Local |
| AGR-IV-02 | `BabyEntitySpawnEvent` | 100 en total | Local |
| AGR-IV-03 | Rotura o clic + edad o tallo | 20 especies de 43 | Local |
| AGR-IV-04 | Rotura o clic + edad o tallo | 512 en total, entre 34 bloques | Local |

## Maestro de la Gastronomía · GAS

Capítulo de FTB Quests: `gastronomia.snbt`. Número de libro en los ID: 15.

| Código | Detector | Criterio | Estado |
| --- | --- | --- | --- |
| GAS-I-01 | Fabricación personal (`ITEM_CRAFTED`) | 64 de `minecraft:bread` | Simulado |
| GAS-I-02 | Fabricación personal (`ITEM_CRAFTED`) | 16 de `minecraft:cookie` | Simulado |
| GAS-I-03 | Fabricación personal (`ITEM_CRAFTED`) | 1 en total, entre 5 objetos; 1 de `farmersdelight:cooking_pot` | Simulado |
| GAS-I-04 | Fabricación personal (`ITEM_CRAFTED`) | 4 distintos de 82 | Simulado |
| GAS-II-01 | Fabricación personal (`ITEM_CRAFTED`) | 8 distintos de 52 | Simulado |
| GAS-II-02 | Fabricación personal (`ITEM_CRAFTED`) | 16 en total, entre 5 objetos | Simulado |
| GAS-II-03 | Fabricación personal (`ITEM_CRAFTED`) | 16 en total, entre 4 objetos | Simulado |
| GAS-II-04 | Fabricación personal (`ITEM_CRAFTED`) | 8 en total, entre 9 objetos | Simulado |
| GAS-III-01 | Fabricación personal (`ITEM_CRAFTED`) | 15 distintos de 52 | Simulado |
| GAS-III-02 | Fabricación personal (`ITEM_CRAFTED`) | 64 en total, entre 27 objetos | Simulado |
| GAS-III-03 | `LivingEntityUseItemEvent.Finish` | 20 distintos | Simulado |
| GAS-III-04 | Fabricación personal (`ITEM_CRAFTED`) | 8 en total, entre 6 objetos | Simulado |
| GAS-IV-01 | Fabricación personal (`ITEM_CRAFTED`) | 25 distintos de 52 | Simulado |
| GAS-IV-02 | Fabricación personal (`ITEM_CRAFTED`) | 256 en total, entre 27 objetos | Simulado |
| GAS-IV-03 | `LivingEntityUseItemEvent.Finish` | 40 distintos | Simulado |
| GAS-IV-04 | Fabricación personal (`ITEM_CRAFTED`) | 4 de `farmersdelight:squid_ink_pasta`; 4 de `farmersdelight:ratatouille`; 4 de `farmersdelight:baked_cod_stew`; 4 de `farmersdelight:pasta_with_meatballs`; 4 de `farmersdelight:grilled_salmon` | Simulado |

## Maestro Herrero · HER

Capítulo de FTB Quests: `herreria.snbt`. Número de libro en los ID: 16.

| Código | Detector | Criterio | Estado |
| --- | --- | --- | --- |
| HER-I-01 | Fabricación personal (`ITEM_CRAFTED`) | 1 de `minecraft:iron_pickaxe`; 1 de `minecraft:iron_axe`; 1 de `minecraft:iron_shovel`; 1 de `minecraft:iron_hoe` | Simulado |
| HER-I-02 | Fabricación personal (`ITEM_CRAFTED`) | 1 de `minecraft:iron_helmet`; 1 de `minecraft:iron_chestplate`; 1 de `minecraft:iron_leggings`; 1 de `minecraft:iron_boots` | Simulado |
| HER-I-03 | Fabricación personal (`ITEM_CRAFTED`) | 1 de `minecraft:anvil` | Simulado |
| HER-I-04 | Fabricación personal (`ITEM_CRAFTED`) | 1 de `minecraft:blast_furnace` | Simulado |
| HER-II-01 | Fabricación personal (`ITEM_CRAFTED`) | 1 de `minecraft:diamond_pickaxe`; 1 de `minecraft:diamond_axe`; 1 de `minecraft:diamond_shovel`; 1 de `minecraft:diamond_hoe` | Simulado |
| HER-II-02 | Fabricación personal (`ITEM_CRAFTED`) | 1 de `minecraft:diamond_helmet`; 1 de `minecraft:diamond_chestplate`; 1 de `minecraft:diamond_leggings`; 1 de `minecraft:diamond_boots` | Simulado |
| HER-II-03 | `PlayerEnchantItemEvent` | 5 en total | Simulado |
| HER-II-04 | Fabricación personal (`ITEM_CRAFTED`) | 5 de `minecraft:shield` | Simulado |
| HER-III-01 | Lectura de la mesa de herrería | 4 distintos | Simulado |
| HER-III-02 | Fabricación personal (`ITEM_CRAFTED`) | 5 distintos de 35 | Simulado |
| HER-III-03 | `AnvilRepairEvent` | 10 en total | Simulado |
| HER-III-04 | `PlayerEnchantItemEvent` | 15 en total | Simulado |
| HER-IV-01 | Fabricación personal (`ITEM_CRAFTED`) | 1 de `minecraft:netherite_helmet`; 1 de `minecraft:netherite_chestplate`; 1 de `minecraft:netherite_leggings`; 1 de `minecraft:netherite_boots` | Simulado |
| HER-IV-02 | Fabricación personal (`ITEM_CRAFTED`) | 1 de `minecraft:netherite_pickaxe`; 1 de `minecraft:netherite_axe`; 1 de `minecraft:netherite_shovel`; 1 de `minecraft:netherite_hoe` | Simulado |
| HER-IV-03 | Lectura de la mesa de herrería | 8 distintos | Simulado |
| HER-IV-04 | Fabricación personal (`ITEM_CRAFTED`) | 10 distintos de 23 | Simulado |

## Listas cerradas

### Fauna

**Fauna válida (66).** `minecraft:cow`, `minecraft:pig`, `minecraft:chicken`, `minecraft:sheep`, `minecraft:rabbit`, `minecraft:goat`, `minecraft:fox`, `minecraft:wolf`, `minecraft:polar_bear`, `minecraft:frog`, `minecraft:bee`, `minecraft:bat`, `minecraft:horse`, `minecraft:donkey`, `minecraft:llama`, `minecraft:camel`, `minecraft:armadillo`, `minecraft:strider`, `undergarden:brute`, `minecraft:hoglin`, `minecraft:cod`, `minecraft:salmon`, `minecraft:tropical_fish`, `minecraft:pufferfish`, `minecraft:squid`, `minecraft:glow_squid`, `minecraft:dolphin`, `minecraft:turtle`, `minecraft:axolotl`, `undergarden:gwibling`, `undergarden:gwib`, `deeperdarker:angler_fish`, `biomeswevegone:man_o_war`, `cataclysm:lionfish`, `hexerei:crow`, `hexerei:owl`, `biomeswevegone:oddion`, `aether:aerbunny`, `aether:flying_cow`, `aether:phyg`, `aether:sheepuff`, `aether:moa`, `aether:aerwhale`, `undergarden:mog`, `undergarden:smog_mog`, `undergarden:scintling`, `undergarden:gloomper`, `undergarden:dweller`, `undergarden:greater_dweller`, `ad_astra:glacian_ram`, `deeperdarker:sculk_snapper`, `ars_nouveau:wilden_hunter`, `ars_nouveau:wilden_stalker`, `ars_nouveau:wilden_guardian`, `irons_spellbooks:ice_spider`, `aether:cockatrice`, `ad_astra:martian_raptor`, `deeperdarker:sculk_centipede`, `minecraft:parrot`, `minecraft:ocelot`, `minecraft:panda`, `ars_nouveau:wilden_boss`, `ad_astra:mogler`, `cataclysm:amethyst_crab`, `minecraft:mooshroom`, `minecraft:sniffer`.

**Jabalíes (2).** `undergarden:brute`, `minecraft:hoglin`.

**Acuáticos (14).** `minecraft:cod`, `minecraft:salmon`, `minecraft:tropical_fish`, `minecraft:pufferfish`, `minecraft:squid`, `minecraft:glow_squid`, `minecraft:dolphin`, `minecraft:turtle`, `minecraft:axolotl`, `undergarden:gwibling`, `undergarden:gwib`, `deeperdarker:angler_fish`, `biomeswevegone:man_o_war`, `cataclysm:lionfish`.

**Salvajes de mods (20).** `hexerei:crow`, `hexerei:owl`, `biomeswevegone:man_o_war`, `biomeswevegone:oddion`, `aether:aerbunny`, `aether:flying_cow`, `aether:phyg`, `aether:sheepuff`, `aether:moa`, `aether:aerwhale`, `undergarden:mog`, `undergarden:smog_mog`, `undergarden:scintling`, `undergarden:gloomper`, `undergarden:dweller`, `undergarden:greater_dweller`, `undergarden:gwibling`, `ad_astra:glacian_ram`, `deeperdarker:angler_fish`, `deeperdarker:sculk_snapper`.

**Depredadores de mods (10).** `ars_nouveau:wilden_hunter`, `ars_nouveau:wilden_stalker`, `ars_nouveau:wilden_guardian`, `irons_spellbooks:ice_spider`, `undergarden:brute`, `undergarden:gwib`, `aether:cockatrice`, `ad_astra:martian_raptor`, `deeperdarker:sculk_centipede`, `deeperdarker:sculk_snapper`.

**Climas fríos (4).** `minecraft:polar_bear`, `minecraft:goat`, `irons_spellbooks:ice_spider`, `ad_astra:glacian_ram`.

**Jungla (3).** `minecraft:parrot`, `minecraft:ocelot`, `minecraft:panda`.

**Peligrosas (10).** `minecraft:hoglin`, `undergarden:brute`, `undergarden:greater_dweller`, `ars_nouveau:wilden_guardian`, `ars_nouveau:wilden_boss`, `irons_spellbooks:ice_spider`, `ad_astra:mogler`, `aether:cockatrice`, `deeperdarker:sculk_centipede`, `cataclysm:amethyst_crab`.

**Raras (9).** `minecraft:mooshroom`, `minecraft:panda`, `minecraft:sniffer`, `biomeswevegone:man_o_war`, `aether:aerwhale`, `undergarden:smog_mog`, `ad_astra:glacian_ram`, `ars_nouveau:wilden_boss`, `cataclysm:amethyst_crab`.

### Minerales

**De Minecraft, con sus variantes (10).** carbón: `minecraft:coal_ore`, `minecraft:deepslate_coal_ore`, `deeperdarker:gloomslate_coal_ore`, `deeperdarker:sculk_stone_coal_ore`, `undergarden:depthrock_coal_ore`, `undergarden:shiverstone_coal_ore`, `ad_astra:venus_coal_ore`, `ad_astra:glacio_coal_ore`. hierro: `minecraft:iron_ore`, `minecraft:deepslate_iron_ore`, `deeperdarker:gloomslate_iron_ore`, `deeperdarker:sculk_stone_iron_ore`, `undergarden:depthrock_iron_ore`, `undergarden:shiverstone_iron_ore`, `ad_astra:moon_iron_ore`, `ad_astra:mars_iron_ore`, `ad_astra:mercury_iron_ore`, `ad_astra:glacio_iron_ore`. cobre: `minecraft:copper_ore`, `minecraft:deepslate_copper_ore`, `deeperdarker:gloomslate_copper_ore`, `deeperdarker:sculk_stone_copper_ore`, `ad_astra:glacio_copper_ore`. oro: `minecraft:gold_ore`, `minecraft:deepslate_gold_ore`, `minecraft:nether_gold_ore`, `deeperdarker:gloomslate_gold_ore`, `deeperdarker:sculk_stone_gold_ore`, `undergarden:depthrock_gold_ore`, `ad_astra:venus_gold_ore`. redstone: `minecraft:redstone_ore`, `minecraft:deepslate_redstone_ore`, `deeperdarker:gloomslate_redstone_ore`, `deeperdarker:sculk_stone_redstone_ore`. lapislázuli: `minecraft:lapis_ore`, `minecraft:deepslate_lapis_ore`, `deeperdarker:gloomslate_lapis_ore`, `deeperdarker:sculk_stone_lapis_ore`, `ad_astra:glacio_lapis_ore`. diamante: `minecraft:diamond_ore`, `minecraft:deepslate_diamond_ore`, `deeperdarker:gloomslate_diamond_ore`, `deeperdarker:sculk_stone_diamond_ore`, `undergarden:depthrock_diamond_ore`, `undergarden:shiverstone_diamond_ore`, `ad_astra:mars_diamond_ore`, `ad_astra:venus_diamond_ore`. esmeralda: `minecraft:emerald_ore`, `minecraft:deepslate_emerald_ore`, `deeperdarker:gloomslate_emerald_ore`, `deeperdarker:sculk_stone_emerald_ore`. cuarzo: `minecraft:nether_quartz_ore`. escombros ancestrales: `minecraft:ancient_debris`.

**De mods (18).** zinc: `create:zinc_ore`, `create:deepslate_zinc_ore`. plata: `occultism:silver_ore`, `occultism:silver_ore_deepslate`. mitril: `irons_spellbooks:mithril_ore`, `irons_spellbooks:deepslate_mithril_ore`. torio: `create_new_age:thorium_ore`. magnetita: `create_new_age:magnetite_block`. tungsteno: `createmetallurgy:wolframite_ore`. iesnio: `occultism:iesnium_ore`, `occultism:iesnium_ore_natural`. desh: `ad_astra:moon_desh_ore`, `ad_astra:deepslate_desh_ore`. ostrum: `ad_astra:mars_ostrum_ore`, `ad_astra:deepslate_ostrum_ore`. calorita: `ad_astra:venus_calorite_ore`, `ad_astra:deepslate_calorite_ore`. cloggrum: `undergarden:depthrock_cloggrum_ore`, `undergarden:shiverstone_cloggrum_ore`. froststeel: `undergarden:shiverstone_froststeel_ore`. utherium: `undergarden:depthrock_utherium_ore`, `undergarden:shiverstone_utherium_ore`, `undergarden:tremblecrust_utherium_ore`, `undergarden:dreadrock_utherium_ore`. regalium: `undergarden:depthrock_regalium_ore`, `undergarden:shiverstone_regalium_ore`. rogdorium: `undergarden:dreadrock_rogdorium_ore`. zanita: `aether:zanite_ore`. gravitita: `aether:gravitite_ore`. ambrosium: `aether:ambrosium_ore`.

### Cultivos

**De Minecraft (10).** trigo: `minecraft:wheat`. zanahoria: `minecraft:carrots`. papa: `minecraft:potatoes`. remolacha: `minecraft:beetroots`. verruga del Nether: `minecraft:nether_wart`. cacao: `minecraft:cocoa`. bayas dulces: `minecraft:sweet_berry_bush`. planta odre: `minecraft:pitcher_crop`. calabaza: `minecraft:pumpkin`. melón: `minecraft:melon`.

**De mods (33).** repollo: `farmersdelight:cabbages`. cebolla: `farmersdelight:onions`. arroz: `farmersdelight:rice_panicles`. tomate: `farmersdelight:tomatoes`, `farmersdelight:tomatoes_on_rope`. ajo: `vampirism:garlic`. datura: `occultism:datura`. magebloom: `ars_nouveau:magebloom_crop`. sourceberry: `ars_nouveau:sourceberry_bush`. mendosteen: `ars_nouveau:mendosteen_pod`. bombegranate: `ars_nouveau:bombegranate_pod`. frostaya: `ars_nouveau:frostaya_pod`. bastion: `ars_nouveau:bastion_pod`. belladona: `hexerei:belladonna_plant`. mandrágora: `hexerei:mandrake_plant`. artemisa: `hexerei:mugwort_bush`. acedera: `hexerei:yellow_dock_bush`. salvia: `hexerei:sage_crop`. oddion: `biomeswevegone:oddion_crop`. arándano: `biomeswevegone:blueberry_bush`. calabaza pálida: `biomeswevegone:pale_pumpkin`. manzana: `biomeswevegone:apple_fruit`. baobab: `biomeswevegone:baobab_fruit`. manzana verde: `biomeswevegone:green_apple_fruit`. fruta de alma: `biomeswevegone:soul_fruit`. yuca: `biomeswevegone:yucca_fruit`. blisterberry: `undergarden:blisterberry_bush`. underbean: `undergarden:underbean_bush`. gloomgourd: `undergarden:gloomgourd`. coca: `addictives:coca_crop`. amapola: `addictives:poppy_crop`. tabaco: `addictives:tobacco_crop`. cáñamo: `addictives:weed_crop`. hongos: `addictives:shroom_colony`.

### Comida

**Platos (52).** `farmersdelight:baked_cod_stew`, `farmersdelight:beef_stew`, `farmersdelight:cabbage_rolls`, `farmersdelight:chicken_soup`, `farmersdelight:dumplings`, `farmersdelight:fish_stew`, `farmersdelight:fried_rice`, `farmersdelight:mushroom_rice`, `farmersdelight:noodle_soup`, `farmersdelight:onion_soup`, `farmersdelight:pasta_with_meatballs`, `farmersdelight:pasta_with_mutton_chop`, `farmersdelight:pumpkin_soup`, `farmersdelight:ratatouille`, `farmersdelight:squid_ink_pasta`, `farmersdelight:vegetable_noodles`, `farmersdelight:vegetable_soup`, `farmersdelight:bacon_and_eggs`, `farmersdelight:grilled_salmon`, `farmersdelight:roasted_mutton_chops`, `farmersdelight:steak_and_potatoes`, `farmersdelight:stuffed_potato`, `farmersdelight:roast_chicken_block`, `farmersdelight:stuffed_pumpkin_block`, `farmersdelight:honey_glazed_ham_block`, `farmersdelight:shepherds_pie_block`, `farmersdelight:rice_roll_medley_block`, `farmersdelight:egg_sandwich`, `farmersdelight:chicken_sandwich`, `farmersdelight:bacon_sandwich`, `farmersdelight:hamburger`, `farmersdelight:mutton_wrap`, `farmersdelight:mixed_salad`, `farmersdelight:fruit_salad`, `farmersdelight:nether_salad`, `farmersdelight:gleaming_salad_block`, `farmersdelight:bone_broth`, `farmersdelight:cooked_rice`, `farmersdelight:glow_berry_custard`, `farmersdelight:barbecue_stick`, `farmersdelight:cod_roll`, `farmersdelight:salmon_roll`, `farmersdelight:kelp_roll`, `minecraft:beetroot_soup`, `minecraft:mushroom_stew`, `minecraft:rabbit_stew`, `undergarden:bloody_stew`, `undergarden:indigo_stew`, `undergarden:inky_stew`, `undergarden:veiled_stew`, `biomeswevegone:allium_oddion_soup`, `biomeswevegone:white_puffball_stew`.

**Comidas elaboradas (27).** `farmersdelight:baked_cod_stew`, `farmersdelight:beef_stew`, `farmersdelight:cabbage_rolls`, `farmersdelight:chicken_soup`, `farmersdelight:dumplings`, `farmersdelight:fish_stew`, `farmersdelight:fried_rice`, `farmersdelight:mushroom_rice`, `farmersdelight:noodle_soup`, `farmersdelight:onion_soup`, `farmersdelight:pasta_with_meatballs`, `farmersdelight:pasta_with_mutton_chop`, `farmersdelight:pumpkin_soup`, `farmersdelight:ratatouille`, `farmersdelight:squid_ink_pasta`, `farmersdelight:vegetable_noodles`, `farmersdelight:vegetable_soup`, `farmersdelight:bacon_and_eggs`, `farmersdelight:grilled_salmon`, `farmersdelight:roasted_mutton_chops`, `farmersdelight:steak_and_potatoes`, `farmersdelight:stuffed_potato`, `farmersdelight:roast_chicken_block`, `farmersdelight:stuffed_pumpkin_block`, `farmersdelight:honey_glazed_ham_block`, `farmersdelight:shepherds_pie_block`, `farmersdelight:rice_roll_medley_block`.

**Sándwiches (5).** `farmersdelight:egg_sandwich`, `farmersdelight:chicken_sandwich`, `farmersdelight:bacon_sandwich`, `farmersdelight:hamburger`, `farmersdelight:mutton_wrap`.

**Ensaladas (4).** `farmersdelight:mixed_salad`, `farmersdelight:fruit_salad`, `farmersdelight:nether_salad`, `farmersdelight:gleaming_salad_block`.

**Banquetes (6).** `farmersdelight:roast_chicken_block`, `farmersdelight:stuffed_pumpkin_block`, `farmersdelight:honey_glazed_ham_block`, `farmersdelight:shepherds_pie_block`, `farmersdelight:gleaming_salad_block`, `farmersdelight:rice_roll_medley_block`.

**Pasteles (9).** `minecraft:cake`, `minecraft:pumpkin_pie`, `farmersdelight:apple_pie`, `farmersdelight:chocolate_pie`, `farmersdelight:sweet_berry_cheesecake`, `biomeswevegone:blueberry_pie`, `biomeswevegone:green_apple_pie`, `undergarden:gloomgourd_pie`, `ars_nouveau:source_berry_pie`.

**Alimentos de GAS-I-04 (82).** `minecraft:bread`, `minecraft:cookie`, `minecraft:golden_apple`, `minecraft:golden_carrot`, `minecraft:baked_potato`, `minecraft:dried_kelp`, `minecraft:cooked_beef`, `minecraft:cooked_chicken`, `minecraft:cooked_cod`, `minecraft:cooked_mutton`, `minecraft:cooked_porkchop`, `minecraft:cooked_rabbit`, `minecraft:cooked_salmon`, `minecraft:cake`, `minecraft:pumpkin_pie`, `farmersdelight:apple_pie`, `farmersdelight:chocolate_pie`, `farmersdelight:sweet_berry_cheesecake`, `biomeswevegone:blueberry_pie`, `biomeswevegone:green_apple_pie`, `undergarden:gloomgourd_pie`, `ars_nouveau:source_berry_pie`, `farmersdelight:baked_cod_stew`, `farmersdelight:beef_stew`, `farmersdelight:cabbage_rolls`, `farmersdelight:chicken_soup`, `farmersdelight:dumplings`, `farmersdelight:fish_stew`, `farmersdelight:fried_rice`, `farmersdelight:mushroom_rice`, `farmersdelight:noodle_soup`, `farmersdelight:onion_soup`, `farmersdelight:pasta_with_meatballs`, `farmersdelight:pasta_with_mutton_chop`, `farmersdelight:pumpkin_soup`, `farmersdelight:ratatouille`, `farmersdelight:squid_ink_pasta`, `farmersdelight:vegetable_noodles`, `farmersdelight:vegetable_soup`, `farmersdelight:bacon_and_eggs`, `farmersdelight:grilled_salmon`, `farmersdelight:roasted_mutton_chops`, `farmersdelight:steak_and_potatoes`, `farmersdelight:stuffed_potato`, `farmersdelight:roast_chicken_block`, `farmersdelight:stuffed_pumpkin_block`, `farmersdelight:honey_glazed_ham_block`, `farmersdelight:shepherds_pie_block`, `farmersdelight:rice_roll_medley_block`, `farmersdelight:egg_sandwich`, `farmersdelight:chicken_sandwich`, `farmersdelight:bacon_sandwich`, `farmersdelight:hamburger`, `farmersdelight:mutton_wrap`, `farmersdelight:mixed_salad`, `farmersdelight:fruit_salad`, `farmersdelight:nether_salad`, `farmersdelight:gleaming_salad_block`, `farmersdelight:bone_broth`, `farmersdelight:cooked_rice`, `farmersdelight:glow_berry_custard`, `farmersdelight:barbecue_stick`, `farmersdelight:cod_roll`, `farmersdelight:salmon_roll`, `farmersdelight:kelp_roll`, `minecraft:beetroot_soup`, `minecraft:mushroom_stew`, `minecraft:rabbit_stew`, `undergarden:bloody_stew`, `undergarden:indigo_stew`, `undergarden:inky_stew`, `undergarden:veiled_stew`, `biomeswevegone:allium_oddion_soup`, `biomeswevegone:white_puffball_stew`, `farmersdelight:honey_cookie`, `farmersdelight:sweet_berry_cookie`, `farmersdelight:melon_popsicle`, `farmersdelight:fried_egg`, `farmersdelight:beef_patty`, `farmersdelight:cooked_bacon`, `vampirism:garlic_bread`, `ars_nouveau:source_berry_roll`.

### Armas

**Avanzadas (23).** `irons_spellbooks:spellbreaker`, `irons_spellbooks:boreal_blade`, `irons_spellbooks:twilight_gale`, `irons_spellbooks:amethyst_rapier`, `irons_spellbooks:hellrazor`, `irons_spellbooks:legionnaire_flamberge`, `cataclysm:the_incinerator`, `cataclysm:soul_render`, `cataclysm:the_annihilator`, `cataclysm:astrape`, `cataclysm:ceraunus`, `cataclysm:ancient_spear`, `cataclysm:cursed_bow`, `cataclysm:meat_shredder`, `cataclysm:laser_gatling`, `deeperdarker:resonarium_sword`, `deeperdarker:warden_sword`, `vampirism:heart_seeker_ultimate`, `vampirism:heart_striker_ultimate`, `aether:gravitite_sword`, `undergarden:forgotten_sword`, `undergarden:forgotten_battleaxe`, `undergarden:utherium_sword`.

**Todas las de HER-III-02 (35).** `irons_spellbooks:spellbreaker`, `irons_spellbooks:boreal_blade`, `irons_spellbooks:twilight_gale`, `irons_spellbooks:amethyst_rapier`, `irons_spellbooks:hellrazor`, `irons_spellbooks:legionnaire_flamberge`, `cataclysm:the_incinerator`, `cataclysm:soul_render`, `cataclysm:the_annihilator`, `cataclysm:astrape`, `cataclysm:ceraunus`, `cataclysm:ancient_spear`, `cataclysm:cursed_bow`, `cataclysm:meat_shredder`, `cataclysm:laser_gatling`, `deeperdarker:resonarium_sword`, `deeperdarker:warden_sword`, `vampirism:heart_seeker_ultimate`, `vampirism:heart_striker_ultimate`, `aether:gravitite_sword`, `undergarden:forgotten_sword`, `undergarden:forgotten_battleaxe`, `undergarden:utherium_sword`, `aether:skyroot_sword`, `aether:holystone_sword`, `aether:zanite_sword`, `cataclysm:black_steel_sword`, `undergarden:cloggrum_sword`, `undergarden:froststeel_sword`, `undergarden:spear`, `vampirism:stake`, `vampirism:heart_seeker_normal`, `vampirism:heart_seeker_enhanced`, `vampirism:heart_striker_normal`, `vampirism:heart_striker_enhanced`.

## Para el calendario

Ningún libro tiene control de capítulo, tampoco los anteriores: los cinco quedan visibles desde el primer día. Estos desafíos exigen otras dimensiones: MIN-IV-01 y MIN-IV-03 (Nether), HER-IV-01 y HER-IV-02 (netherita) y buena parte de HER-IV-04. El jabalí exige el Undergarden o el Nether.
