"""Geography topic/theme tagging for prelims questions: per book unit, first matching rule wins."""
import re

T = {
 # Unit 1: Universe & Earth
 "solar": ("Solar System & Planets", r"planet|mercury|venus|mars|jupiter|saturn|uranus|neptune|pluto|asteroid|comet|meteor|solar system|moon|lunar|satellite of|dwarf planet|kuiper|orbit"),
 "universe": ("Universe, Stars & Galaxies", r"star|galax|big bang|universe|black hole|nebula|supernova|white dwarf|light.year|red giant|milky way|chandrasekhar|cosmic|quasar|redshift|dark matter"),
 "motions": ("Earth's Motions, Latitudes & Time", r"rotation|revolution|equinox|solstice|perihelion|aphelion|latitude|longitude|meridian|time zone|date line|standard time|tropic of|arctic circle|day and night|daylight|season|axis|eclipse|tide|tidal|ist\b|gmt|greenwich"),
 "interior": ("Earth's Interior & Magnetism", r"interior|crust|mantle|core|lithosphere|asthenosphere|moho|gutenberg|seismic wave|p.wave|s.wave|magnetic|geomagnet|density of the earth|albedo|gravity|geoid|age of the earth|geological time|era\b|period\b"),
 # Unit 2: Geomorphology
 "plates": ("Plate Tectonics & Continental Drift", r"plate|tectonic|continental drift|sea.floor spread|pangaea|gondwana|laurasia|mid.oceanic ridge|subduction|convergent|divergent|transform"),
 "quake": ("Earthquakes, Volcanoes & Tsunamis", r"earthquake|seismic|volcan|tsunami|lava|magma|epicent|focus|richter|geyser|hot spring|caldera|ring of fire|fumarole"),
 "rocks": ("Rocks & Minerals", r"rock|igneous|sedimentary|metamorphic|granite|basalt|marble|slate|limestone|sandstone|quartz|mineral|shale|gneiss|weathering"),
 "landforms": ("Landforms & Geomorphic Processes", r"landform|erosion|deposition|glaci|moraine|cirque|delta|estuar|meander|ox.bow|karst|cave|stalact|stalagm|sand dune|barchan|loess|mesa|butte|inselberg|fold|fault|rift|block mountain|horst|graben|plateau|mountain|valley|gorge|canyon|waterfall|peneplain|pediment|denudation|mass movement|landslide|coast"),
 # Unit 3: Oceanography
 "currents": ("Ocean Currents, Tides & Waves", r"current|gulf stream|kuroshio|labrador|humboldt|benguela|canary|agulhas|peru|el ni|la ni|upwelling|gyre|tide|tidal|wave|thermohaline|sargasso"),
 "ocean": ("Ocean Relief, Salinity & Temperature", r"salinity|ocean|sea|trench|continental shelf|continental slope|abyssal|coral|reef|atoll|ocean floor|seamount|guyot|temperature of|thermocline|marine|dead sea|red sea"),
 # Unit 4: Climatology
 "atmos": ("Atmosphere: Composition & Layers", r"atmospher|troposphere|stratosphere|mesosphere|thermosphere|ionosphere|exosphere|ozone|tropopause|layer|composition of air|nitrogen|argon"),
 "heat": ("Insolation, Heat Budget & Temperature", r"insolation|heat budget|radiation|albedo|temperature|inversion|lapse rate|isotherm|conduction|convection|advection|greenhouse|terrestrial radiation|heat"),
 "pressure": ("Pressure Belts, Winds & Jet Streams", r"pressure|wind|jet stream|westerl|trade wind|easterl|doldrum|horse latitude|coriolis|monsoon|loo|chinook|foehn|mistral|sirocco|harmattan|local wind|itcz|inter.tropical|cyclone|anticyclone|hurricane|typhoon|tornado|willy|front|air mass|western disturbance"),
 "moisture": ("Humidity, Clouds & Precipitation", r"humidity|cloud|rain|precipitat|dew|fog|mist|frost|hail|snow|condensation|evaporation|cirrus|cumulus|stratus|nimbus|thunder|lightning|smog"),
 "climate": ("Climate Types & Climate Change", r"climate|koppen|köppen|mediterranean|equatorial|tundra|savanna|steppe|taiga|desert|biome|grassland|prairie|pampas|veld|downs|el ni|la ni|global warming|climate change|ipcc|paleoclimat"),
 # Unit 5: India physical
 "indrivers": ("Indian Rivers & Drainage", r"river|tributar|ganga|yamuna|brahmaputra|indus|godavari|krishna|kaveri|cauvery|narmada|tapi|mahanadi|sutlej|beas|chenab|jhelum|ravi|chambal|betwa|son\b|kosi|gandak|ghaghara|teesta|tungabhadra|bhima|drainage|confluence|origin|flows|lake|dam|reservoir|waterfall|estuar|delta|backwater|lagoon|wetland"),
 "indrelief": ("Physiography: Himalaya, Plains, Plateau, Coasts & Islands", r"himalay|pass\b|passes|peak|range|hill|ghats|plateau|aravalli|vindhya|satpura|nilgiri|anaimalai|cardamom|shiwalik|siwalik|karakoram|ladakh|zaskar|purvanchal|bhabar|terai|khadar|bhangar|doab|island|andaman|nicobar|lakshadweep|coast|thar|deccan|valley|duns|glacier|kutch|rann"),
 "indclimate": ("Indian Climate & Monsoon", r"monsoon|rainfall|climate|western disturbance|mango shower|kalbaisakhi|retreating|cyclone|loo|temperature|drought|flood|heat wave|el ni|iod|indian ocean dipole"),
 "soils": ("Soils of India", r"soil|alluvial|black soil|regur|laterite|red soil|arid soil|peaty|saline|alkaline|usar"),
 "veg": ("Natural Vegetation, Forests & Protected Areas", r"forest|vegetation|mangrove|deciduous|evergreen|tropical|alpine|shola|national park|sanctuary|tiger reserve|biosphere|wildlife|ramsar|wetland|species|flora|fauna"),
 "indstates": ("States, Borders & Location-based", r"state|border|bordering|district|boundary|capital|neighbour|neighbor|share.*border|lies|located|union territor|latitude|longitude|tropic of cancer|standard meridian"),
 # Unit 6: Economic & human geography
 "minerals": ("Minerals & Energy Resources", r"mineral|coal|iron ore|bauxite|mica|manganese|copper|gold|uranium|thorium|petroleum|oil field|natural gas|lignite|mine|mining|ore|hydro|thermal power|nuclear|solar|wind energy|geothermal|shale|rare earth|lithium"),
 "agrigeo": ("Agriculture & Crop Geography", r"crop|cultivat|rice|wheat|cotton|tea|coffee|rubber|sugarcane|jute|millet|maize|pulses|oilseed|plantation|shifting|jhum|farming|agricultur|horticult|spices|cocoa|soyabean|tobacco|saffron|irrigation|canal"),
 "industry": ("Industries & Industrial Regions", r"industr|steel|iron and steel|textile|cotton mill|cement|aluminium|ship|port|refiner|manufactur|sez|corridor"),
 "transport": ("Transport, Ports & Trade Routes", r"port|harbour|railway|highway|road|airport|waterway|canal|shipping|route|corridor|tunnel|bridge"),
 "population": ("Population, Settlement & Tribes", r"population|census|density|sex ratio|literacy|migration|urban|settlement|tribe|tribal|ethnic|language|race|demograph|city|cities|town|smart city"),
 # Unit 7: Miscellaneous / world mapping
 "worldmap": ("World Map: Places, Straits, Lakes & Regions", r"strait|gulf|sea|lake|river|country|countries|border|island|mountain|desert|peninsula|canal|bay|capital|located|region|plateau|channel|archipelago|isthmus|volcano"),
 "maps": ("Maps, Geographic Tools & Misc", r"map|scale|contour|projection|gis|remote sensing|satellite|gps|navig|survey|toposheet"),
}
UNIT_RULES = {
 1: ["universe", "solar", "motions", "interior"],
 2: ["plates", "quake", "rocks", "landforms", "interior"],
 3: ["currents", "ocean"],
 4: ["atmos", "pressure", "moisture", "heat", "climate"],
 5: ["soils", "indclimate", "indrivers", "indrelief", "veg", "minerals", "agrigeo", "indstates"],
 6: ["minerals", "industry", "transport", "agrigeo", "population"],
 7: ["maps", "worldmap", "minerals", "agrigeo", "population"],
}
UNIT_DEFAULT = {1: "Earth's Motions, Latitudes & Time", 2: "Landforms & Geomorphic Processes", 3: "Ocean Relief, Salinity & Temperature",
                4: "Climate Types & Climate Change", 5: "States, Borders & Location-based",
                6: "Agriculture & Crop Geography", 7: "World Map: Places, Straits, Lakes & Regions"}

def theme_of(q, u):
    t = (q["stem"] + " " + " ".join(q["options"].values())).lower()
    for key in UNIT_RULES.get(u, []):
        name, rx = T[key]
        if re.search(rx, t): return name
    return UNIT_DEFAULT.get(u, "General")
