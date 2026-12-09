# Builds data/syllabus.json from the official UPSC syllabus (text extracted from the uploaded PDF).
import json, re, collections
def U(title, text, sections=None, kw=None): return dict(title=title, syllabus=text, sections=sections if sections is not None else [title], keywords=kw or [])
GS={}
GS['GS1']=dict(title="General Studies I", theme="Indian Heritage & Culture, History & Geography of the World, Society", subjects=[
 ("Art & Culture",[U("Indian Art, Culture & Heritage","Indian culture will cover the salient aspects of art forms, literature and architecture from ancient to modern times.")]),
 ("History",[
  U("Modern Indian History","Modern Indian history from about the middle of the 18th century until the present: significant events, personalities, issues."),
  U("The Freedom Struggle","The freedom struggle: its various stages and important contributors/contributions from different parts of the country."),
  U("Post-Independence Consolidation","Post-independence consolidation and reorganization within the country."),
  U("World History","History of the world from the 18th century: industrial revolution, world wars, redrawal of national boundaries, colonization, decolonization, political philosophies like communism, capitalism, socialism, their forms and effect on society.")]),
 ("Society",[
  U("Indian Society & Diversity","Salient features of Indian society; diversity of India."),
  U("Women, Population & Urbanization","Role of women and women's organizations, population and associated issues, poverty and developmental issues, urbanization, their problems and remedies."),
  U("Effects of Globalization","Effects of globalization on Indian society."),
  U("Social Empowerment, Communalism & Secularism","Social empowerment, communalism, regionalism and secularism.")]),
 ("Geography",[
  U("World Physical Geography","Salient features of the world's physical geography."),
  U("Natural Resources & Industrial Location","Distribution of key natural resources across the world (including South Asia and the Indian sub-continent); factors responsible for the location of primary, secondary and tertiary sector industries in various parts of the world (including India)."),
  U("Geophysical Phenomena & Geography Features","Important geophysical phenomena such as earthquakes, tsunami, volcanic activity, cyclone etc.; geographical features and their location; changes in critical geographical features (including water-bodies and ice-caps) and in flora and fauna, and the effects of such changes.")])])
GS['GS2']=dict(title="General Studies II", theme="Governance, Constitution, Polity, Social Justice & International Relations", subjects=[
 ("Polity",[
  U("Indian Constitution","Indian Constitution: historical underpinnings, evolution, features, amendments, significant provisions and basic structure."),
  U("Union-State Relations & Federalism","Functions and responsibilities of the Union and the States, issues and challenges pertaining to the federal structure, devolution of powers and finances up to local levels and challenges therein."),
  U("Separation of Powers","Separation of powers between various organs; dispute redressal mechanisms and institutions."),
  U("Comparison of Constitutions","Comparison of the Indian constitutional scheme with that of other countries."),
  U("Parliament & State Legislatures","Parliament and State Legislatures: structure, functioning, conduct of business, powers & privileges and issues arising out of these."),
  U("Executive & Judiciary","Structure, organization and functioning of the Executive and the Judiciary; Ministries and Departments of the Government; pressure groups and formal/informal associations and their role in the polity."),
  U("Representation of People's Act","Salient features of the Representation of People's Act."),
  U("Constitutional Posts & Bodies","Appointment to various constitutional posts; powers, functions and responsibilities of various constitutional bodies."),
  U("Statutory & Regulatory Bodies","Statutory, regulatory and various quasi-judicial bodies.")]),
 ("Governance",[
  U("Government Policies & Interventions","Government policies and interventions for development in various sectors and issues arising out of their design and implementation."),
  U("Development Processes & NGOs","Development processes and the development industry: the role of NGOs, SHGs, various groups and associations, donors, charities, institutional and other stakeholders."),
  U("Governance, Transparency & e-Governance","Important aspects of governance, transparency and accountability, e-governance (applications, models, successes, limitations, potential), citizens' charters, institutional and other measures."),
  U("Role of Civil Services","Role of civil services in a democracy.")]),
 ("Social Justice",[
  U("Welfare Schemes for Vulnerable Sections","Welfare schemes for vulnerable sections of the population by the Centre and States and the performance of these schemes; mechanisms, laws, institutions and bodies for their protection and betterment."),
  U("Health, Education & Social Sector","Issues relating to development and management of social sector/services relating to health, education, human resources."),
  U("Poverty & Hunger","Issues relating to poverty and hunger.")]),
 ("International Relations",[
  U("India & Its Neighbourhood","India and its neighbourhood: relations."),
  U("Bilateral, Regional & Global Groupings","Bilateral, regional and global groupings and agreements involving India and/or affecting India's interests."),
  U("Global Policies & Indian Diaspora","Effect of policies and politics of developed and developing countries on India's interests; Indian diaspora."),
  U("Important International Institutions","Important international institutions, agencies and fora: their structure, mandate.")])])
GS['GS3']=dict(title="General Studies III", theme="Technology, Economic Development, Bio-diversity, Environment, Security & Disaster Management", subjects=[
 ("Economy",[
  U("Indian Economy & Planning","Indian economy and issues relating to planning, mobilization of resources, growth, development and employment."),
  U("Inclusive Growth","Inclusive growth and issues arising from it."),
  U("Government Budgeting","Government budgeting."),
  U("Liberalization & Industrial Policy","Effects of liberalization on the economy, changes in industrial policy and their effects on industrial growth."),
  U("Infrastructure","Infrastructure: energy, ports, roads, airports, railways etc."),
  U("Investment Models","Investment models.")]),
 ("Agriculture & Food",[
  U("Agriculture & Cropping Patterns","Major crops and cropping patterns in various parts of the country; different types of irrigation and irrigation systems; storage, transport and marketing of agricultural produce, issues and related constraints; e-technology in the aid of farmers."),
  U("Farm Subsidies, MSP & PDS","Direct and indirect farm subsidies and minimum support prices; Public Distribution System: objectives, functioning, limitations, revamping; buffer stocks and food security; technology missions; economics of animal-rearing."),
  U("Food Processing Industries","Food processing and related industries in India: scope and significance, location, upstream and downstream requirements, supply chain management."),
  U("Land Reforms","Land reforms in India.")]),
 ("Science & Tech",[
  U("Science & Technology","Science and technology: developments and their applications and effects in everyday life; achievements of Indians in science & technology; indigenization of technology and developing new technology."),
  U("IT, Space, Biotech & IPR","Awareness in the fields of IT, space, computers, robotics, nano-technology, bio-technology and issues relating to intellectual property rights.")]),
 ("Environment & Disasters",[
  U("Environment, Conservation & Pollution","Conservation, environmental pollution and degradation, environmental impact assessment."),
  U("Disaster Management","Disaster and disaster management.")]),
 ("Internal Security",[
  U("Development & Spread of Extremism","Linkages between development and spread of extremism."),
  U("External Actors & Internal Security","Role of external state and non-state actors in creating challenges to internal security."),
  U("Cyber Security & Money Laundering","Challenges to internal security through communication networks; role of media and social networking sites in internal security challenges; basics of cyber security; money-laundering and its prevention."),
  U("Border Security & Organized Crime","Security challenges and their management in border areas; linkages of organized crime with terrorism."),
  U("Security Forces & Agencies","Various security forces and agencies and their mandate.")])])
GS['GS4']=dict(title="General Studies IV", theme="Ethics, Integrity & Aptitude", subjects=[
 ("Ethics Theory (Section A)",[
  U("Ethics & Human Interface","Essence, determinants and consequences of ethics in human actions; dimensions of ethics; ethics in private and public relationships."),
  U("Human Values","Human values: lessons from the lives and teachings of great leaders, reformers and administrators; role of family, society and educational institutions in inculcating values."),
  U("Attitude","Attitude: content, structure, function; its influence and relation with thought and behaviour; moral and political attitudes; social influence and persuasion."),
  U("Aptitude & Foundational Values","Aptitude and foundational values for civil service: integrity, impartiality and non-partisanship, objectivity, dedication to public service, empathy, tolerance and compassion towards the weaker sections."),
  U("Emotional Intelligence","Emotional intelligence: concepts, and their utilities and application in administration and governance."),
  U("Moral Thinkers & Philosophers","Contributions of moral thinkers and philosophers from India and the world.")]),
 ("Ethics in Administration (Section A)",[
  U("Civil Service Values & Ethics in Administration","Public/civil service values and ethics in public administration: status and problems; ethical concerns and dilemmas in government and private institutions; laws, rules, regulations and conscience as sources of ethical guidance; accountability and ethical governance; strengthening of ethical and moral values in governance; ethical issues in international relations and funding; corporate governance."),
  U("Probity in Governance","Concept of public service; philosophical basis of governance and probity; information sharing and transparency in government, Right to Information, codes of ethics, codes of conduct, citizens' charters, work culture, quality of service delivery, utilization of public funds, challenges of corruption.")]),
 ("Case Studies (Section B)",[
  U("Ethics Case Studies","Case studies on the above issues, testing attitude and approach to integrity, probity in public life and problem-solving approach to issues and conflicts faced in dealing with society.")])])
def P(title, text, kw): return U(title,text,[title],kw)
PS={}
PS['PSIR1']=dict(title="PSIR Paper I", theme="Political Theory and Indian Government & Politics (Optional)", subjects=[
 ("Political Theory",[
  P("Political Theory: Meaning & Approaches","Political theory: meaning and approaches.",["political theory","approaches","behavioural","post-behavioural","normative","empirical"]),
  P("Theories of the State","Liberal, Neoliberal, Marxist, Pluralist, Post-colonial and feminist theories of the state.",["state","liberal","neoliberal","marxist","pluralist","post-colonial","feminist"]),
  P("Justice","Conceptions of justice with special reference to Rawls' theory of justice and its communitarian critiques.",["justice","rawls","communitarian","nozick","sandel"]),
  P("Equality","Social, political and economic equality; relationship between equality and freedom; affirmative action.",["equality","freedom","liberty","affirmative"]),
  P("Rights","Meaning and theories; different kinds of rights; concept of human rights.",["rights","human rights"]),
  P("Democracy","Classical and contemporary theories; models of democracy: representative, participatory and deliberative.",["democracy","participatory","deliberative","representative"]),
  P("Power, Hegemony, Ideology & Legitimacy","Concept of power, hegemony, ideology and legitimacy.",["power","hegemony","ideology","legitimacy","gramsci"]),
  P("Political Ideologies","Liberalism, Socialism, Marxism, Fascism, Gandhism and Feminism.",["liberalism","socialism","marxism","fascism","gandhism","feminism"]),
  P("Indian Political Thought","Dharamshastra, Arthashastra and Buddhist traditions; Sir Syed Ahmed Khan, Sri Aurobindo, M.K. Gandhi, B.R. Ambedkar, M.N. Roy.",["dharmashastra","dharamshastra","arthashastra","buddhist","sir syed","aurobindo","gandhi","ambedkar","m.n. roy","kautilya"]),
  P("Western Political Thought","Plato, Aristotle, Machiavelli, Hobbes, Locke, John S. Mill, Marx, Gramsci, Hannah Arendt.",["plato","aristotle","machiavelli","hobbes","locke","mill","marx","gramsci","arendt"])]),
 ("Indian Government & Politics",[
  P("Indian Nationalism","(a) Political strategies of India's freedom struggle: constitutionalism to mass satyagraha, non-cooperation, civil disobedience; militant and revolutionary movements; peasant and workers' movements. (b) Perspectives on the Indian national movement: liberal, socialist and Marxist; radical humanist and Dalit.",["nationalism","freedom struggle","satyagraha","non-cooperation","civil disobedience","revolutionary","peasant","national movement"]),
  P("Making of the Indian Constitution","Legacies of British rule; different social and political perspectives.",["constituent assembly","making of the constitution","legacies","british rule"]),
  P("Salient Features of the Constitution","Preamble, Fundamental Rights and Duties, Directive Principles; parliamentary system and amendment procedures; judicial review and basic structure doctrine.",["preamble","fundamental rights","directive principles","amendment","judicial review","basic structure","parliamentary system"]),
  P("Principal Organs of Union & State Government","(a) Envisaged role and actual working of the Executive, Legislature and Supreme Court. (b) Principal organs of the State government: Executive, Legislature and High Courts.",["executive","legislature","supreme court","high court","president","prime minister","governor","parliament"]),
  P("Grassroots Democracy","Panchayati Raj and municipal government; significance of the 73rd and 74th Amendments; grassroots movements.",["panchayat","municipal","73rd","74th","grassroots","local government"]),
  P("Statutory Institutions & Commissions","Election Commission, CAG, Finance Commission, UPSC, National Commissions for SC, ST, Women, Human Rights, Minorities, Backward Classes.",["election commission","cag","comptroller","finance commission","upsc","commission","nhrc"]),
  P("Federalism","Constitutional provisions; changing nature of centre-state relations; integrationist tendencies and regional aspirations; inter-state disputes.",["federalism","centre-state","inter-state","regional aspirations","federal"]),
  P("Planning & Economic Development","Nehruvian and Gandhian perspectives; role of planning and public sector; Green Revolution, land reforms and agrarian relations; liberalization and economic reforms.",["planning","nehruvian","public sector","green revolution","land reforms","liberalization","economic reforms"]),
  P("Caste, Religion & Ethnicity in Politics","Caste, religion and ethnicity in Indian politics.",["caste","religion","ethnicity","communalism","reservation"]),
  P("Party System & Electoral Behaviour","National and regional political parties; ideological and social bases of parties; patterns of coalition politics; pressure groups; trends in electoral behaviour; changing socio-economic profile of legislators.",["party system","coalition","pressure group","electoral behaviour","regional parties"]),
  P("Social Movements","Civil liberties and human rights movements; women's movements; environmentalist movements.",["social movement","civil liberties","women's movement","environmentalist","chipko","narmada"])])])
PS['PSIR2']=dict(title="PSIR Paper II", theme="Comparative Politics, International Relations & India and the World (Optional)", subjects=[
 ("Comparative Politics & International Politics",[
  P("Comparative Politics","Nature and major approaches; political economy and political sociology perspectives; limitations of the comparative method.",["comparative politics","comparative method","political economy","political sociology"]),
  P("State in Comparative Perspective","Characteristics and changing nature of the State in capitalist and socialist economies, and advanced industrial and developing societies.",["state in comparative","capitalist","socialist","developing societies"]),
  P("Politics of Representation & Participation","Political parties, pressure groups and social movements in advanced industrial and developing societies.",["representation","participation","political parties","social movements"]),
  P("Globalisation","Responses from developed and developing societies.",["globalisation","globalization"]),
  P("Approaches to the Study of IR","Idealist, Realist, Marxist, Functionalist and Systems theory.",["idealist","realist","realism","marxist","functionalist","systems theory","morgenthau","waltz"]),
  P("Key Concepts in IR","National interest, security and power; balance of power and deterrence; transnational actors and collective security; world capitalist economy and globalisation.",["national interest","security","balance of power","deterrence","collective security","transnational"]),
  P("Changing International Political Order","(a) Rise of superpowers; bipolarity, arms race and Cold War; nuclear threat. (b) Non-aligned movement: aims and achievements. (c) Collapse of the Soviet Union; unipolarity and American hegemony; relevance of non-alignment today.",["cold war","bipolar","non-aligned","nam","soviet","unipolar","hegemony","arms race"]),
  P("Evolution of the International Economic System","From Bretton Woods to WTO; socialist economies and CMEA; Third World demand for NIEO; globalisation of the world economy.",["bretton woods","wto","cmea","nieo","imf","world bank","international economic"]),
  P("United Nations","Envisaged role and actual record; specialized UN agencies: aims and functioning; need for UN reforms.",["united nations","un reform","security council","specialized agencies","unesco","who"]),
  P("Regionalisation of World Politics","EU, ASEAN, APEC, SAARC, NAFTA.",["eu","european union","asean","apec","saarc","nafta","regionalisation","regionalization"]),
  P("Contemporary Global Concerns","Democracy, human rights, environment, gender justice, terrorism, nuclear proliferation.",["terrorism","nuclear proliferation","human rights","environment","gender justice","climate"])]),
 ("India and the World",[
  P("Indian Foreign Policy","Determinants of foreign policy; institutions of policy-making; continuity and change.",["foreign policy","determinants","continuity and change","mea"]),
  P("India & the Non-Alignment Movement","India's contribution to the Non-Alignment Movement: different phases; current role.",["non-alignment","nam","panchsheel","strategic autonomy"]),
  P("India & South Asia","(a) Regional co-operation: SAARC. (b) South Asia as a Free Trade Area. (c) India's Look East policy. (d) Impediments: river water disputes, illegal cross-border migration, ethnic conflicts and insurgencies, border disputes.",["south asia","saarc","safta","look east","act east","river water","cross-border migration","border dispute","neighbour"]),
  P("India & the Global South","Relations with Africa and Latin America; leadership role in the demand for NIEO and WTO negotiations.",["africa","latin america","global south","nieo","wto"]),
  P("India & Global Centres of Power","USA, EU, Japan, China and Russia.",["usa","united states","eu","japan","china","russia"]),
  P("India & the UN System","Role in UN peace-keeping; demand for a permanent seat in the Security Council.",["peace-keeping","peacekeeping","permanent seat","security council","un system"]),
  P("India & the Nuclear Question","Changing perceptions and policy.",["nuclear","npt","ctbt","pokhran","no first use","nuclear doctrine"]),
  P("Recent Developments in Indian Foreign Policy","India's position on the recent crisis in Afghanistan, Iraq and West Asia; growing relations with US and Israel; vision of a new world order.",["afghanistan","iraq","west asia","israel","new world order","recent"])])])
# ---- Verbatim official text (copied from the UPSC syllabus PDF; spellings kept as printed) ----
VERB={
'GS1':{
"Indian Art, Culture & Heritage":"Indian culture will cover the salient aspects of Art Forms, Literature and Architecture from ancient to modern times.",
"Modern Indian History":"Modern Indian history from about the middle of the eighteenth century until the present- significant events, personalities, issues",
"The Freedom Struggle":"The Freedom Struggle - its various stages and important contributors /contributions from different parts of the country.",
"Post-Independence Consolidation":"Post-independence consolidation and reorganization within the country.",
"World History":"History of the world will include events from 18th century such as industrial revolution, world wars, redrawal of national boundaries, colonization, decolonization, political philosophies like communism, capitalism, socialism etc.- their forms and effect on the society.",
"Indian Society & Diversity":"Salient features of Indian Society, Diversity of India.",
"Women, Population & Urbanization":"Role of women and women\u2019s organization, population and associated issues, poverty and developmental issues, urbanization, their problems and their remedies.",
"Effects of Globalization":"Effects of globalization on Indian society",
"Social Empowerment, Communalism & Secularism":"Social empowerment, communalism, regionalism & secularism.",
"World Physical Geography":"Salient features of world\u2019s physical geography.",
"Natural Resources & Industrial Location":"Distribution of key natural resources across the world (including South Asia and the Indian sub-continent); factors responsible for the location of primary, secondary, and tertiary sector industries in various parts of the world (including India)",
"Geophysical Phenomena & Geography Features":"Important Geophysical phenomena such as earthquakes, Tsunami, Volcanic activity, cyclone etc., geographical features and their location- changes in critical geographical features (including water-bodies and ice-caps) and in flora and fauna and the effects of such changes."},
'GS2':{
"Indian Constitution":"Indian Constitution- historical underpinnings, evolution, features, amendments, significant provisions and basic structure.",
"Union-State Relations & Federalism":"Functions and responsibilities of the Union and the States, issues and challenges pertaining to the federal structure, devolution of powers and finances up to local levels and challenges therein.",
"Separation of Powers":"Separation of powers between various organs dispute redressal mechanisms and institutions.",
"Comparison of Constitutions":"Comparison of the Indian constitutional scheme with that of other countries",
"Parliament & State Legislatures":"Parliament and State Legislatures - structure, functioning, conduct of business, powers & privileges and issues arising out of these.",
"Executive & Judiciary":"Structure, organization and functioning of the Executive and the Judiciary Ministries and Departments of the Government; pressure groups and formal/informal associations and their role in the Polity.",
"Representation of People's Act":"Salient features of the Representation of People\u2019s Act.",
"Constitutional Posts & Bodies":"Appointment to various Constitutional posts, powers, functions and responsibilities of various Constitutional Bodies.",
"Statutory & Regulatory Bodies":"Statutory, regulatory and various quasi-judicial bodies",
"Government Policies & Interventions":"Government policies and interventions for development in various sectors and issues arising out of their design and implementation.",
"Development Processes & NGOs":"Development processes and the development industry- the role of NGOs, SHGs, various groups and associations, donors, charities, institutional and other stakeholders",
"Welfare Schemes for Vulnerable Sections":"Welfare schemes for vulnerable sections of the population by the Centre and States and the performance of these schemes; mechanisms, laws, institutions and Bodies constituted for the protection and betterment of these vulnerable sections.",
"Health, Education & Social Sector":"Issues relating to development and management of Social Sector/Services relating to Health, Education, Human Resources.",
"Poverty & Hunger":"Issues relating to poverty and hunger.",
"Governance, Transparency & e-Governance":"Important aspects of governance, transparency and accountability, e-governance- applications, models, successes, limitations, and potential; citizens charters, transparency & accountability and institutional and other measures.",
"Role of Civil Services":"Role of civil services in a democracy.",
"India & Its Neighbourhood":"India and its neighborhood- relations.",
"Bilateral, Regional & Global Groupings":"Bilateral, regional and global groupings and agreements involving India and/or affecting India\u2019s interests",
"Global Policies & Indian Diaspora":"Effect of policies and politics of developed and developing countries on India\u2019s interests, Indian diaspora.",
"Important International Institutions":"Important International institutions, agencies and fora- their structure, mandate."},
'GS3':{
"Indian Economy & Planning":"Indian Economy and issues relating to planning, mobilization of resources, growth, development and employment.",
"Inclusive Growth":"Inclusive growth and issues arising from it.",
"Government Budgeting":"Government Budgeting.",
"Agriculture & Cropping Patterns":"Major crops cropping patterns in various parts of the country, different types of irrigation and irrigation systems storage, transport and marketing of agricultural produce and issues and related constraints; e-technology in the aid of farmers",
"Farm Subsidies, MSP & PDS":"Issues related to direct and indirect farm subsidies and minimum support prices; Public Distribution System- objectives, functioning, limitations, revamping; issues of buffer stocks and food security; Technology missions; economics of animal-rearing.",
"Food Processing Industries":"Food processing and related industries in India- scope and significance, location, upstream and downstream requirements, supply chain management.",
"Land Reforms":"Land reforms in India.",
"Liberalization & Industrial Policy":"Effects of liberalization on the economy, changes in industrial policy and their effects on industrial growth.",
"Infrastructure":"Infrastructure: Energy, Ports, Roads, Airports, Railways etc.",
"Investment Models":"Investment models.",
"Science & Technology":"Science and Technology- developments and their applications and effects in everyday life Achievements of Indians in science & technology; indigenization of technology and developing new technology.",
"IT, Space, Biotech & IPR":"Awareness in the fields of IT, Space, Computers, robotics, nano-technology, bio-technology and issues relating to intellectual property rights.",
"Environment, Conservation & Pollution":"Conservation, environmental pollution and degradation, environmental impact assessment",
"Disaster Management":"Disaster and disaster management.",
"Development & Spread of Extremism":"Linkages between development and spread of extremism.",
"External Actors & Internal Security":"Role of external state and non-state actors in creating challenges to internal security.",
"Cyber Security & Money Laundering":"Challenges to internal security through communication networks, role of media and social networking sites in internal security challenges, basics of cyber security; money-laundering and its prevention",
"Border Security & Organized Crime":"Security challenges and their management in border areas; linkages of organized crime with terrorism",
"Security Forces & Agencies":"Various Security forces and agencies and their mandate"},
'GS4':{
"Ethics & Human Interface":"Ethics and Human Interface: Essence, determinants and consequences of Ethics in human actions; dimensions of ethics; ethics in private and public relationships.",
"Human Values":"Human Values \u2013 lessons from the lives and teachings of great leaders, reformers and administrators; role of family, society and educational institutions in inculcating values.",
"Attitude":"Attitude: content, structure, function; its influence and relation with thought and behaviour; moral and political attitudes; social influence and persuasion.",
"Aptitude & Foundational Values":"Aptitude and foundational values for Civil Service , integrity, impartiality and non-partisanship, objectivity, dedication to public service, empathy, tolerance and compassion towards the weaker-sections.",
"Emotional Intelligence":"Emotional intelligence-concepts, and their utilities and application in administration and governance.",
"Moral Thinkers & Philosophers":"Contributions of moral thinkers and philosophers from India and world.",
"Civil Service Values & Ethics in Administration":"Public/Civil service values and Ethics in Public administration: Status and problems; ethical concerns and dilemmas in government and private institutions; laws, rules, regulations and conscience as sources of ethical guidance; accountability and ethical governance; strengthening of ethical and moral values in governance; ethical issues in international relations and funding; corporate governance.",
"Probity in Governance":"Probity in Governance: Concept of public service; Philosophical basis of governance and probity; Information sharing and transparency in government, Right to Information, Codes of Ethics, Codes of Conduct, Citizen\u2019s Charters, Work culture, Quality of service delivery, Utilization of public funds, challenges of corruption.",
"Ethics Case Studies":"Case Studies on above issues."}}
INTRO={
'GS1':"General Studies- I: Indian Heritage and Culture, History and Geography of the World and Society.",
'GS2':"General Studies- II: Governance, Constitution, Polity, Social Justice and International relations.",
'GS3':"General Studies- III: Technology, Economic Development, Bio diversity, Environment, Security and Disaster Management.",
'GS4':"General Studies-IV: Ethics, Integrity, and Aptitude. This paper will include questions to test the candidates\u2019 attitude and approach to issues relating to integrity, probity in public life and his problem solving approach to various issues and conflicts faced by him in dealing with society. Questions may utilise the case study approach to determine these aspects. The following broad areas will be covered.",
'PSIR1':"POLITICAL SCIENCE AND INTERNATIONAL RELATIONS, PAPER - I: Political Theory and Indian Politics (Political Theory; Indian Government and Politics)",
'PSIR2':"POLITICAL SCIENCE AND INTERNATIONAL RELATIONS, PAPER - II: Comparative Politics and International Relations (Comparative Political Analysis and International Politics; India and the World)"}
PV={
'PSIR1':{
"Political Theory: Meaning & Approaches":("1","Political Theory: meaning and approaches."),
"Theories of the State":("2","Theories of the State: Liberal, Neoliberal, Marxist, Pluralist, Post-colonial and feminist."),
"Justice":("3","Justice: Conceptions of justice with special reference to Rawl\u2019s theory of justice and its communitarian critiques."),
"Equality":("4","Equality: Social, political and economic; relationship between equality and freedom; Affirmative action."),
"Rights":("5","Rights: Meaning and theories; different kinds of rights; concept of Human Rights."),
"Democracy":("6","Democracy: Classical and contemporary theories; different models of democracy \u2013 representative, participatory and deliberative."),
"Power, Hegemony, Ideology & Legitimacy":("7","Concept of power, hegemony, ideology and legitimacy."),
"Political Ideologies":("8","Political Ideologies: Liberalism, Socialism, Marxism, Fascism, Gandhism and Feminism."),
"Indian Political Thought":("9","Indian Political Thought : Dharamshastra, Arthashastra and Buddhist traditions; Sir Syed Ahmed Khan, Sri Aurobindo, M.K. Gandhi, B.R. Ambedkar, M.N. Roy."),
"Western Political Thought":("10","Western Political Thought: Plato, Aristotle, Machiavelli, Hobbes, Locke, John S. Mill, Marx, Gramsci, Hannah Arendt."),
"Indian Nationalism":("1","Indian Nationalism:\n(a) Political Strategies of India\u2019s Freedom Struggle: Constitutionalism to mass Satyagraha, Non-cooperation, Civil Disobedience; Militant and revolutionary movements, Peasant and workers\u2019 movements.\n(b) Perspectives on Indian National Movement: Liberal, Socialist and Marxist; Radical humanist and Dalit."),
"Making of the Indian Constitution":("2","Making of the Indian Constitution: Legacies of the British rule; different social and political perspectives."),
"Salient Features of the Constitution":("3","Salient Features of the Indian Constitution: The Preamble, Fundamental Rights and Duties, Directive Principles; Parliamentary System and Amendment Procedures; Judicial Review and Basic Structure doctrine."),
"Principal Organs of Union & State Government":("4","(a) Principal Organs of the Union Government: Envisaged role and actual working of the Executive, Legislature and Supreme Court.\n(b) Principal Organs of the State Government: Envisaged role and actual working of the Executive, Legislature and High Courts."),
"Grassroots Democracy":("5","Grassroots Democracy: Panchayati Raj and Municipal Government; significance of 73rd and 74th Amendments; Grassroot movements."),
"Statutory Institutions & Commissions":("6","Statutory Institutions/Commissions: Election Commission, Comptroller and Auditor General, Finance Commission, Union Public Service Commission, National Commission for Scheduled Castes, National Commission for Scheduled Tribes, National Commission for Women; National Human Rights Commission, National Commission for Minorities, National Backward Classes Commission."),
"Federalism":("7","Federalism: Constitutional provisions; changing nature of centre-state relations; integrationist tendencies and regional aspirations; inter-state disputes."),
"Planning & Economic Development":("8","Planning and Economic Development : Nehruvian and Gandhian perspectives; role of planning and public sector; Green Revolution, land reforms and agrarian relations; liberalilzation and economic reforms."),
"Caste, Religion & Ethnicity in Politics":("9","Caste, Religion and Ethnicity in Indian Politics."),
"Party System & Electoral Behaviour":("10","Party System: National and regional political parties, ideological and social bases of parties; patterns of coalition politics; Pressure groups, trends in electoral behaviour; changing socio- economic profile of Legislators."),
"Social Movements":("11","Social Movements: Civil liberties and human rights movements; women\u2019s movements; environmentalist movements.")},
'PSIR2':{
"Comparative Politics":("1","Comparative Politics: Nature and major approaches; political economy and political sociology perspectives; limitations of the comparative method."),
"State in Comparative Perspective":("2","State in comparative perspective: Characteristics and changing nature of the State in capitalist and socialist economies, and, advanced industrial and developing societies."),
"Politics of Representation & Participation":("3","Politics of Representation and Participation: Political parties, pressure groups and social movements in advanced industrial and developing societies."),
"Globalisation":("4","Globalisation: Responses from developed and developing societies."),
"Approaches to the Study of IR":("5","Approaches to the Study of International Relations: Idealist, Realist, Marxist, Functionalist and Systems theory."),
"Key Concepts in IR":("6","Key concepts in International Relations: National interest, Security and power; Balance of power and deterrence; Transnational actors and collective security; World capitalist economy and globalisation."),
"Changing International Political Order":("7","Changing International Political Order:\n(a) Rise of super powers; strategic and ideological Bipolarity, arms race and Cold War; nuclear threat;\n(b) Non-aligned movement: Aims and achievements;\n(c) Collapse of the Soviet Union; Unipolarity and American hegemony; relevance of non-alignment in the contemporary world."),
"Evolution of the International Economic System":("8","Evolution of the International Economic System: From Brettonwoods to WTO; Socialist economies and the CMEA (Council for Mutual Economic Assistance); Third World demand for new international economic order; Globalisation of the world economy."),
"United Nations":("9","United Nations: Envisaged role and actual record; specialized UN agencies-aims and functioning; need for UN reforms."),
"Regionalisation of World Politics":("10","Regionalisation of World Politics: EU, ASEAN, APEC, SAARC, NAFTA."),
"Contemporary Global Concerns":("11","Contemporary Global Concerns: Democracy, human rights, environment, gender justice, terrorism, nuclear proliferation."),
"Indian Foreign Policy":("1","Indian Foreign Policy: Determinants of foreign policy; institutions of policy-making; continuity and change."),
"India & the Non-Alignment Movement":("2","India\u2019s Contribution to the Non-Alignment Movement: Different phases; current role."),
"India & South Asia":("3","India and South Asia:\n(a) Regional Co-operation: SAARC \u2013 past performance and future prospects.\n(b) South Asia as a Free Trade Area.\n(c) India\u2019s \u201cLook East\u201d policy.\n(d) Impediments to regional co-operation: river water disputes; illegal cross-border migration; ethnic conflicts and insurgencies; border disputes."),
"India & the Global South":("4","India and the Global South: Relations with Africa and Latin America; leadership role in the demand for NIEO and WTO negotiations."),
"India & Global Centres of Power":("5","India and the Global Centres of Power: USA, EU, Japan, China and Russia."),
"India & the UN System":("6","India and the UN System: Role in UN Peace-keeping; demand for Permanent Seat in the Security Council."),
"India & the Nuclear Question":("7","India and the Nuclear Question: Changing perceptions and policy."),
"Recent Developments in Indian Foreign Policy":("8","Recent developments in Indian Foreign policy: India\u2019s position on the recent crisis in Afghanistan, Iraq and West Asia, growing relations with US and Israel; vision of a new world order.")}}
for k,m in VERB.items():
    for sub,units in (GS if k in GS else PS)[k]['subjects']:
        for u in units: u['syllabus']=m[u['title']]; u['ref']=''
for k,m in PV.items():
    for sub,units in PS[k]['subjects']:
        for u in units:
            n,t=m[u['title']]; u['syllabus']=t; u['ref']=f"Official item {n} ({sub})"
for src in (GS,PS):
    for k in src: src[k]['intro']=INTRO[k]
out={}
for src in (GS,PS):
    for k,v in src.items():
        uid=0; subs=[]
        for sname,units in v['subjects']:
            for u in units:
                uid+=1; u['id']=f"{k}-U{uid:02d}"
            subs.append(dict(name=sname,units=units))
        out[k]=dict(title=v['title'],intro=v['intro'],theme=v['theme'],group='Optional' if k.startswith('PSIR') else 'Mains GS',subjects=subs)
# Essay: the official syllabus is one line, so its "units" are the recurring themes of the topics UPSC sets.
# Ids ESSAY-U01..U10 are used by tools/add_optional_papers.py (tools/optional_papers/essay.json).
def E(title, text, kw): return U(title, text, [title], kw)
out['ESSAY'] = dict(title="Essay", group='Mains GS', theme="Essay (two essays, one from each section; 125 marks each)",
  intro="Essay: Candidates may be required to write essays on multiple topics. They will be expected to keep closely to the subject of the essay, to arrange their ideas in orderly fashion, and to write concisely. Credit will be given for effective and exact expression.",
  subjects=[dict(name=n, units=us) for n, us in [
   ("Philosophical & abstract", [
    E("Life, Self & Happiness", "Aphorisms on life, success, adversity, happiness, journey vs destination, the self and perception.", ["life", "happiness", "success", "self"]),
    E("Ethics, Values & Character", "Values, morality, truth, greed and contentment, power and character, choices and decisions.", ["values", "morality", "truth", "character"]),
    E("Knowledge, Education, Science & Creativity", "Education, wisdom, thinking, doubt and science, research, ideas, creativity and imagination.", ["education", "knowledge", "thinking", "science", "creativity"])]),
   ("Society & polity", [
    E("Society, Gender & Social Justice", "Women and patriarchy, gender roles, social justice, health and education as development, individual vs society.", ["women", "gender", "patriarchy", "social justice"]),
    E("Polity, Governance & Leadership", "Federalism, democracy and media, policy-making, decision-making, leadership and best practices.", ["federalism", "governance", "leadership", "decision"])]),
   ("Economy, environment & technology", [
    E("Economy & Development", "Growth, jobs, poverty and inequality, farming, innovation, the digital economy.", ["economy", "growth", "jobs", "poverty", "farming"]),
    E("Environment & Nature", "Forests, climate change, natural laws and humanity's relationship with nature.", ["forests", "nature", "climate"]),
    E("Technology, Media & the Digital World", "Internet, social media, artificial intelligence and technology's effect on the self and society.", ["technology", "social media", "internet", "ai"])]),
   ("World, history & culture", [
    E("International Relations, War & Peace", "Non-alignment, border disputes, war and conflict, technology in IR.", ["war", "border", "non-alignment", "international"]),
    E("History, Culture & Civilisation", "History, the past, culture and civilisation, poets and literature, South Asian plural identities.", ["history", "culture", "civilization", "past"])])]])
for i, u in enumerate([u for s in out['ESSAY']['subjects'] for u in s['units']], 1): u['id'] = f"ESSAY-U{i:02d}"; u['ref'] = ''
# verify every PYQ section is mapped exactly once for GS papers
for k in ('GS1','GS2','GS3','GS4'):
    data=json.load(open(f'../data/{k.lower()}.json')); secs=collections.Counter(q['section'] for q in data)
    mapped=collections.Counter(s for sub in out[k]['subjects'] for u in sub['units'] for s in u['sections'])
    assert set(secs)==set(mapped) and max(mapped.values())==1,(k,set(secs)^set(mapped))
    print(k,'units',sum(len(s['units']) for s in out[k]['subjects']),'sections ok')
for k in ('PSIR1','PSIR2'): print(k,'units',sum(len(s['units']) for s in out[k]['subjects']))
json.dump(out,open('../data/syllabus.json','w'),ensure_ascii=False,indent=1)
