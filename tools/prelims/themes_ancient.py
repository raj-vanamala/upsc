"""Ancient & Medieval History + Art & Culture topic/theme tagging for prelims questions: per book unit, first matching rule wins."""
import re

T = {
 # Unit 1: Prehistoric to Mauryan
 "prehist": ("Prehistoric Cultures", r"palaeolithic|paleolithic|mesolithic|neolithic|chalcolithic|megalith|stone age|microlith|rock shelter|bhimbetka|burzahom|mehrgarh|hunter|copper hoard|ochre colou?red|black.and.red ware|painted grey|\bpgw\b|iron age|inamgaon|chirand|koldihwa|daimabad"),
 "ivc": ("Indus Valley Civilization", r"harappa|indus|mohenjo|lothal|dholavira|kalibangan|chanhudaro|chanhu.daro|banawali|rakhigarhi|ropar|surkotada|kot diji|desalpur|sutkagendor|great bath|dockyard|seal"),
 "vedic": ("Vedic Age", r"vedic|veda|rigved|samaved|yajurved|atharva|upanishad|aranyaka|brahmana texts?|sabha|samiti|vidatha|aryan|varna|gotra|soma|indra|varuna|agni|ashrama|sixteen sanskaras|purohita|rajasuya|ashvamedha|vajapeya|vipasha|shutudri|parushni|sindhu"),
 "religion6": ("Buddhism, Jainism & Heterodox Sects", r"buddh|jain|mahavira|tirthankar|bodhisattva|sangha|tripitaka|jataka|nirvana|ajivika|charvaka|lokayata|makkhali|gosala|digambar|shvetambar|svetambar|council|theravada|mahayana|hinayana|vajrayana|stupa|pali"),
 "mahajan": ("Mahajanapadas & Magadha", r"mahajanapada|janapada|magadha|kosala|avanti|vatsa|asmaka|kamboja|gandhara|anga|vajji|licchavi|malla|haryanka|shishunaga|nanda|bimbisara|ajatashatru|rajgir|pataliputra|ganasangha|republic"),
 "maurya": ("Mauryan Empire", r"maurya|ashoka|asoka|chandragupta maurya|bindusara|kautilya|chanakya|arthashastra|megasthenes|indica|dhamma|edict|inscription|pillar|rajuka|pradeshika|yukta|mahamatta|dhamma.?mahamatta|kalinga"),
 "sangam": ("Sangam Age & Early South India", r"sangam|chera|chola|pandya|tamil|tolkappiyam|silappadikaram|manimekalai|muziris|arikamedu|kaveripattinam|puhar|velir|kharavela|hathigumpha|satavahana|ikshvaku"),
 # Unit 2: Post-Mauryan to Post-Gupta
 "postmaur": ("Post-Mauryan Kingdoms & Foreign Invaders", r"shunga|sunga|kanva|indo.greek|bactrian|menander|milinda|shaka|saka|parthian|kushan|kanishka|rudradaman|junagadh|satavahana|gautamiputra|nahapana|kshatrapa|gandhara school|mathura school|amaravati|roman|trade"),
 "gupta": ("Gupta Age", r"gupta|chandragupta (i|ii|vikramaditya)|samudragupta|kumaragupta|skandagupta|allahabad pillar|prayag prashasti|kalidasa|aryabhata|varahamihira|fa.?hien|faxian|vishti|agrahara|nalanda|vikramashila|kumaragupta|nagarjuna"),
 "postgupta": ("Post-Gupta Kingdoms (Harsha, Pallava, Chalukya)", r"harsha|vardhana|pushyabhuti|hiuen|xuanzang|hsuan|pallava|chalukya|pulakeshin|aihole|badami|kanchipuram|mahabalipuram|mamallapuram|maitraka|vakataka|maukhari|kadamba|ganga dynasty"),
 "society": ("Society, Economy & Science in Ancient India", r"guild|shreni|sreni|coin|punch.marked|land grant|feudal|caste|slave|untouchab|marriage|women|stridhan|sati|niyoga|agriculture|irrigation|ayurveda|surgery|charaka|sushruta|mathematic|zero|astronom|decimal|brahmagupta|bhaskara"),
 # Unit 3: Early Medieval & Delhi Sultanate
 "tripartite": ("Early Medieval Kingdoms (Rajputs, Palas, Rashtrakutas)", r"rajput|pratihara|gurjara|pala|rashtrakuta|tripartite|dharmapala|devapala|amoghavarsha|chandela|paramara|chauhan|prithviraj|solanki|kalachuri|sena|kanauj|kannauj|ghaznavi|mahmud of ghazni|muhammad (of )?ghori|tarain|al.?biruni|alberuni|arab|sindh|kashmir|rajatarangini|kalhana"),
 "southmed": ("Cholas & Southern Kingdoms", r"chola|rajaraja|rajendra|uttaramerur|ur\b|sabha|nadu|kottam|valanadu|srivijaya|hoysala|kakatiya|yadava|pandya|later chalukya|eastern chalukya|kalyani|vengi|rudramadevi"),
 "sultanate": ("Delhi Sultanate", r"sultan|iltutmish|balban|razia|aibak|khalji|khilji|alauddin|tughlaq|tughluq|firoz|lodi|lodhi|sayyid|slave dynasty|mamluk|iqta|muqti|chahalgani|turkan|diwan|ariz|jizya|zakat|kharaj|market (control|reform)|token currency|timur|amir khusrau|ibn battuta|barani|minhaj"),
 "vijaya": ("Vijayanagara & Bahmani", r"vijayanagar|bahmani|krishna ?deva ?raya|harihara|bukka|sangama|saluva|tuluva|hampi|talikota|nayankara|amara.?nayaka|ayagar|mahmud gawan|adil shah|qutb shah|nizam shah|bijapur|golconda|ahmednagar|deccan sultan|nuniz|paes|abdur razzaq|nicolo conti"),
 # Unit 4: Mughals & Regional States
 "mughal": ("Mughal Empire", r"mughal|babur|humayun|akbar|jahangir|shah ?jahan|aurangzeb|sher shah|sur dynasty|mansab|jagir|zabt|dahsala|todar mal|din.?i.?ilahi|ibadat khana|mahzar|sulh.?i.?kul|nur jahan|dara shikoh|bahadur shah|farrukhsiyar|panipat|khanwa|ain.?i.?akbari|akbarnama|abul fazl|badauni|baburnama|tuzuk|zamindar|khalisa|madad.?i.?maash|sawar|zat"),
 "maratha": ("Marathas", r"maratha|shivaji|sambhaji|peshwa|ashtapradhan|chauth|sardeshmukhi|balaji|baji rao|nana phadnavis|holkar|scindia|bhonsle|gaekwad|deshmukh"),
 "regional": ("Regional States & Later Medieval Polities", r"sikh|guru|ranjit singh|misl|khalsa|jat|rohilla|awadh|bengal nawab|murshid quli|hyderabad|nizam|mysore|haidar|tipu|ahom|assam|travancore|marthanda|rajput state|bundela|nadir shah|ahmad shah abdali|portuguese|dutch|english east india|french"),
 "medsoc": ("Medieval Society, Economy & Travellers", r"traveller|traveler|bernier|tavernier|manucci|roe|hawkins|monserrate|peter mundy|trade|textile|indigo|currency|rupia|dam\b|tanka|jital|karkhana|sarai|irrigation|persian wheel|saqiya"),
 # Unit 5: Architecture & Paintings
 "temple": ("Temple Architecture & Sculpture", r"temple|nagara|dravida|vesara|shikhara|gopuram|vimana|mandapa|garbhagriha|panchayatana|khajuraho|konark|brihadeeswara|brihadishvara|kailasa|ellora|elephanta|chausath|yogini|sun temple|hoysaleswara|belur|halebid|sculpture|bronze|nataraja|chola bronze|iconograph|mudra"),
 "rockcut": ("Caves, Stupas & Rock-cut Architecture", r"cave|chaitya|vihara|stupa|sanchi|bharhut|amaravati|ajanta|karle|karla|bhaja|kanheri|nasik|udayagiri|khandagiri|barabar|nagarjuni|junnar|kalyan|pitalkhora|rock.cut|monolith|torana|harmika|lion capital|yaksha|didarganj"),
 "islamic": ("Indo-Islamic & Colonial Architecture", r"mosque|masjid|minar|tomb|dome|arch|qutub|qutb|alai darwaza|fatehpur|buland|taj mahal|humayun.?s tomb|red fort|jama|gol gumbaz|charminar|pietra dura|squinch|true arch|mughal garden|char.?bagh|indo.?saracenic|colonial|gothic|lutyens|fort|palace|stepwell|baoli|vav"),
 "painting": ("Paintings & Visual Arts", r"painting|miniature|mural|fresco|pahari|kangra|basohli|rajput painting|mughal painting|deccan painting|tanjore|thanjavur|madhubani|mithila|warli|pattachitra|kalamkari|phad|kalighat|gond|pithora|cheriyal|sohrai|company painting|raja ravi varma|bengal school|art|gallery"),
 # Unit 6: Literature & Performing Arts
 "music": ("Music & Musical Instruments", r"music|raga|ragam|tala|hindustani|carnatic|dhrupad|khayal|thumri|tappa|ghazal|qawwali|gharana|veena|sitar|sarod|tabla|mridang|shehnai|instrument|tyagaraja|purandara|haridasa|tansen|swati tirunal|kriti|bhajan|abhang|sufi music|baul"),
 "dance": ("Dance, Theatre & Puppetry", r"dance|bharatanatyam|kathak|kathakali|kuchipudi|odissi|manipuri|mohiniyattam|sattriya|chhau|bihu|garba|yakshagana|koodiyattam|kutiyattam|theatre|drama|nautanki|tamasha|jatra|bhavai|puppet|therukoothu|folk|mudra|natya ?shastra|rasa|abhinaya"),
 "lit": ("Literature, Languages & Scripts", r"literature|text|book|wrote|author|composed|poet|poem|kavya|sanskrit|prakrit|pali|tamil|telugu|kannada|malayalam|persian|urdu|hindi|language|script|brahmi|kharosthi|grantha|epic|ramayana|mahabharata|purana|smriti|dharmashastra|natak|play|treatise|classical language|chronicle"),
 # Unit 7: Philosophies
 "philo": ("Indian Philosophical Schools", r"philosoph|darshana|samkhya|sankhya|yoga|nyaya|vaisheshika|vaiseshika|mimamsa|vedanta|advaita|dvaita|vishishtadvaita|shankara|ramanuja|madhva|nimbarka|vallabha|charvaka|lokayata|orthodox|heterodox|astika|nastika|atman|brahman|maya|karma|moksha|syadvada|anekantavada"),
 "bhakti": ("Bhakti & Sufi Movements", r"bhakti|sufi|silsila|chishti|suhrawardi|naqshbandi|qadiri|firdausi|nizamuddin|moinuddin|khanqah|pir|murid|sama|alvar|nayanar|kabir|nanak|tulsidas|surdas|mirabai|chaitanya|shankaradeva|namdev|tukaram|eknath|jnaneshwar|dnyaneshwar|basava|lingayat|virashaiva|ramananda|dadu|ravidas|raidas|vallabhacharya|varkari|nath|siddha|tantra|vaishnav|shaiv|shaktism|kapalika|pashupata"),
 "relig": ("Religions & Religious Practices", r"religio|buddh|jain|zoroast|parsi|christian|islam|sikh|hindu|deity|god|goddess|worship|ritual|festival|pilgrimage|monaster|sect"),
 # Unit 8: Miscellaneous
 "heritage": ("Heritage, UNESCO & Culture in News", r"unesco|world heritage|intangible|gi tag|geographical indication|heritage|museum|monument|archaeological survey|\basi\b|excavat|site|national mission|scheme|award|craft|textile|handloom|saree|sari|weav|embroider|festival|cuisine|martial art|calendar|era\b|saka era|vikram"),
}

UNIT_RULES = {
    1: ["sangam", "prehist", "ivc", "vedic", "religion6", "maurya", "mahajan", "society"],
    2: ["gupta", "postgupta", "postmaur", "sangam", "religion6", "society"],
    3: ["vijaya", "sultanate", "southmed", "tripartite", "bhakti", "medsoc", "society"],
    4: ["maratha", "mughal", "regional", "medsoc", "bhakti", "vijaya"],
    5: ["painting", "islamic", "rockcut", "temple"],
    6: ["dance", "music", "lit"],
    7: ["bhakti", "philo", "religion6", "relig"],
    8: ["heritage", "painting", "dance", "music", "temple", "rockcut", "islamic", "lit", "bhakti", "philo", "relig", "society"],
}
UNIT_DEFAULT = {1: "Mauryan Empire", 2: "Post-Mauryan Kingdoms & Foreign Invaders", 3: "Delhi Sultanate", 4: "Mughal Empire",
                5: "Temple Architecture & Sculpture", 6: "Literature, Languages & Scripts", 7: "Indian Philosophical Schools",
                8: "Heritage, UNESCO & Culture in News"}

def theme_of(q, u):
    t = (q["stem"] + " " + " ".join(q["options"].values())).lower()
    for key in UNIT_RULES.get(u, []):
        name, rx = T[key]
        if re.search(rx, t): return name
    return UNIT_DEFAULT.get(u, "General")
