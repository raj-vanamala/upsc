# June-December 2026. The site refused automated reading, so these come from search-result summaries, not full articles.
# news: (name, month, date label, fact, source, title, url) ; new species also need N(...)
D="https://www.downtoearth.org.in/wildlife-biodiversity/"
NEWS=[]; NEW={}
def N(name,g,ind,star,sci): NEW[name]=dict(g=g,ind=ind,star=star,sci=sci)
def W(name,m,lab,f,src,t,u): NEWS.append(dict(n=name,m=m,lab=lab,f=f,s=src,t=t,u=u))
M,B,R,A,F,I,P,O="Mammals","Birds","Reptiles","Amphibians","Fish","Insects","Plants","Other invertebrates"
DTE="Down To Earth"
LPR=("Global wildlife populations decline by 73%, but India records conservation gains: WWF report",D+"global-wildlife-populations-decline-by-73-but-india-records-conservation-gains-wwf-report")
SIK=("Gaur spotted at 3,542 metres, tiger at 3,966 metres as study reveals new high-altitude wildlife records in Sikkim",D+"gaur-spotted-at-3542-metres-tiger-at-3966-metres-as-study-reveals-new-high-altitude-wildlife-records-in-sikkim")
W("Tiger","2026-10","Oct","A tigress was moved to Buxa Tiger Reserve, West Bengal. Low prey and staff shortage are concerns.",DTE,"Tigress Translocated to West Bengal's Buxa Tiger Reserve",D+"tigress-translocated-to-west-bengal-but-prey-density-staff-shortage-a-challenge")
W("Tiger","2026-11","Nov","Recorded at 3,966 m in eastern Sikkim by camera trap.",DTE,*SIK)
W("Sambar and gaur","2026-11","Nov","Gaur recorded at 3,542 m in eastern Sikkim.",DTE,*SIK)
W("Leopard","2026-10","8 Oct","WWF Living Planet Report 2026 cites 13,874 leopards in India.",DTE,*LPR)
W("Snow leopard","2026-12","Dec","An IUCN assessment estimates about 6,118 mature animals worldwide. Status stays Vulnerable.",DTE,"An estimated 6,118 mature snow leopards remain in the wild, population projected to decline further",D+"an-estimated-6118-mature-snow-leopards-remain-in-the-wild-population-projected-to-decline-further")
W("Golden jackal","2026-10","Oct","Recorded on Satsaida Bet, a mangrove island in the Gulf of Kachchh.",DTE,"A golden jackal in Kachchh's mangroves",D+"a-golden-jackal-in-kachchhs-mangroves-how-our-research-found-a-grassland-mesocarnivore-in-a-tidal-forest")
W("Great Indian Bustard","2026-08","Aug","A PLOS One study found 48,000 sq km (6.6%) of the Deccan suitable and named 16 priority sites. Traditional low-intensity farming helps the bird.",DTE,"Can the Great Indian Bustard reclaim the Deccan part of its range?",D+"can-the-great-indian-bustard-reclaim-the-deccan-part-of-its-range-yes-provided-traditional-agriculture-is-promoted-says-study")
W("Olive ridley turtle","2026-11","Nov","Odisha began its seven-month fishing ban. Mass nesting did not take place on its coast in 2026.",DTE,"Odisha begins seven-month fishing ban to protect Olive Ridley turtles",D+"odisha-begins-seven-month-fishing-ban-to-protect-olive-ridley-turtles")
N("Himalayan pangolin",M,1,1,"Manis aurita")
W("Himalayan pangolin","2026-07","Jul","DNA from a 19th-century museum specimen shows it is a distinct species. The IUCN pangolin group had not yet accepted this when reported.",DTE,"Himalayan pangolin confirmed as a distinct species",D+"himalayan-pangolin-confirmed-as-a-distinct-species-was-earlier-classified-as-subspecies-of-chinese-pangolin")
N("Red panda",M,1,1,"Ailurus fulgens")
W("Red panda","2026-11","Nov","Recorded at 4,100 m in the Sikkim camera-trap study.",DTE,*SIK)
N("Cheetah",M,1,1,"Acinonyx jubatus")
W("Cheetah","2026-09","Sep","Namibian cheetah Gaurav died at Kuno of weakness and severe dehydration.",DTE,"Namibian Cheetah Gaurav Dies of Weakness and Severe Dehydration at Kuno National Park",D+"cheetah-gaurav-dies-of-weakness-severe-dehydration")
W("Cheetah","2026-12","4 Dec","India has 66 cheetahs, 47 of them born in India, after four cubs were born to a Botswana-born female.","PIB","Environment Minister on International Cheetah Day","https://www.pib.gov.in/PressReleasePage.aspx?PRID=2345500&lang=1&reg=3")
N("Greater one-horned rhinoceros",M,1,1,"Rhinoceros unicornis")
W("Greater one-horned rhinoceros","2026-10","8 Oct","WWF Living Planet Report 2026 cites more than 3,300 in India.",DTE,*LPR)
N("Nilgiri marten and Salim Ali's fruit bat",M,1,0,"Martes gwatkinsii; Latidens salimalii")
W("Nilgiri marten and Salim Ali's fruit bat","2026-12","25 Dec","Recorded in the area of the proposed Pinavoor hydropower project, Kerala. The pipeline may also block elephants.",DTE,"Proposed Pinavoor hydropower project raises concerns","https://downtoearth.org.in/urbanisation/proposed-pinavoor-hydropower-project-raises-concerns-over-keralas-fragile-western-ghats-landscape")
N("African wild dog",M,0,0,"Lycaon pictus")
W("African wild dog","2026-09","17 Sep","Three dogs travelled over 4,000 km to find mates.",DTE,"Wildlife & Biodiversity section",D.rstrip("/"))
N("Numbat",M,0,0,"Myrmecobius fasciatus")
IU=("IUCN Red List Warns Deep-Sea Molluscs and Desert Rain Frog Pushed Toward Extinction",D+"desert-rain-frog-over-half-of-molluscs-pushed-towards-extinction-iucn-red-list")
W("Numbat","2026-07","Jul","Improved from Endangered to Near Threatened in the July Red List update.",DTE,*IU)
N("Sei whale",M,0,1,"Balaenoptera borealis"); N("Arabian oryx",M,0,1,"Oryx leucoryx"); N("Babirusas",M,0,0,"Babyrousa spp.")
D3=("IUCN Red List update, December 2026","https://currentaffairspulse.com/article/2026-12-03-iucn-red-list-sei-whale-arabian-oryx-freshwater-molluscs")
W("Sei whale","2026-12","3 Dec","Improved from Endangered to Vulnerable in the December Red List update.","Current-affairs site",*D3)
W("Arabian oryx","2026-12","3 Dec","Improved from Vulnerable to Near Threatened in the December Red List update.","Current-affairs site",*D3)
W("Babirusas","2026-12","3 Dec","Three Indonesian species were listed as Critically Endangered.","Asian Species Action Partnership","2026 IUCN Red List update","https://www.speciesonthebrink.org/articles-stories/2026-iucn-red-list-update")
N("Sarus crane",B,1,1,"Antigone antigone")
W("Sarus crane","2026-10","Oct","BNHS planned an all-India count on 10-11 October 2026.",DTE,"BNHS announces all-India Sarus Crane survey",D+"bnhs-announces-all-india-sarus-crane-survey")
N("White-rumped, Indian and slender-billed vultures",B,1,1,"Gyps bengalensis; Gyps indicus; Gyps tenuirostris")
W("White-rumped, Indian and slender-billed vultures","2026-09","Sep","Captive breeding alone is not enough. Electrocution is a growing threat besides toxic drugs.",DTE,"India's vultures need not just conservation programmes but also protected landscapes",D+"indias-vultures-need-not-just-conservation-programmes-but-also-protected-landscapes")
N("Beddome's bronzeback",R,1,0,"Dendrelaphis beddomei")
W("Beddome's bronzeback","2026-11","Nov","New tree snake from the Western Ghats, earlier mistaken for the large-eyed bronzeback. Roadkill is a major threat.",DTE,"New Tree Snake Species Discovered in Western Ghats",D+"new-species-of-tree-snake-identified-in-western-ghats")
N("Cascade frogs (Amolops)",A,1,1,"Amolops ammachi; Amolops sendenyu; Amolops bella")
W("Cascade frogs (Amolops)","2026-09","3 Sep","Three new species from Tripura (Jampui Hills), Nagaland and West Bengal, by S D Biju's team.",DTE,"New Frog Species 'Amolops ammachi' Discovered in Tripura Forests",D+"ammachi-finds-a-home-in-the-forest")
N("Gegeneophis chandgadi",A,1,1,"Gegeneophis chandgadi")
W("Gegeneophis chandgadi","2026-09","Sep","New legless amphibian (caecilian) found in a village backyard in Maharashtra.",DTE,"New Legless Amphibian Species Found in Village Backyard",D+"new-legless-amphibian-species-discovered-in-village-backyard-in-western-ghats")
N("Desert rain frog",A,0,0,"Breviceps macrops")
W("Desert rain frog","2026-07","Jul","Moved from Near Threatened to Vulnerable because of diamond mining and energy projects.",DTE,*IU)
N("Gitchak nakana",F,1,1,"Gitchak nakana")
W("Gitchak nakana","2026-07","17 Jul","Tiny eyeless fish living in underground water. The first subterranean fish found in Assam.",DTE,"A Dance in the Dark",D+"a-dance-in-the-dark")
N("Rakthamichthys anchi",F,1,1,"Rakthamichthys anchi")
W("Rakthamichthys anchi","2026-08","2 Aug","Blind, blood-red swamp eel from dug-out wells. The second of its genus from the northeast.",DTE,"Blind Blood-Red Eel Discovered in Assam Wells",D+"blind-blood-red-eel-found-inside-dug-out-wells-in-assams-goalpara")
N("Osbeckia ulotricha",P,1,1,"Osbeckia ulotricha")
W("Osbeckia ulotricha","2026-09","3 Sep","New woolly-haired flowering plant. About 50 plants found within less than a square kilometre.",DTE,"New Woolly-Haired Flowering Plant Osbeckia ulotricha Discovered",D+"botanists-identify-new-woolly-haired-flowering-plant-in-agasthyamala-biosphere-reserve")
N("Rhysida centipedes (three species)",O,1,0,"Rhysida quadrispinosa; Rhysida coorgensis; Rhysida neyyarensis")
W("Rhysida centipedes (three species)","2026-10","Oct","Three new species described from the Western Ghats.",DTE,"Three New Centipede Species Discovered in Western Ghats",D+"three-new-centipede-species-discovered-in-western-ghats")
N("Namalycastis, Neanthes and Pseudonereis worms",O,1,0,"Namalycastis mahanadiensis; Neanthes polystyreniphila; Pseudonereis kalingaensis")
W("Namalycastis, Neanthes and Pseudonereis worms","2026-12","Dec","ZSI described three new marine bristle worms from the Odisha coast.","Current-affairs site","ZSI Discovers Three New Marine Worm Species Along Odisha Coast","https://www.civilgyantests.com/current-affairs/zsi-discovers-three-new-marine-worm-species-along-odisha-coa-6b223ea23afbe5082a6cb4b8")
N("Simonia lawbah and Hamataliwa papikonda",O,1,0,"Simonia lawbah; Hamataliwa papikonda")
W("Simonia lawbah and Hamataliwa papikonda","2026-07","Jul","ZSI described two new spiders.","ETV Bharat","ZSI Scientists Discover Two New Spider Species In Andhra Pradesh And Meghalaya","https://www.etvbharat.com/en/bharat/zoological-survey-of-india-big-leap-zsi-scientists-discover-two-new-spider-species-in-andhra-pradesh-and-meghalaya-enn26071806044")
N("Mesalina bishnoi",R,1,1,"Mesalina bishnoi")
W("Mesalina bishnoi","2026-06","June (exact date not confirmed)","New desert lizard from near Gajner, Bikaner. First confirmed record of its genus in India.","Current-affairs site","Mesalina bishnoi","https://vajiramandravi.com/current-affairs/mesalina-bishnoi/")
N("Two new hoverflies of Bengal",I,1,0,"Eristalinus sapphirinus; Eristalinus brunettii")
W("Two new hoverflies of Bengal","2026-06","June","ZSI described two hoverflies from the Gangetic plains of West Bengal.","Millennium Post","ZSI scientists discover two new species of hoverflies in Bengal's Gangetic plains","https://www.millenniumpost.in/bengal/zsi-scientists-discover-two-new-species-of-hoverflies-in-bengals-gangetic-plains-663311")
N("Antaram idukki (tiger moth)",I,1,0,"Antaram idukki")
W("Antaram idukki (tiger moth)","2026-06","19 June","ZSI Pune and partners described a new genus and species of tiger moth from the Western Ghats.","The Bridge Chronicle","ZSI Pune Scientists Discover New Tiger Moth Genus and Species in Western Ghats","https://www.thebridgechronicle.com/pune/zsi-pune-scientists-discover-new-tiger-moth-genus-species-western-ghats-agn97")
# PYQ analysis: question type -> (what UPSC tests, how to prepare, question ids). Each question is counted once.
TYPES=[
("Where is it found?","Range, habitat or native country. Often given as pairs.","Learn one habitat and one or two places for each species, and whether it is found only in India.","SCI-U5-001 PYQ-2026-Q036 SCI-U5-003 GEO-U5-001 SCI-U5-008 SCI-U7-020 SCI-U5-029 SCI-U5-030 SCI-U5-039 SCI-U5-038 SCI-U5-041 SCI-U5-048 SCI-U5-050 PYQ-2012-Q097 SCI-U5-054 SCI-U5-066 GEO-U5-038 SCI-U5-061 PYQ-2019-Q021 GEO-U3-005 SCI-U5-051"),
("How does it live?","Diet, breeding, night or day activity, nests, social life.","Learn one unusual behaviour for each species. This type has grown the most since 2020.","SCI-U5-009 SCI-U5-010 SCI-U5-012 SCI-U5-014 SCI-U5-004 SCI-U5-005 SCI-U5-007 SCI-U3-002 SCI-U5-025 SCI-U5-023 SCI-U5-024 SCI-U3-007 SCI-U5-019 PYQ-2019-Q028 PYQ-2014-Q017 SCI-U5-040 SCI-U1-054 SCI-U1-067 SCI-U1-068 SCI-U1-070 SCI-U5-046 SCI-U3-024"),
("What kind of organism is it?","Bird, fish, insect, mammal or fungus? Unusual names are used.","For each new name, first fix the group it belongs to.","SCI-U5-002 SCI-U5-016 SCI-U5-027 SCI-U1-039 SCI-U1-029 SCI-U5-063 SCI-U5-064 SCI-U1-069 SCI-U1-056 SCI-U1-105 SCI-U5-073"),
("What is its status or legal protection?","IUCN category, Wildlife (Protection) Act schedule, national animal.","Learn status only for Indian and newsworthy species. Know what each schedule means.","PYQ-2026-Q022 PYQ-2024-Q020 SCI-U7-012 PYQ-2020-Q081 PYQ-2017-Q035 PYQ-2017-Q091 SCI-U5-042 PYQ-2012-Q092 SCI-U5-047 SCI-U5-043 SCI-U5-072"),
("Which protected area or programme?","Link between a species and a park, reserve or scheme.","Tie each flagship species to its best-known park and its scheme.","SCI-U5-026 PYQ-2020-Q095 PYQ-2017-Q095 PYQ-2026-Q027 PYQ-2026-Q032 SCI-U7-018 PYQ-2017-Q080 SCI-U7-061 SCI-U7-023"),
("Plants and fungi: use, origin, spread","Medicinal use, native or not, evergreen or deciduous, invasive.","For each plant: native or exotic, one use, one harm.","SCI-U5-037 SCI-U5-059 SCI-U4-035 PYQ-2021-Q063 PYQ-2012-Q041 SCI-U5-021 SCI-U5-015 GEO-U4-009 PYQ-2021-Q052 SCI-U5-011 SCI-U2-294 PYQ-2016-Q024"),
("Why is it declining, and what helps?","Cause of decline, effect on the ecosystem, or a restoration method.","For each threatened species learn the one main threat and one remedy.","SCI-U4-040 SCI-U5-045 SCI-U3-013 SCI-U5-017 SCI-U2-163"),
]
