
(function(){
'use strict';
/* ====================== DADOS COLETADOS NA PLATAFORMA (dez/2026) ====================== */
const BASE = 'https://dashboard.bssm.net/student_binders';
const BINDERS = {1:3783, 2:14030, 3:19645};
const SEM_NAME = {1:'Semestre Um · ago–dez 2025', 2:'Semestre Dois · fev–jun 2026', 3:'Semestre Três · ago–dez 2026'};

const L=(sem,b,c,wk,title,by,secs,start,fmt,extra)=>Object.assign({sem,b,c,wk,title,by,secs,start,fmt},extra||{});
const LESSONS=[
L(1,3783,113264,1,'Crenças Fundamentais','Bill Johnson',2829,'2025-08-18','A'),
L(1,3783,113260,2,'Como Liderar um Pequeno Grupo','Libby Gordon',2740,'2025-08-22','L'),
L(1,3783,113262,2,'O Amor do Pai','Mark Brookes',4126,'2025-08-22','A'),
L(1,3783,113276,2,'Andando, Saltando e Louvando a Deus','Kris Vallotton',4828,'2025-08-22','A'),
L(1,3783,113265,3,'A Bíblia é Completamente Verdadeira e a Confiável Palavra de Deus','Dann Farrelly',3283,'2025-08-29','A'),
L(1,3783,113268,4,'Identidade e Amor','Chris Gore',3256,'2025-09-05','A'),
L(1,3783,113270,5,'Introdução ao Profético · Parte Um','Kris Vallotton',4827,'2025-09-12','L'),
L(1,3783,113269,6,'Fundamentos do Reino · A Salvação é Integral','Leslie Crandall',3368,'2025-09-19','A'),
L(1,3783,113267,7,'Introdução ao Profético · Parte Dois','Kris Vallotton',4445,'2025-09-26','L'),
L(1,3783,113272,8,'Aliança e o Processo de Pertencimento','Kris Vallotton',4040,'2025-10-03','A'),
L(1,3783,113275,8,'Aumentando sua Capacidade','Bill Johnson',3739,'2025-10-03','A'),
L(1,3783,113274,9,'Fundamentos do Reino · Evangelismo e Discipulado','Tom Crandall',3180,'2025-10-10','A'),
L(1,3783,113297,10,'Cura é Central no Evangelho','Chuck Parry',3326,'2025-10-17','A'),
L(1,3783,113277,10,'O Amor que Vence','Kris Vallotton',3947,'2025-10-17','A'),
L(1,3783,113271,11,'Amor que Quebra a Vergonha','Abi Stumvoll',3899,'2025-10-24','A'),
L(1,3783,113289,12,'Comunicação Corajosa · Parte Um','Dann Farrelly',4390,'2025-10-31','A'),
L(1,3783,113278,12,'Fundamentos do Reino · Verdade é a Realidade de Deus','Dann Farrelly',5655,'2025-10-31','A'),
L(1,3783,113284,13,'O Poder da Mente Renovada','Bill Johnson',2834,'2025-11-07','A'),
L(1,3783,113279,14,'Comunicação Corajosa · Parte Dois','Dann Farrelly',3246,'2025-11-14','A'),
L(1,3783,113280,14,'Fundamentos do Reino · Definindo o Indefinível','Dann Farrelly',4504,'2025-11-14','A'),
L(1,3783,113283,16,'Vigie e Ore','Bill Johnson',4163,'2025-11-28','A'),
L(2,14030,284676,1,'Adoração que Abre Caminhos','Bill Johnson',3453,'2026-02-02','A'),
L(2,14030,284728,1,'Introdução ao Profético · Parte Três','Ben Armstrong',2461,'2026-02-02','L'),
L(2,14030,284658,2,'Fundamentos do Reino · A Divindade e Humanidade de Cristo','Rich Schmidt',3374,'2026-02-06','A'),
L(2,14030,284696,2,'Introdução ao Profético · Parte Quatro','Kris Vallotton',4879,'2026-02-06','L'),
L(2,14030,284687,3,'Fundamentos da Vida · Parte Um','',2597,'2026-02-13','L'),
L(2,14030,284677,3,'Treinamento para Ministração · Parte Um','',3696,'2026-02-13','L'),
L(2,14030,284697,4,'Treinamento para Ministração · Parte Dois','',3798,'2026-02-20','L'),
L(2,14030,284659,5,'Fundamentos da Vida · Parte Dois','',2818,'2026-02-27','L'),
L(2,14030,284668,5,'Fundamentos do Reino · Santo Papai','Dann Farrelly',3962,'2026-02-27','A'),
L(2,14030,284675,6,'Chaves Práticas para Pregar o Evangelho','Chris Overstreet',3493,'2026-03-06','A'),
L(2,14030,284684,7,'Fundamentos da Vida · Parte Três','',2849,'2026-03-13','L'),
L(2,14030,284661,7,'Plano para a Pureza','Kris Vallotton',5119,'2026-03-13','A',{note:'Vídeo na atividade (Dever de Casa) e oração final de 2 min na aba Lições'}),
L(2,14030,284741,8,'Fundamentos do Reino · Espírito Santo: A Pessoa e o Fruto','Leslie Crandall',3514,'2026-03-20','A'),
L(2,14030,284799,9,'Fundamentos da Vida · Parte Quatro','',2637,'2026-03-27','L'),
L(2,14030,284669,9,'Necessidades do Corpo, Alma e Espírito','Jason Vallotton',3501,'2026-03-27','A'),
L(2,14030,284667,11,'Fundamentos do Reino · Espírito Santo: Batismo e os Dons','Kalley Heiligenthal',2783,'2026-04-10','A'),
L(2,14030,284789,11,'Posicionando seu Coração para a Transformação','Bill Johnson',3958,'2026-04-10','A'),
L(2,14030,284666,12,'Fundamentos da Vida · Parte Cinco','',2663,'2026-04-17','L'),
L(2,14030,284690,13,'Fundamentos do Reino · Cura Divina e Sobrenatural','Chris Gore',3316,'2026-04-24','A'),
L(2,14030,284757,13,'Reconhecendo as Táticas do Inimigo','Bill Johnson',3864,'2026-04-24','A'),
L(2,14030,284708,14,'Uma Vida Modelada em Cristo','Bill Johnson',4216,'2026-05-01','A'),
L(2,14030,284718,15,'Deus é Bom','Bill Johnson',4550,'2026-05-08','A'),
L(3,19645,381505,1,'Gratidão e o Coração','Bill Johnson',3151,'2026-08-17','A'),
L(3,19645,388262,2,'Responsabilidades de Pessoas Poderosas','Danny Silk',3927,'2026-08-21','A'),
L(3,19645,388268,2,'Fundamentos do Sobrenatural · Parte Um','',2751,'2026-08-21','L'),
L(3,19645,390162,3,'Fundamentos do Reino · Santificação por meio da Transformação','Rich Schmidt',3386,'2026-08-28','A'),
L(3,19645,411560,4,'Liberando a Paz','Bill Johnson',3246,'2026-09-04','A'),
L(3,19645,411598,4,'Fundamentos do Sobrenatural · Parte Dois','',2834,'2026-09-04','L'),
L(3,19645,411592,5,'Jesus, o Fundador do Movimento de Libertação das Mulheres','Kris Vallotton',3285,'2026-09-11','A'),
L(3,19645,411594,6,'Empoderando as Mulheres · Parte Um','Kris Vallotton',4845,'2026-09-18','A'),
L(3,19645,411575,6,'Fundamentos do Sobrenatural · Parte Três','',2888,'2026-09-18','L'),
L(3,19645,411564,7,'Fundamentos do Reino · O Céu e a Terra','Dann Farrelly',2924,'2026-09-25','A'),
L(3,19645,411579,8,'Empoderando as Mulheres · Parte Dois','Kris Vallotton',3827,'2026-10-02','A'),
L(3,19645,411585,8,'Fundamentos do Sobrenatural · Parte Quatro','',3349,'2026-10-02','L'),
L(3,19645,411568,9,'Fundamentos do Reino · Julgamento e o Inferno','Dann Farrelly',4451,'2026-10-09','A'),
L(3,19645,411570,10,'Papéis do Homem na Sociedade','Kris Vallotton',4819,'2026-10-16','A'),
L(3,19645,411574,10,'Fundamentos do Sobrenatural · Parte Cinco','',3194,'2026-10-16','A'),
L(3,19645,411571,11,'Mentalidade Vitoriosa','Steve Backlund',2374,'2026-10-23','A'),
L(3,19645,411580,12,'Identificando os Pensamentos que Vêm do Inimigo','Bill Johnson',3451,'2026-10-30','A'),
L(3,19645,411583,12,'Fundamentos do Reino · O Retorno do Senhor','Dann Farrelly',2167,'2026-10-30','A'),
L(3,19645,411603,13,'Mais do que seus Dons','Bill Johnson',4166,'2026-11-06','A'),
L(3,19645,411584,14,'Transformação por meio de Processos','Bill Johnson',3040,'2026-11-13','A'),
L(3,19645,411613,16,'Cuidando da Unção','Bill Johnson',3739,'2026-11-27','A',{dup:113275}),
];

const P=(sem,id,date,secs,who,extra)=>Object.assign({sem,b:BINDERS[sem],id,date,secs,who:who||''},extra||{});
const PAPOS=[
P(1,7857,'2025-08-19',4550,'Abertura do semestre'),P(1,7841,'2025-08-26',5355),P(1,7842,'2025-09-02',3599),P(1,7843,'2025-09-09',3971),
P(1,7844,'2025-09-16',4224),P(1,7846,'2025-09-30',3645,'Dann Farrelly'),P(1,7848,'2025-10-14',4007),P(1,7849,'2025-10-21',3858,'Ben Armstrong, parte 1',{series:'Papo de Mesa · Ben Armstrong',part:1}),
P(1,7850,'2025-10-28',3781,'Ben Armstrong, parte 2',{series:'Papo de Mesa · Ben Armstrong',part:2}),P(1,7851,'2025-11-04',3983,'Danny Silk'),P(1,7852,'2025-11-11',3824),P(1,7853,'2025-11-18',3682,'Havilah Cunnington'),
P(1,7855,'2025-12-02',3816),P(1,7856,'2025-12-09',3550,'1º e 2º ano'),
P(2,16083,'2026-02-03',4342,'Abertura S2 e S3'),P(2,16084,'2026-02-10',4016),P(2,16085,'2026-02-17',3889),P(2,16086,'2026-02-24',3540,'Leslie Crandall'),
P(2,16087,'2026-03-03',3575,'Kathy'),P(2,16088,'2026-03-10',4029,'Paula Romez'),P(2,16089,'2026-03-17',3765,'Dawna De Silva'),P(2,16091,'2026-03-31',4074,'Francesco Sideli'),
P(2,16093,'2026-04-14',4233,'Paula Romez'),P(2,16094,'2026-04-21',3699,'Laurie Ann'),P(2,16095,'2026-04-28',4500),P(2,16096,'2026-05-05',4522,'Yan Mattos e Konrad Janzen'),
P(2,16097,'2026-05-12',4116,'Gisah Janzen'),P(2,16098,'2026-05-19',5867,'Randy Clark 2026, noite 1'),
P(3,22232,'2026-08-18',4132,'Abertura S2 e S3'),P(3,22215,'2026-08-25',3629,'Jason Vallotton'),P(3,22216,'2026-09-01',3802,'Tom Crandall'),P(3,22217,'2026-09-08',4175),
P(3,22218,'2026-09-15',4780,'Kris Vallotton'),P(3,22219,'2026-09-22',3430,'Leslie Crandall'),P(3,22220,'2026-09-29',3393,'Kathy Vallotton'),P(3,22222,'2026-10-13',3588),
P(3,22223,'2026-10-20',4037),P(3,22224,'2026-10-27',3787,'John Taylor'),P(3,22225,'2026-11-03',4378,'Paula Romez'),P(3,22226,'2026-11-10',3958,'Dilon Nuss'),
P(3,22227,'2026-11-17',3620,'Havilah Cunnington'),P(3,22229,'2026-12-01',3930,'Yan Mattos'),
];

const S=(sem,id,date,secs,note,extra)=>Object.assign({sem,b:BINDERS[sem],id,date,secs,note:note||''},extra||{});
const SPS=[
S(1,7823,'2025-08-20',11773),S(1,7824,'2025-08-27',10945),S(1,7825,'2025-09-03',11535),S(1,7826,'2025-09-10',10855),
S(1,7827,'2025-09-17',11427,'com o 2º ano'),S(1,7828,'2025-09-24',10488,'1º e 2º ano'),S(1,7829,'2025-10-01',9751),S(1,7830,'2025-10-08',12071,'Semana de Imersão'),
S(1,7831,'2025-10-15',10742),S(1,7832,'2025-10-22',11201),S(1,7833,'2025-10-29',11029),S(1,7834,'2025-11-05',11186),
S(1,7835,'2025-11-12',10868),S(1,7836,'2025-11-19',10913,'1º e 2º ano'),S(1,7838,'2025-12-03',11111),S(1,7839,'2025-12-10',10496,'Natal, 1º e 2º ano'),
S(2,16066,'2026-02-04',10825),S(2,16067,'2026-02-11',11281),S(2,16068,'2026-02-18',6048,'1º e 2º ano'),S(2,16069,'2026-02-25',10918),
S(2,16070,'2026-03-04',14366),S(2,16071,'2026-03-11',8052),S(2,16072,'2026-03-18',10733,'Missões'),S(2,16073,'2026-03-25',3258,'Havilah Cunnington'),
S(2,16074,'2026-04-01',10959),S(2,16076,'2026-04-15',14458),S(2,16077,'2026-04-22',11740),S(2,16078,'2026-04-29',12433),
S(2,16079,'2026-05-06',7877,'Kris Vallotton, Gabe Valenzuela e Bill Johnson',{custom:[
  {ids:[16079,17423], secs:2340+2769, title:'Kris Vallotton e Gabe Valenzuela', note:'Partes 1/3 e 2/3 (dois vídeos na Agenda do dia)'},
  {ids:[17428], secs:2768, title:'Bill Johnson', note:'Parte 3/3'}]}),
S(2,16080,'2026-05-13',10669,'gravação do 2º ano'),S(2,16081,'2026-05-20',13334,'Randy Clark, RC26 sessão 7'),
S(3,22212,'2026-08-19',9364),S(3,22213,'2026-08-26',9235),S(3,22214,'2026-09-02',8745),S(3,22198,'2026-09-09',9595),
S(3,22199,'2026-09-16',8980),S(3,22200,'2026-09-23',11447),S(3,22201,'2026-09-30',15221),S(3,22202,'2026-10-07',11288),
S(3,22203,'2026-10-14',9899),S(3,22204,'2026-10-21',10258),S(3,22205,'2026-10-28',10866),S(3,22206,'2026-11-04',10007),
S(3,22207,'2026-11-11',10636),S(3,22208,'2026-11-18',9932),S(3,22210,'2026-12-02',10480),
];

const BOOKS=[
 {t:'Quando o Céu Invade a Terra', a:'Bill Johnson', ed:'Editora Vida', pages:240, sem:1, c:113343, tocLang:'pt',
  ch:['A vida cristã normal','A restauração da comissão','Arrependa-se para ver','Fé: ancorada no que não se vê','Orando para que o Céu venha à Terra','O Reino e o Espírito','A unção e o espírito do anticristo','Ensinando para um encontro','As obras do Pai','Impotência: desnecessária e insana','O alto custo do pequeno poder','Nossa dívida para com o mundo: um encontro com Deus','Nossa identidade neste mundo','Guerreando para invadir!','Como um reavivamento pode passar despercebido','Infiltrando-nos no sistema','O reavivamento atual']},
 {t:'Sentindo o Abraço do Pai', a:'Jack Frost', ed:'BV Books', pages:288, sem:1, c:113288, tocLang:'en', tail:'Conclusão e posfácio',
  ch:["My Encounter With Father's Embrace",'You Were Created for Love',"You Are Father God's Happy Thought",'The Prodigal Father','The Older Brother Syndrome','Dealing With Father Issues','Dealing With Mother Issues','Would You Rather Be Right or Have Relationship?','Walking in the Light','Abiding in Love','Walking in the Spirit','Restoring the Heart of the Family']},
 {t:'Os Caminhos Sobrenaturais da Realeza', a:'Kris Vallotton e Bill Johnson', ed:'BV Books', pages:272, sem:2, c:284710, tocLang:'en',
  ch:['The Plight of Pauperhood','Castle Tramps or Palace Princes','Dungeons and Dragons','A Royal Flush','Lizards in the Palace','Training for Reigning','Guess Who Is Coming to Dinner?','Superheroes in the Sanctuary','All the Way Down to the Top','Honor: The Yellow Brick Road','Royalty Is Dying to Be Together','Defending the Decrees of the King','The Dogs of Doom Stand at the Doors of Destiny',"His Majesty's Secret Service",'Passing the Baton','Building Strategic Alliances with Heavenly Allies','Preserving the Planet']},
 {t:'O Poder Sobrenatural do Perdão', a:'Kris e Jason Vallotton', ed:'Editora Vida', pages:200, sem:2, c:284713, tocLang:'en', intro:true,
  ch:['Head Over Heels','Hell Has Come to Breakfast','He Who Holds the Key','Justice Served','The Fruit of Hard Times','Unlocking the Inner Man','In the Comfort of Your Own Pain','The Supernatural Power of Forgiveness','True Love','Red Flags','Into Me You See','A New Standard','Love Suffers Long']},
 {t:'Guerra Espiritual', a:'Kris Vallotton', ed:'Sete Montes', pages:220, sem:2, c:284701, tocLang:'en',
  ch:['Fighting for Peace','Are You Living in a Haunted House?','Rules of Engagement','The Wilderness','The Flesh Is Weak','Treating Yourself Kindly','Serious Joy','The Armor of God','Casting Out Demons','Generational Curses','On-the-Job Training','For the Love of God']},
 {t:'Mantenha Seu Amor Aceso!', a:'Danny Silk', ed:'Editora Chara', pages:184, sem:3, c:411591, tocLang:'en',
  ch:['Powerful People, Powerful Relationships','Turn Your Love On','The Battle Between Fear and Love','Building Healthy Relationships','Communication: Exchanging the Truth Inside','The Trust Cycle','Communicating in Conflict','Levels of Intimacy','Guidelines for Setting Boundaries','Did You Learn to Love?']},
 {t:'Fortalecido no Senhor', a:'Bill Johnson', ed:'Editora Chara', pages:167, sem:3, c:411601, tocLang:'en', intro:true,
  ch:["The Secret to David's Promotion",'Staying Connected to Your Destiny','Disarming Hell Through Thanksgiving','The Personal Breakthrough Moment','Releasing the Hidden Things','Possessed by Promises','Keeping the Testimony','Controlling Your Environment','The Desperate Cry','Not on My Shift!']},
];

const BIBLE=[['Gênesis',50],['Êxodo',40],['Levítico',27],['Números',36],['Deuteronômio',34],['Josué',24],['Juízes',21],['Rute',4],['1 Samuel',31],['2 Samuel',24],['1 Reis',22],['2 Reis',25],['1 Crônicas',29],['2 Crônicas',36],['Esdras',10],['Neemias',13],['Ester',10],['Jó',42],['Salmos',150],['Provérbios',31],['Eclesiastes',12],['Cânticos',8],['Isaías',66],['Jeremias',52],['Lamentações',5],['Ezequiel',48],['Daniel',12],['Oseias',14],['Joel',3],['Amós',9],['Obadias',1],['Jonas',4],['Miqueias',7],['Naum',3],['Habacuque',3],['Sofonias',3],['Ageu',2],['Zacarias',14],['Malaquias',4],['Mateus',28],['Marcos',16],['Lucas',24],['João',21],['Atos',28],['Romanos',16],['1 Coríntios',16],['2 Coríntios',13],['Gálatas',6],['Efésios',6],['Filipenses',4],['Colossenses',4],['1 Tessalonicenses',5],['2 Tessalonicenses',3],['1 Timóteo',6],['2 Timóteo',4],['Tito',3],['Filemom',1],['Hebreus',13],['Tiago',5],['1 Pedro',5],['2 Pedro',3],['1 João',5],['2 João',1],['3 João',1],['Judas',1],['Apocalipse',22]];
const BIDX={}; BIBLE.forEach((b,i)=>BIDX[b[0]]=i);
const TOTAL_CH = BIBLE.reduce((a,b)=>a+b[1],0);
const ALREADY_READ = {'Mateus':[1,28],'Marcos':[1,16],'João':[1,21],'Lucas':[1,12]};

/* Plano de leitura da BSSM, exatamente como estava nas atividades semanais */
const BSSM_WEEKS={
 1:[['1','João 1–7'],['2','João 8–14'],['3','João 15–21'],['4','Romanos 1–11'],['5','Romanos 12–16 · 1 Coríntios 1–8'],['6','1 Coríntios 9–15 · 2 Coríntios 1–6'],['7','2 Coríntios 7–13 · Gálatas 1–4'],['8','Gálatas 5–6 · 1 e 2 Tessalonicenses · Filipenses 1–2'],['9','Filipenses 3–4 · Colossenses · Mateus 1–4'],['10','Mateus 5–11'],['11','Mateus 12–18'],['12','Mateus 19–25'],['13','Mateus 26–28 · Hebreus 1–8'],['14','Hebreus 9–13 · 1 Samuel 1–4'],['15','1 Samuel 4–10'],['16','1 Samuel 11–17'],['17–18','1 Samuel 18–31']],
 2:[['1','Atos 1–7'],['2','Atos 8–14'],['3','Atos 15–21'],['4','Atos 22–28'],['5','Êxodo 1–7'],['6','Êxodo 8–14'],['7','Êxodo 15–21'],['8','Êxodo 22–28'],['9','Êxodo 29–35'],['10','Êxodo 36–40 · Judas · Filemom'],['11','Provérbios 1–7'],['12','Provérbios 8–14'],['13','Provérbios 15–21'],['14','Provérbios 22–28'],['15','Provérbios 29–31 · Tiago 1–4'],['16','Tiago 5 · Lucas 1–6'],['17','Lucas 7–13']],
 3:[['1','Provérbios 20–26'],['2','Provérbios 27–31 · Tiago 1–2'],['3','Tiago 3–5 · Lucas 1–8'],['4','Lucas 9–22'],['5','Lucas 23–24 · 1 João 1–5 · 2 João'],['6','2 e 3 João · 1 Pedro 1–5'],['7','2 Pedro 1–3 · Tito 1–3 · Joel 1'],['8','Joel 2–3 · Gênesis 1–10'],['9','Gênesis 11–24'],['10','Gênesis 25–50'],['11','Isaías 1–12'],['12','Isaías 13–26'],['13','Isaías 27–38'],['14','Isaías 39–50'],['15','Isaías 51–66'],['16','Salmos 19, 23, 39, 110–115'],['17–18','Efésios · 1 Timóteo · 2 Timóteo']],
};
const PSALMS=[19,23,39,110,111,112,113,114,115];
const BSSM_SETS={
 1:[['João',1,21],['Romanos',1,16],['1 Coríntios',1,15],['2 Coríntios',1,13],['Gálatas',1,6],['1 Tessalonicenses',1,5],['2 Tessalonicenses',1,3],['Filipenses',1,4],['Colossenses',1,4],['Mateus',1,28],['Hebreus',1,13],['1 Samuel',1,31]],
 2:[['Atos',1,28],['Êxodo',1,40],['Judas',1,1],['Filemom',1,1],['Provérbios',1,31],['Tiago',1,5],['Lucas',1,13]],
 3:[['Provérbios',20,31],['Tiago',1,5],['Lucas',1,24],['1 João',1,5],['2 João',1,1],['3 João',1,1],['1 Pedro',1,5],['2 Pedro',1,3],['Tito',1,3],['Joel',1,3],['Gênesis',1,50],['Isaías',1,66],['Salmos',PSALMS],['Efésios',1,6],['1 Timóteo',1,6],['2 Timóteo',1,4]],
};
/* Trilha BSSM refeita: começa em Lucas 13 (continuação da leitura); depois a ordem da escola, sem Mateus e João; com 1 Coríntios 16 */
const TRACK_BSSM_SEGS=[['Lucas',13,24],['Romanos',1,16],['1 Coríntios',1,16],['2 Coríntios',1,13],['Gálatas',1,6],['1 Tessalonicenses',1,5],['2 Tessalonicenses',1,3],['Filipenses',1,4],['Colossenses',1,4],['Hebreus',1,13],['1 Samuel',1,31],
 ['Atos',1,28],['Êxodo',1,40],['Judas',1,1],['Filemom',1,1],['Provérbios',1,31],['Tiago',1,5],
 ['1 João',1,5],['2 João',1,1],['3 João',1,1],['1 Pedro',1,5],['2 Pedro',1,3],['Tito',1,3],['Joel',1,3],['Gênesis',1,50],['Isaías',1,66],['Salmos',PSALMS],['Efésios',1,6],['1 Timóteo',1,6],['2 Timóteo',1,4]];

/* Fora do plano (opcionais e ao vivo) */
const EXTRAS={
 optCourses:[
  {sem:1,c:113290,t:'Amando a Palavra (opcional)',n:7,mins:[61,57,60,47,48,46,48],who:'Jared Neusch, Rich Schmidt e Dann Farrelly (Como Explorar a Bíblia, 5 sessões)'},
  {sem:2,c:284742,t:'O Céu em Mim (opcional)',n:6,mins:[66,72,61,71,67,50],who:'Eric Johnson, Kris Vallotton, Steve Backlund, Libby Gordon e Joaquin Evans'},
  {sem:3,c:411587,t:'Envio (opcional)',n:6,mins:[50,70,46,58,62,72],who:'Kris Vallotton, Dann Farrelly, Eric Johnson e Paul Manwaring'}],
 special:[
  {sem:1,id:10612,date:'2025-09-23',t:'Sessão Especial · Corey Russell',secs:7378},
  {sem:1,id:12051,date:'2025-10-20',t:'Sessão Especial · Steffany Gretzinger',secs:7900},
  {sem:1,id:13789,date:'2025-12-08',t:'Sessão Especial · David Hogan',secs:10830},
  {sem:2,id:17163,date:'2026-04-16',t:'One King (opcional)',secs:7638},
  {sem:3,id:25698,date:'2026-09-28',t:'Sessão Especial',secs:5029},
  {sem:3,id:26200,date:'2026-10-08',t:'Semana de Imersão · sessão',secs:5825}],
 communities:{1:31,2:19,3:30},
};

/* Gravações que não são aula regular do 1º ano: a pessoa decide se ficam no plano */
const OPTIONAL=[
 {kind:'papo', id:7857, why:'abertura do Semestre Um'},
 {kind:'papo', id:16083, why:'abertura dos Semestres Dois e Três'},
 {kind:'papo', id:22232, why:'abertura dos Semestres Dois e Três'},
 {kind:'papo', id:16098, why:'conferência Randy Clark 2026, noite 1'},
 {kind:'sp', id:16081, why:'conferência Randy Clark, sessão 7'},
];
const PAGES_PER_DAY=8;
/* Ordem de leitura escolhida: Fortalecido no Senhor, O Poder Sobrenatural do Perdão e depois os demais na ordem dos semestres */
const BOOK_ORDER=[6,3,0,1,2,4,5];

/* ====================== UTILITÁRIOS ====================== */
const MONTHS=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const MON=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const DOW=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const DEFAULT_START='2026-12-14', DEFAULT_END='2027-07-14';
const HOLIDAYS={'12-25':'Natal','01-01':'Ano-novo'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const parse=s=>{const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d,12);};
const isoOf=dt=>dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');
const addDays=(dt,n)=>{const x=new Date(dt); x.setDate(x.getDate()+n); return x;};
const dshort=s=>{const d=typeof s==='string'?parse(s):s; return d.getDate()+' '+MON[d.getMonth()];};
const dlong=s=>{const d=typeof s==='string'?parse(s):s; return d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear();};
function dur(secs){const m=Math.round(secs/60); if(m<60) return m+' min'; const h=Math.floor(m/60), r=m%60; return h+'h'+(r?String(r).padStart(2,'0'):'');}
function hours(secs){return (secs/3600).toLocaleString('pt-BR',{maximumFractionDigits:1, minimumFractionDigits:1})+' h';}
function stamp(secs){const m=Math.round(secs/60); const h=Math.floor(m/60), r=m%60; return h+':'+String(r).padStart(2,'0');}
const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
const lessonHref=l=>`${BASE}/${l.b}/course_registrations/${l.c}/${l.fmt==='L'?'lessons':'homeworks'}`;
const eventHref=(b,id)=>`${BASE}/${b}/events/${id}`;

/* ====================== BLOCOS DE VÍDEO ====================== */
const WORSHIP=3600, SKIP_FROM=7800, MIN_SPLIT=80*60, PAPO_MIN=95*60;
/* Aulas divididas em partes (Parte Um, Dois...) formam uma série vista em dias seguidos */
const PARTWORD={'Um':1,'Dois':2,'Três':3,'Quatro':4,'Cinco':5};
LESSONS.forEach(l=>{ const m=l.title.match(/^(.*) · Parte (Um|Dois|Três|Quatro|Cinco)$/); if(m){ l.series=m[1]; l.part=PARTWORD[m[2]]; } });
const SERIES_SIZE={}; LESSONS.forEach(l=>{ if(l.series&&!l.dup) SERIES_SIZE[l.series]=(SERIES_SIZE[l.series]||0)+1; }); PAPOS.forEach(p=>{ if(p.series) SERIES_SIZE[p.series]=(SERIES_SIZE[p.series]||0)+1; });
function spPlan(s, X, ov){ X=X||(PLAN?PLAN.X:MIN_SPLIT); ov=ov||(PLAN?PLAN.ov:{});
  if(s.custom) return {skip:0, eff:s.secs, parts:s.secs<=X?1:s.custom.length};
  const skip=s.secs>=SKIP_FROM?WORSHIP:0; const eff=s.secs-skip; return {skip, eff, parts:ov[s.id]||Math.ceil(eff/X)}; }
/* X = duração máxima de cada parte de uma gravação longa; o plano escolhe o menor X que cabe no período */
function makeBlocks(X, ov){
  ov=ov||{}; const out=[];
  LESSONS.forEach(l=>{ if(l.dup) return; const ser=l.series?'Série em sequência: parte '+l.part+' de '+SERIES_SIZE[l.series]+' · ':'';
    out.push({id:'v:L:'+l.c, kind:'aula', date:l.start, sem:l.sem, secs:l.secs, series:l.series, part:l.part,
    title:l.title, by:l.by, src:'S'+l.sem+' · semana '+l.wk,
    note:ser+(l.note || (l.fmt==='L'?'Vídeo na aba Lições do módulo':'Vídeo dentro da atividade, na aba Dever de Casa')), href:lessonHref(l)}); });
  const papoMax=Math.max(X,PAPO_MIN);
  PAPOS.forEach(p=>{ if(state.skip[p.id]) return; const n=Math.ceil(p.secs/papoMax), len=p.secs/n; for(let i=0;i<n;i++) out.push({id:'v:PM:'+p.id+':'+(i+1), kind:'papo', date:p.date, sem:p.sem, secs:len, series:p.series, part:p.part,
    title:'Papo de Mesa'+(p.who?' · '+p.who:''), src:'S'+p.sem+' · '+dlong(p.date),
    note:(p.series?'Em sequência: parte '+p.part+' de '+SERIES_SIZE[p.series]+' · ':'')+(n>1?('Parte '+(i+1)+' de '+n+' · de '+stamp(i*len)+' até '+(i===n-1?'o fim':stamp((i+1)*len))):'Replay na Agenda'), href:eventHref(p.b,p.id)}); });
  SPS.forEach(s=>{ if(state.skip[s.id]) return; const {skip,eff,parts}=spPlan(s,X,ov);
    if(s.custom){
      if(parts===1) out.push({id:'v:SP:'+s.id+':1', kind:'sp', date:s.date, sem:s.sem, secs:s.secs, title:'Sessão Principal · '+s.note, src:'S'+s.sem+' · '+dlong(s.date), note:'Três vídeos na Agenda do dia (partes 1/3, 2/3 e 3/3)', href:eventHref(s.b,s.id)});
      else s.custom.forEach((c,i)=>out.push({id:'v:SP:'+s.id+':'+(i+1), kind:'sp', date:s.date, sem:s.sem, secs:c.secs, title:'Sessão Principal · '+c.title, src:'S'+s.sem+' · '+dlong(s.date), note:c.note, href:eventHref(s.b,c.ids[0])}));
      return; }
    const len=eff/parts;
    for(let i=0;i<parts;i++){ const from=skip+i*len, to=skip+(i+1)*len;
      out.push({id:'v:SP:'+s.id+':'+(i+1), kind:'sp', date:s.date, sem:s.sem, secs:len,
        title:'Sessão Principal'+(s.note?' · '+s.note:''), src:'S'+s.sem+' · '+dlong(s.date),
        note:(parts>1?'Parte '+(i+1)+' de '+parts+' · ':'Sessão inteira · ')+'assista de '+stamp(from)+' até '+(i===parts-1?'o fim ('+stamp(s.secs)+')':stamp(to))+(skip&&i===0?' · pule a 1ª hora de louvor':''),
        href:eventHref(s.b,s.id)}); }
  });
  const ord={aula:0,papo:1,sp:2};
  out.sort((a,b)=> a.date<b.date?-1: a.date>b.date?1: ord[a.kind]-ord[b.kind]);
  // todas as partes de uma série logo depois da primeira
  const groups={}; out.forEach(b=>{ if(b.series) (groups[b.series]=groups[b.series]||[]).push(b); });
  Object.values(groups).forEach(g=>g.sort((a,b)=>a.part-b.part));
  const placed=new Set(), res=[];
  out.forEach(b=>{ if(!b.series){ res.push(b); return; } if(placed.has(b.series)) return; placed.add(b.series); res.push(...groups[b.series]); });
  return res;
}

/* ====================== BÍBLIA ====================== */
function expand(segs){ const out=[]; segs.forEach(([name,a,b])=>{ const i=BIDX[name]; if(Array.isArray(a)) a.forEach(c=>out.push([i,c])); else for(let c=a;c<=b;c++) out.push([i,c]); }); return out; }
const TRACK_BSSM=expand(TRACK_BSSM_SEGS);
const TRACK_FULL=(()=>{ const out=expand([['Lucas',13,24]]); BIBLE.forEach(([name,n],i)=>{ if(name==='Lucas') return; const r=ALREADY_READ[name]; for(let c=1;c<=n;c++){ if(r && c>=r[0] && c<=r[1]) continue; out.push([i,c]); } }); return out; })();
function fmtRefs(refs){ const groups=[]; refs.forEach(([b,c])=>{ const g=groups[groups.length-1]; if(g&&g.b===b) g.c.push(c); else groups.push({b,c:[c]}); });
  return groups.map(g=>{ const runs=[]; g.c.forEach(c=>{ const r=runs[runs.length-1]; if(r&&c===r[1]+1) r[1]=c; else runs.push([c,c]); });
    return BIBLE[g.b][0]+' '+runs.map(r=>r[0]===r[1]?r[0]:r[0]+'–'+r[1]).join(', '); }).join(' · '); }
function newBooks(refs, prev){ const out=[]; let last=prev; refs.forEach(([b])=>{ if(b!==last) out.push(BIBLE[b][0]); last=b; }); return out; }
const perDay=n=>(n/(PLAN?PLAN.study.length:1)).toLocaleString('pt-BR',{maximumFractionDigits:1});
const ytSearch=book=>'https://www.youtube.com/results?search_query='+encodeURIComponent('BibleProject Português '+book);

/* ====================== MONTAGEM DO PLANO ====================== */
const todayISO=isoOf(new Date());
function largestRemainder(total, weights){ const W=weights.reduce((a,b)=>a+b,0)||1; const ideal=weights.map(w=>total*w/W); const q=ideal.map(Math.floor);
  let rem=total-q.reduce((a,b)=>a+b,0); ideal.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]).slice(0,rem).forEach(([,i])=>q[i]++); return q; }

/* Plano-base: distribui as gravações pelos dias de segunda a sábado entre as duas datas.
   Bíblia e livros não ficam presos a datas: são recalculados a partir do progresso (applyProgress). */
function buildPlan(startISO, endISO, track){
  const start=parse(startISO); let end=parse(endISO); if(!(end>start)) end=addDays(start,210);
  const months=[]; let cur=new Date(start); const stop=addDays(end,1);
  while(cur<stop){ const next=new Date(cur.getFullYear(),cur.getMonth()+1,1,12); const segEnd=next<stop?next:stop;
    const M={i:months.length, start:new Date(cur), end:segEnd, label:MONTHS[cur.getMonth()]+' '+cur.getFullYear(), days:[]};
    for(let x=new Date(cur); x<segEnd; x=addDays(x,1)){ const iso=isoOf(x), hol=x.getDay()!==0?HOLIDAYS[iso.slice(5)]:null;
      M.days.push({date:x, iso, dow:x.getDay(), month:M.i, holiday:hol||null, base:null, baseBlocks:[], view:[]}); }
    months.push(M); cur=segEnd; }
  const all=months.flatMap(M=>M.days); const byIso={}; all.forEach(d=>byIso[d.iso]=d);
  const study=all.filter(d=>d.dow!==0);
  const videoDays=study.filter(d=>!d.holiday);
  const sundays=all.filter(d=>d.dow===0);
  // uma gravação por dia: o menor tamanho de parte que cabe, deixando ~1 dia de respiro a cada 6 semanas
  const want=videoDays.length-Math.round(videoDays.length/35);
  let X=null, blocks=null;
  for(let x=MIN_SPLIT; x<=6*3600; x+=300){ const b=makeBlocks(x); if(b.length<=want){ X=x; blocks=b; break; } }
  if(!blocks){ X=6*3600; blocks=makeBlocks(X); }
  const ov={}; let extra=want-blocks.length;
  while(extra>0){ let best=null, bestLen=0; SPS.forEach(s=>{ if(s.custom||state.skip[s.id]) return; const sp=spPlan(s,X,ov); const len=sp.eff/sp.parts; if(len>bestLen){ bestLen=len; best=s; } });
    if(!best||bestLen<=50*60) break; ov[best.id]=spPlan(best,X,ov).parts+1; extra--; }
  blocks=makeBlocks(X, ov);
  const perMonth=months.map(M=>M.days.filter(d=>d.dow!==0&&!d.holiday).length);
  const quota=largestRemainder(blocks.length, perMonth);
  let bi=0, cum=0;
  const chain=b=>b?(b.series||(b.kind!=='aula'?b.id.split(':').slice(0,3).join(':'):null)):null;
  months.forEach((M,mi)=>{ M.days.forEach(d=>{ if(d.holiday) d.base='feriado'; });
    const sd=M.days.filter(d=>d.dow!==0&&!d.holiday); cum+=quota[mi];
    let q=mi===months.length-1?blocks.length-bi:Math.max(0,cum-bi);
    while(q>0 && q<sd.length && bi+q<blocks.length && chain(blocks[bi+q-1]) && chain(blocks[bi+q-1])===chain(blocks[bi+q])) q++;
    if(q<=sd.length){ sd.forEach((d,k)=>{ if(k<q){ d.base='video'; d.baseBlocks.push(blocks[bi++]); } else d.base='respiro'; }); }
    else { const cnt=sd.map(()=>1); let ex=q-sd.length; sd.forEach((d,k)=>{ if(ex>0&&d.dow===6){cnt[k]++; ex--;} }); let k=0; while(ex>0){cnt[k%sd.length]++; ex--; k++;}
      sd.forEach((d,k)=>{ d.base='video'; for(let c=0;c<cnt[k];c++) d.baseBlocks.push(blocks[bi++]); }); }
  });
  const baseDate={}; all.forEach(d=>d.baseBlocks.forEach(b=>{ if(b) baseDate[b.id]=d.iso; }));
  const refs=track==='full'?TRACK_FULL:TRACK_BSSM;
  return {months, all, byIso, study, sundays, start, end, startISO:isoOf(start), endISO:isoOf(end), blocks:blocks.filter(Boolean), X, ov, baseDate, refs, trackLen:refs.length};
}

/* ====================== PROGRESSO ADAPTATIVO ====================== */
const TOTAL_PAGES=sum(BOOKS,b=>b.pages);
const BOOK_OFFSET={}; (()=>{ let off=0; BOOK_ORDER.forEach(bk=>{ BOOK_OFFSET[bk]=off; off+=BOOKS[bk].pages; }); })();
function logTotal(key, upto){ let s=0; for(const [iso,l] of Object.entries(state.log)){ if(upto && iso>upto) continue; s+=(+(l&&l[key])||0); } return s; }
function addLog(iso, key, delta){ if(!delta) return; const l=state.log[iso]||(state.log[iso]={}); l[key]=(+l[key]||0)+delta; if(!l[key]) delete l[key]; if(!Object.keys(l).length) delete state.log[iso]; }

function applyProgress(p){
  const anchor=todayISO<p.startISO?p.startISO:todayISO;
  const live=todayISO>=p.startISO && todayISO<=p.endISO;
  p.anchor=anchor; p.live=live; p.pace={};
  p.all.forEach(d=>{ d.view=[]; });
  // ---------- gravações: nunca passam da data final ----------
  const doneDate=id=>{ const v=state.done[id]; if(!v) return null; return typeof v==='string'?v:(p.baseDate[id]||anchor); };
  const clampIso=iso=>iso<p.startISO?p.startISO:(iso>p.endISO?p.endISO:iso);
  const done=p.blocks.filter(b=>state.done[b.id]);
  done.forEach(b=>{ const real=doneDate(b.id); const day=p.byIso[clampIso(real)]; if(day) day.view.push({type:'video', block:b, done:true, planned:p.baseDate[b.id], real}); });
  const Q=p.blocks.filter(b=>!state.done[b.id]);
  const slots=p.study.filter(d=>d.iso>=anchor && d.base!=='feriado').map(d=>({d, cap:d.base==='video'?d.baseBlocks.length:0, base:d.base}));
  if(live && slots.length && slots[0].d.iso===todayISO){ const n=done.filter(b=>doneDate(b.id)===todayISO).length; slots[0].cap=Math.max(0,slots[0].cap-n); }
  let need=Q.length-sum(slots,s=>s.cap); const freed=new Set(); let usedRespiro=0, doubles=0;
  if(need>0){
    for(const s of slots){ if(need<=0) break; if(s.cap===0 && s.base==='respiro'){ s.cap=1; usedRespiro++; need--; } }
    let guard=0; while(need>0 && slots.length && guard<50){ const sats=slots.filter(s=>s.d.dow===6); const list=sats.length?sats:slots; for(const s of list){ if(need<=0) break; s.cap++; doubles++; need--; } guard++; }
  } else if(need<0){
    const vids=slots.filter(s=>s.cap>0); const k=Math.min(-need, vids.length);
    for(let i=0;i<k;i++){ const s=vids[Math.min(vids.length-1, Math.floor((i+0.5)*vids.length/k))]; s.cap--; freed.add(s.d.iso); }
  }
  let qi=0; slots.forEach(s=>{ for(let c=0;c<s.cap && qi<Q.length;c++){ const b=Q[qi++]; s.d.view.push({type:'video', block:b, done:false, planned:p.baseDate[b.id]}); } });
  p.vStatus={late:Q.filter(b=>p.baseDate[b.id]<anchor).length, ahead:done.filter(b=>p.baseDate[b.id]>anchor).length, usedRespiro, doubles, freed:freed.size, unplaced:Q.length-qi};
  p.study.forEach(d=>{ const hasVid=d.view.some(t=>t.type==='video');
    if(d.base==='feriado') d.view.unshift({type:'feriado', name:d.holiday});
    else if(!hasVid){ if(d.base==='respiro') d.view.push({type:'respiro'}); else if(freed.has(d.iso)) d.view.push({type:'livre'}); else if(d.iso<anchor) d.view.push({type:'vazio'}); else d.view.push({type:'respiro'}); } });
  // ---------- Bíblia e livros: ritmo recalculado até a data final ----------
  p.pace.ch=paceTrack(p,'ch',p.refs.length,p.study,'biblia');
  p.pace.pg=paceTrack(p,'pg',TOTAL_PAGES,state.sunday==='book'?p.all:p.study,'livro');
  p.sundays.forEach(d=>{ if(!d.view.length) d.view.push({type:'domingo', free:state.sunday!=='book'}); });
}
function paceTrack(p, key, total, days, type){
  const anchor=p.anchor;
  const P=Math.min(total, Math.max(0, logTotal(key)));
  const todayRead=p.live?(+((state.log[todayISO]||{})[key])||0):0;
  const P0=Math.max(0,P-todayRead);
  const pre=Math.max(0,logTotal(key, isoOf(addDays(p.start,-1))));
  // passado: o que foi registrado em cada dia
  let cumv=pre;
  p.all.forEach(d=>{ if(d.iso>=anchor) return; const v=+((state.log[d.iso]||{})[key])||0; if(v>0) d.view.push({type, mode:'log', from:Math.max(0,cumv), to:Math.min(total,cumv+v), iso:d.iso}); cumv+=v; });
  const fut=days.filter(d=>d.iso>=anchor);
  let ptr=P, rest=fut, todayTarget=null;
  if(p.live && fut.length && fut[0].iso===todayISO){
    const T0=Math.min(total, P0+Math.round((total-P0)/fut.length)); todayTarget=P<T0?T0-P:0;
    if(todayRead>0) fut[0].view.push({type, mode:'today-done', from:P0, to:P, iso:todayISO});
    if(P<T0) fut[0].view.push({type, mode:'task', from:P, to:T0, iso:todayISO, today:true});
    ptr=Math.max(P,T0); rest=fut.slice(1);
  } else if(p.live && todayRead>0){ const td=p.byIso[todayISO]; if(td) td.view.push({type, mode:'today-done', from:P0, to:P, iso:todayISO}); }
  const remaining=total-ptr;
  rest.forEach((d,k)=>{ const a=ptr+Math.round(remaining*k/rest.length), b=ptr+Math.round(remaining*(k+1)/rest.length); if(b>a) d.view.push({type, mode:'task', from:a, to:b, iso:d.iso}); });
  const lastDay=[...p.all].reverse().find(d=>d.view.some(t=>t.type===type&&t.mode==='task'));
  return {P, total, pre, todayTarget, avg:rest.length?remaining/rest.length:0, endIso:lastDay?lastDay.iso:null};
}
function bookSegments(from,to){ const segs=[]; BOOK_ORDER.forEach(bk=>{ const B=BOOKS[bk], off=BOOK_OFFSET[bk]; const a=Math.max(from,off), b=Math.min(to,off+B.pages); if(b>a) segs.push({B, bk, p1:a-off+1, p2:b-off, first:a===off, last:b===off+B.pages}); }); return segs; }
function currentBook(P){ for(const bk of BOOK_ORDER){ if(P<BOOK_OFFSET[bk]+BOOKS[bk].pages) return bk; } return BOOK_ORDER[BOOK_ORDER.length-1]; }

/* ====================== ESTADO E PERSISTÊNCIA ====================== */
const LS_KEY='bssm-revisao-1ano-v1';
const state={v:3, done:{}, log:{}, start:DEFAULT_START, end:DEFAULT_END, track:'bssm', skip:{7857:1,16083:1,22232:1}, sunday:'free'};
let PLAN=null;
const okDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s);
function applyState(o){ if(!o||typeof o!=='object') return;
  if(o.done&&typeof o.done==='object'){ state.done={}; Object.entries(o.done).forEach(([k,v])=>{ if(/^v:/.test(k)&&(v===1||okDate(v))) state.done[k]=v; }); }
  if(o.v===2||o.v===3){ if(okDate(o.start)) state.start=o.start; if(okDate(o.end)) state.end=o.end;
    if(o.skip&&typeof o.skip==='object'){ state.skip={}; OPTIONAL.forEach(x=>{ if(o.skip[x.id]) state.skip[x.id]=1; }); }
    if(o.sunday==='free'||o.sunday==='book') state.sunday=o.sunday; }
  if(o.v===3&&o.log&&typeof o.log==='object'){ state.log={}; Object.entries(o.log).forEach(([iso,l])=>{ if(!okDate(iso)||!l||typeof l!=='object') return; const e={}; ['pg','ch'].forEach(k=>{ const n=Math.round(+l[k]); if(n&&isFinite(n)) e[k]=n; }); if(Object.keys(e).length) state.log[iso]=e; }); }
  if(o.track==='bssm'||o.track==='full') state.track=o.track; }
function setSync(msg){ const el=document.getElementById('sync'); if(el) el.textContent=msg; }
/* Progresso: salvo na conta (db, privado de cada pessoa) e também neste navegador como reserva */
let dbRef=null, saving=false, again=false, saveTimer=null, settled=false, DL=null;
function saveLocal(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch(e){} }
function loadLocal(){ try{ const raw=localStorage.getItem(LS_KEY); if(raw) applyState(JSON.parse(raw)); }catch(e){} }
function persist(){ saveLocal(); if(!dbRef) return; clearTimeout(saveTimer); saveTimer=setTimeout(flush, 700); }
async function flush(){ if(!dbRef) return; if(saving){ again=true; return; } saving=true; setSync('Salvando…');
  try{ await dbRef.set(JSON.parse(JSON.stringify(state))); setSync('Progresso salvo na sua conta'); }
  catch(e){ setSync('Não deu para salvar na conta agora; o progresso ficou neste navegador'); }
  saving=false; if(again){ again=false; flush(); } }
async function connect(){
  const c=window.claude; if(!c||typeof c.use!=='function'){ setSync('Progresso salvo neste navegador'); return; }
  c.use('downloads').then(x=>{ DL=x; }).catch(()=>{});
  try{
    const [db,user]=await Promise.all([c.use('db'), c.use('user')]); if(!db||!user){ setSync('Progresso salvo neste navegador'); return; }
    const uid=await user.id(); if(!uid){ setSync('Progresso salvo neste navegador'); return; }
    const ref=db.doc('data/users/'+uid+'/progress');
    const timer=setTimeout(()=>{ if(!settled) setSync('Ainda conectando à sua conta; o progresso fica neste navegador por enquanto'); },10000);
    ref.onSnapshot(snap=>{
      if(snap.metadata.hasPendingWrites) return;
      if(!settled && !snap.metadata.fromCache){ settled=true; clearTimeout(timer); dbRef=ref;
        if(snap.exists){ const server=snap.data(); const localDone=Object.assign({},state.done), localLog=JSON.parse(JSON.stringify(state.log));
          applyState(server); state.done=Object.assign({},state.done,localDone);
          if(!(server.v===3&&server.log&&Object.keys(server.log).length) && Object.keys(localLog).length) state.log=localLog;
          refresh(true); persist(); }
        else persist();
        setSync('Progresso salvo na sua conta'); return; }
      if(settled && snap.exists){ applyState(snap.data()); saveLocal(); refresh(true); }
    }, ()=>{ clearTimeout(timer); dbRef=null; setSync('Progresso salvo neste navegador'); });
  }catch(e){ setSync('Progresso salvo neste navegador'); }
}
function backupText(){ return JSON.stringify(Object.assign({app:'revisao-bssm-1ano', salvoEm:new Date().toISOString()}, state), null, 2); }
function backupMsg(m){ const el=document.getElementById('backup-msg'); if(el) el.textContent=m; }

/* ====================== RENDERIZAÇÃO ====================== */
let currentTab='plano', currentMonth=null;
const chipLabel={aula:'Aula', papo:'Papo de Mesa', sp:'Sessão Principal'};
const plural=(n,s,pl)=>n+' '+(n===1?s:pl);

function videoHTML(t, prefix, d){ const b=t.block, on=t.done; const dom=prefix+'-'+b.id.replace(/[^a-zA-Z0-9]/g,'_');
  let extra='';
  if(!on && t.planned && d && t.planned!==d.iso) extra=' · remarcada (era '+dshort(t.planned)+')';
  if(on && t.planned && t.real && t.real<t.planned) extra=' · feita adiantada (era '+dshort(t.planned)+')';
  if(on && t.planned && t.real && t.real>t.planned) extra=' · feita depois (era '+dshort(t.planned)+')';
  return `<div class="task${on?' done':''}"><label class="check"><input type="checkbox" id="${dom}" data-id="${esc(b.id)}"${on?' checked':''} aria-label="Concluído"><span class="box"></span></label>
    <div class="t-main"><div class="t-meta"><span class="chip ${b.kind}">${chipLabel[b.kind]}</span><span>${esc(b.src)}</span><span class="dur">${dur(b.secs)}</span></div>
    <div class="t-title">${esc(b.title)}${b.by?` <span class="by">· ${esc(b.by)}</span>`:''}</div>
    <div class="t-note">${esc(b.note+extra)}</div></div>
    <a class="open" href="${esc(b.href)}" target="_blank" rel="noopener">Abrir ↗</a></div>`; }
function paceHTML(t, prefix){ const isDone=t.mode!=='task'; const key=t.type==='livro'?'pg':'ch';
  const dom=prefix+'-'+key+'-'+t.mode+'-'+t.iso+'-'+t.from;
  const attrs=isDone?`data-act="undo" data-iso="${t.iso}"`:`data-act="adv" data-to="${t.to}"`;
  const cb=`<label class="check"><input type="checkbox" id="${dom}" ${attrs} data-key="${key}"${isDone?' checked':''} aria-label="${isDone?'Lido':'Marcar como lido'}"><span class="box"></span></label>`;
  const doneLbl=t.mode==='today-done'?'lido hoje':(t.mode==='log'?'lido':(t.today?'meta de hoje':''));
  if(t.type==='biblia'){ const refs=PLAN.refs.slice(t.from,t.to); const nb=[]; for(let i=t.from;i<t.to;i++){ if(i===0||PLAN.refs[i][0]!==PLAN.refs[i-1][0]) nb.push(BIBLE[PLAN.refs[i][0]][0]); }
    const bp=(!isDone&&nb.length)?`<div class="t-note">Começa ${nb.length>1?'os livros':'o livro'} ${nb.map(n=>`${esc(n)} (<a href="${ytSearch(n)}" target="_blank" rel="noopener">vídeo do BibleProject</a>, opcional)`).join(', ')}</div>`:'';
    return `<div class="task${isDone?' done':''}">${cb}<div class="t-main"><div class="t-meta"><span class="chip biblia">Bíblia</span><span>${refs.length} cap.</span>${doneLbl?`<span>${doneLbl}</span>`:''}</div>
      <div class="t-title">${esc(fmtRefs(refs))}</div>${bp}</div><span></span></div>`; }
  const segs=bookSegments(t.from,t.to); if(!segs.length) return '';
  const title=segs.map(s=>s.B.t).join(' → '); const lastSeg=segs.find(s=>s.last);
  const note=segs.map(s=>`${segs.length>1?s.B.t+': ':''}páginas ${s.p1}–${s.p2} de ${s.B.pages}${s.first?' (começa o livro)':''}${s.last?' (termina o livro)':''}`).join(' · ')+(lastSeg&&!isDone?' · Ao terminar, releia o relatório que você escreveu na BSSM.':'');
  return `<div class="task${isDone?' done':''}">${cb}<div class="t-main"><div class="t-meta"><span class="chip livro">Livro</span><span class="dur">${t.to-t.from} págs.</span>${doneLbl?`<span>${doneLbl}</span>`:''}</div>
    <div class="t-title">${esc(title)} <span class="by">· ${esc(segs[0].B.a)}</span></div><div class="t-note">${esc(note)}</div></div>
    ${lastSeg?`<a class="open" href="${BASE}/${BINDERS[lastSeg.B.sem]}/course_registrations/${lastSeg.B.c}/homeworks" target="_blank" rel="noopener">Relatório ↗</a>`:'<span></span>'}</div>`; }
function simpleHTML(chip, title, note){ return `<div class="task no-check"><div class="t-main"><div class="t-meta"><span class="chip respiro">${chip}</span></div><div class="t-title">${title}</div><div class="t-note">${note}</div></div><span></span></div>`; }
function taskHTML(t, prefix, d){
  if(t.type==='video') return videoHTML(t,prefix,d);
  if(t.type==='biblia'||t.type==='livro') return paceHTML(t,prefix);
  if(t.type==='feriado') return simpleHTML('Feriado', esc(t.name)+': sem aula hoje', 'Fica só a leitura do dia.');
  if(t.type==='respiro') return simpleHTML('Respiro','Dia livre para colocar em dia','Se estiver tudo em dia, descanse ou veja um extra opcional da aba Relatório.');
  if(t.type==='livre') return simpleHTML('Livre','Dia livre que você ganhou','Você adiantou gravações, então este dia ficou sem aula.');
  if(t.type==='vazio') return simpleHTML('Sem registro','Nenhuma gravação marcada neste dia','O que estava previsto foi remarcado para os próximos dias.');
  if(t.type==='domingo') return simpleHTML('Domingo','Domingo livre', t.free?'Dia de descanso, sem tarefas.':'Os livros terminaram. Use o dia para descansar ou revisar suas anotações.');
  return ''; }
const ORDER={video:0, feriado:0, respiro:1, livre:1, vazio:1, biblia:2, livro:3, domingo:4};
function dayHTML(d, prefix){ const isT=d.iso===todayISO; const view=[...d.view].sort((a,b)=>(ORDER[a.type]??5)-(ORDER[b.type]??5));
  return `<div class="day${isT?' is-today':''}" id="${prefix}-day-${d.iso}"><div class="dd"><span class="dow">${DOW[d.dow]}</span><span class="dn num">${String(d.date.getDate()).padStart(2,'0')}</span><span class="mo">${MON[d.date.getMonth()]}</span>${isT?'<span class="tag-today">hoje</span>':''}</div>
    <div class="tasks">${view.map(t=>taskHTML(t,prefix,d)).join('')}</div></div>`; }

function renderHeader(){
  const p=PLAN; const vids=p.blocks; const vsecs=sum(vids,b=>b.secs); const nMonths=Math.round((p.end-p.start)/(30.44*864e5));
  const pg=p.pace.pg, ch=p.pace.ch; const ppd=Math.max(1,Math.round(pg.avg||0));
  document.getElementById('facts').innerHTML=
    `<span><b>${dlong(p.start)}</b> a <b>${dlong(p.end)}</b> (${nMonths} meses)</span><span><b>${LESSONS.filter(l=>!l.dup).length}</b> aulas, <b>${PAPOS.filter(x=>!state.skip[x.id]).length}</b> Papos de Mesa e <b>${SPS.filter(x=>!state.skip[x.id]).length}</b> Sessões Principais · <b>${hours(vsecs)}</b> de vídeo em <b>${vids.length}</b> dias</span><span><b>${BOOKS.length}</b> livros · cerca de ${ppd} págs. por dia${state.sunday==='book'?'':' (seg–sáb)'}</span><span><b>${p.trackLen}</b> capítulos da Bíblia</span>`;
  document.getElementById('sub').textContent=(state.sunday==='book'
    ? `Um momento por dia: de segunda a sábado, uma aula ou gravação, a leitura bíblica e cerca de ${ppd} páginas do livro; no domingo, só o livro.`
    : `Um momento por dia, de segunda a sábado: uma aula ou gravação, a leitura bíblica e cerca de ${ppd} páginas do livro. Domingo é livre.`)
    +' O plano se ajusta ao que você marca, sem passar de '+dlong(p.end)+'.';
  const vDone=vids.filter(b=>state.done[b.id]).length;
  const pct=Math.round(100*((vids.length?vDone/vids.length:0)+(pg.total?pg.P/pg.total:0)+(ch.total?ch.P/ch.total:0))/3);
  document.getElementById('bar').style.width=pct+'%';
  document.getElementById('progress-text').textContent=`${vDone} de ${vids.length} vídeos · ${pg.P.toLocaleString('pt-BR')} de ${pg.total.toLocaleString('pt-BR')} páginas · ${ch.P} de ${ch.total} capítulos (${pct}%)`;
}
function statusHTML(){ const p=PLAN, v=p.vStatus; const out=[];
  if(v.late) out.push(`<span class="pending">${plural(v.late,'gravação atrasada','gravações atrasadas')}: remarquei ${v.usedRespiro?`usando ${plural(v.usedRespiro,'dia de respiro','dias de respiro')}`:'nos próximos dias'}${v.doubles?` e ${plural(v.doubles,'sábado com 2','sábados com 2')}`:''}, sem passar de ${dshort(p.end)}</span>`);
  else if(v.ahead) out.push(`<span class="chip aula">${plural(v.ahead,'gravação adiantada','gravações adiantadas')} · ${plural(v.freed,'dia livre a mais','dias livres a mais')}</span>`);
  else out.push(`<span class="chip aula">Gravações em dia</span>`);
  if(v.unplaced) out.push(`<span class="pending">${plural(v.unplaced,'gravação não coube','gravações não couberam')} até a data final: aumente a data de término nos Ajustes</span>`);
  const pg=p.pace.pg, ch=p.pace.ch;
  if(pg.todayTarget) out.push(`<span class="chip livro">Livro: meta de hoje ${pg.todayTarget} págs.</span>`);
  if(ch.todayTarget) out.push(`<span class="chip biblia">Bíblia: ${plural(ch.todayTarget,'capítulo','capítulos')} hoje</span>`);
  return `<div class="legend">${out.join('')}</div>`; }
function renderToday(){
  const p=PLAN, el=document.getElementById('today');
  if(todayISO>p.endISO){ el.innerHTML=`<div class="today-head"><div><div class="eyebrow">Plano</div><h2>O período do plano terminou em ${dlong(p.end)}</h2></div></div>`; return; }
  const day=p.byIso[p.anchor];
  const head=!p.live?`<div><div class="eyebrow">Primeiro dia</div><h2>O plano começa em ${dlong(p.start)}</h2></div>`
    :`<div><div class="eyebrow">Hoje · ${DOW[day.dow]}, ${dlong(day.date)}</div><h2>${p.months[day.month].label.replace(/^./,c=>c.toUpperCase())} · mês ${day.month+1} de ${p.months.length}</h2></div>`;
  const view=[...day.view].sort((a,b)=>(ORDER[a.type]??5)-(ORDER[b.type]??5));
  el.innerHTML=`<div class="today-head">${head}</div>${statusHTML()}
    <div class="tasks">${view.map(t=>taskHTML(t,'today',day)).join('')}</div>
    ${!p.live?`<p class="muted">Já começou a ler antes? Registre em <a href="#livros">Livros</a> ou <a href="#biblia">Leitura bíblica</a>, no quadro “Onde você está”, e o plano parte dali.</p>`:''}`;
}
function monthStats(M){ const vids=M.days.flatMap(d=>d.view.filter(t=>t.type==='video').map(t=>t.block));
  const bib=M.days.flatMap(d=>d.view.filter(t=>t.type==='biblia')).sort((a,b)=>a.from-b.from);
  const books=[...new Set(M.days.flatMap(d=>d.view.filter(t=>t.type==='livro').flatMap(t=>bookSegments(t.from,t.to).map(s=>s.B.t))))];
  const k={aula:0,papo:0,sp:0}; vids.forEach(b=>k[b.kind]++);
  const first=bib.length?PLAN.refs[bib[0].from]:null, last=bib.length?PLAN.refs[bib[bib.length-1].to-1]:null;
  return {vids, secs:sum(vids,b=>b.secs), k, books, bible:first?`${BIBLE[first[0]][0]} ${first[1]} → ${BIBLE[last[0]][0]} ${last[1]}`:'', chapters:sum(bib,t=>t.to-t.from),
    study:M.days.filter(d=>d.dow!==0).length, respiro:M.days.filter(d=>d.view.some(t=>t.type==='respiro'||t.type==='feriado'||t.type==='livre')).length}; }
function monthPct(M){ const v=M.days.flatMap(d=>d.view.filter(t=>t.type==='video')); return v.length?Math.round(100*v.filter(t=>t.done).length/v.length):0; }
function renderPlan(){
  const p=PLAN; if(currentMonth===null){ const d=p.byIso[p.anchor]; currentMonth=d?d.month:0; }
  const M=p.months[currentMonth]; const st=monthStats(M);
  const chips=p.months.map(m=>`<button type="button" data-month="${m.i}" aria-pressed="${m.i===currentMonth}">${m.i+1} · ${MON[m.start.getMonth()]}<span class="pct">${monthPct(m)}%</span></button>`).join('');
  const weeks=[]; M.days.forEach(d=>{ const mon=addDays(d.date, -((d.dow+6)%7)); const key=isoOf(mon); let w=weeks[weeks.length-1]; if(!w||w.key!==key){ w={key, days:[]}; weeks.push(w);} w.days.push(d); });
  const weeksHTML=weeks.map(w=>{ const ws=w.days.flatMap(d=>d.view.filter(t=>t.type==='video')); const secs=sum(ws,t=>t.block.secs);
    return `<div class="week"><div class="week-head"><span>Semana de ${dshort(w.days[0].date)} a ${dshort(w.days[w.days.length-1].date)}</span><span class="muted">${ws.length} vídeos · ${dur(secs)}</span></div>
      ${w.days.map(d=>dayHTML(d,'plan')).join('')}</div>`; }).join('');
  return `<div class="section">
    <div class="months" role="group" aria-label="Meses">${chips}</div>
    <div class="month-head"><h2>Mês ${M.i+1} · ${M.label.replace(/^./,c=>c.toUpperCase())}</h2>
      <div class="month-stats">
        <div class="stat"><span class="v num">${st.vids.length}</span><span class="k">vídeos · ${dur(st.secs)} no mês</span></div>
        <div class="stat"><span class="v num">${st.k.aula}·${st.k.papo}·${st.k.sp}</span><span class="k">aulas · papos · partes de sessão</span></div>
        <div class="stat"><span class="v num">${st.chapters}</span><span class="k">capítulos · ${esc(st.bible)}</span></div>
        <div class="stat"><span class="v" style="font-size:15px">${st.books.map(esc).join(' → ')||'Sem livro'}</span><span class="k">livro${st.books.length>1?'s':''} do mês</span></div>
      </div>
      <div class="legend"><span class="chip aula">Aula</span><span class="chip papo">Papo de Mesa</span><span class="chip sp">Sessão Principal</span><span class="chip biblia">Bíblia</span><span class="chip livro">Livro</span><span class="chip respiro">Respiro</span><span>${st.study} dias de estudo${st.respiro?` · ${st.respiro} dia${st.respiro>1?'s':''} sem aula`:''}</span></div>
      <p class="muted">Os dias que ainda não chegaram são uma previsão: conforme você marca, o plano se reorganiza a partir de hoje.</p>
    </div>
    ${weeksHTML}</div>`;
}

/* ---------- Relatório ---------- */
function semStats(sem){
  const ls=LESSONS.filter(l=>l.sem===sem), ps=PAPOS.filter(p=>p.sem===sem), ss=SPS.filter(s=>s.sem===sem);
  return {lessons:ls.length, lUniq:ls.filter(l=>!l.dup).length, lSecs:sum(ls,l=>l.secs), lL:ls.filter(l=>l.fmt==='L').length, lA:ls.filter(l=>l.fmt==='A').length,
    papos:ps.length, pSecs:sum(ps,p=>p.secs), sps:ss.length, sRaw:sum(ss,s=>s.secs), sEff:sum(ss,s=>spPlan(s).eff), sParts:sum(ss,s=>spPlan(s).parts),
    books:BOOKS.filter(b=>b.sem===sem).length, blocks:PLAN.blocks.filter(b=>b.sem===sem).length}; }
function chapterSet(segs){ const s=new Set(); expand(segs).forEach(([b,c])=>s.add(b+'.'+c)); return s; }
function bibleCoverage(){
  const sets={1:chapterSet(BSSM_SETS[1]),2:chapterSet(BSSM_SETS[2]),3:chapterSet(BSSM_SETS[3])};
  const assigned={1:expand(BSSM_SETS[1]).length,2:expand(BSSM_SETS[2]).length,3:expand(BSSM_SETS[3]).length};
  const seen=new Set(); const fresh={}; [1,2,3].forEach(s=>{ let n=0; sets[s].forEach(k=>{ if(!seen.has(k)){seen.add(k); n++;} }); fresh[s]=n; });
  const full=[], partial=[], none=[];
  BIBLE.forEach(([name,n],i)=>{ let c=0; for(let x=1;x<=n;x++) if(seen.has(i+'.'+x)) c++; if(c===n) full.push(name); else if(c>0) partial.push(name+' ('+c+' de '+n+')'); else none.push(name); });
  return {assigned, fresh, unique:seen.size, full, partial, none}; }

function renderReport(){
  const st={1:semStats(1),2:semStats(2),3:semStats(3)}; const T=k=>st[1][k]+st[2][k]+st[3][k];
  const cov=bibleCoverage(); const cards={1:50,2:36,3:35};
  const kpis=`<div class="kpis">
    <div class="kpi"><span class="v num">121</span><span class="k">cards auditados</span><span class="s">50 + 36 + 35 nos três semestres</span></div>
    <div class="kpi"><span class="v num">${T('lessons')}</span><span class="k">aulas semanais</span><span class="s">${hours(T('lSecs'))} de vídeo · ${T('lUniq')} diferentes</span></div>
    <div class="kpi"><span class="v num">${T('papos')}</span><span class="k">Papos de Mesa gravados</span><span class="s">${hours(T('pSecs'))} de replay</span></div>
    <div class="kpi"><span class="v num">${T('sps')}</span><span class="k">Sessões Principais</span><span class="s">${hours(T('sRaw'))} gravadas · ${hours(T('sEff'))} sem o louvor</span></div>
    <div class="kpi"><span class="v num">${BOOKS.length}</span><span class="k">livros</span><span class="s">${sum(BOOKS,b=>b.pages).toLocaleString('pt-BR')} páginas no total</span></div>
    <div class="kpi"><span class="v num">${cov.unique}</span><span class="k">capítulos da Bíblia no plano da escola</span><span class="s">${Math.round(100*cov.unique/TOTAL_CH)}% dos ${TOTAL_CH.toLocaleString('pt-BR')} capítulos</span></div>
  </div>`;
  const row=(label,f,foot)=>`<tr><td>${label}</td>${[1,2,3].map(s=>`<td class="r num">${f(s)}</td>`).join('')}<td class="r num">${foot}</td></tr>`;
  const perSem=`<div class="tbl-wrap"><table><thead><tr><th>Item</th><th class="r">Semestre Um</th><th class="r">Semestre Dois</th><th class="r">Semestre Três</th><th class="r">Total</th></tr></thead><tbody>
    ${row('Cards na página Módulos',s=>cards[s],121)}
    ${row('Aulas semanais (1 vídeo cada)',s=>st[s].lessons,T('lessons'))}
    ${row('Horas de aula',s=>hours(st[s].lSecs),hours(T('lSecs')))}
    ${row('Aulas com vídeo na aba Lições',s=>st[s].lL,T('lL'))}
    ${row('Aulas com vídeo na atividade (Dever de Casa)',s=>st[s].lA,T('lA'))}
    ${row('Papo de Mesa (replays)',s=>st[s].papos,T('papos'))}
    ${row('Horas de Papo de Mesa',s=>hours(st[s].pSecs),hours(T('pSecs')))}
    ${row('Sessões Principais (replays)',s=>st[s].sps,T('sps'))}
    ${row('Horas gravadas de Sessão Principal',s=>hours(st[s].sRaw),hours(T('sRaw')))}
    ${row('Horas de Sessão Principal no plano',s=>hours(st[s].sEff),hours(T('sEff')))}
    ${row('Livros com relatório',s=>st[s].books,BOOKS.length)}
    ${row('Capítulos bíblicos designados',s=>cov.assigned[s],cov.assigned[1]+cov.assigned[2]+cov.assigned[3])}
    ${row('Capítulos novos (sem repetir semestres anteriores)',s=>cov.fresh[s],cov.unique)}
    ${row('Grupo de Avivamento (ao vivo, sem gravação)',()=>1,3)}
    ${row('Comunidades (replays disponíveis)',s=>EXTRAS.communities[s],EXTRAS.communities[1]+EXTRAS.communities[2]+EXTRAS.communities[3])}
    ${row('Blocos de estudo gerados no plano',s=>st[s].blocks,PLAN.blocks.length)}
  </tbody></table></div>`;
  const lessonTables=[1,2,3].map(s=>{ const ls=LESSONS.filter(l=>l.sem===s);
    return `<div class="card"><h3>${SEM_NAME[s]}</h3><div class="tbl-wrap"><table><thead><tr><th>Sem.</th><th>Aula</th><th>Professor(a)</th><th>Onde está o vídeo</th><th class="r">Duração</th></tr></thead><tbody>
      ${ls.map(l=>`<tr><td class="num">${l.wk}</td><td><a href="${lessonHref(l)}" target="_blank" rel="noopener">${esc(l.title)}</a>${l.dup?'<br><span class="muted">Mesmo vídeo de “Aumentando sua Capacidade” (S1, semana 8). Entra no plano uma vez só.</span>':''}</td><td>${esc(l.by||'—')}</td><td>${l.fmt==='L'?'Aba Lições':'Dever de Casa'}</td><td class="r num">${dur(l.secs)}</td></tr>`).join('')}
      </tbody><tfoot><tr><td></td><td>${ls.length} aulas</td><td></td><td></td><td class="r num">${hours(sum(ls,l=>l.secs))}</td></tr></tfoot></table></div></div>`; }).join('');
  const papoTables=[1,2,3].map(s=>{ const ps=PAPOS.filter(p=>p.sem===s); const ss=SPS.filter(x=>x.sem===s);
    return `<div class="card"><h3>${SEM_NAME[s]}</h3>
      <div class="tbl-wrap"><table><thead><tr><th>Papo de Mesa</th><th>Convidado ou tema</th><th class="r">Duração</th></tr></thead><tbody>
      ${ps.map(p=>`<tr><td class="num"><a href="${eventHref(p.b,p.id)}" target="_blank" rel="noopener">${dlong(p.date)}</a></td><td>${esc(p.who||'—')}${state.skip[p.id]?' <span class="muted">(você tirou do plano)</span>':''}</td><td class="r num">${dur(p.secs)}</td></tr>`).join('')}
      </tbody><tfoot><tr><td>${ps.length} replays</td><td></td><td class="r num">${hours(sum(ps,p=>p.secs))}</td></tr></tfoot></table></div>
      <div class="tbl-wrap"><table><thead><tr><th>Sessão Principal</th><th>Observação</th><th class="r">Gravada</th><th class="r">No plano</th><th class="r">Partes</th></tr></thead><tbody>
      ${ss.map(x=>{ const sp=spPlan(x); return `<tr><td class="num"><a href="${eventHref(x.b,x.id)}" target="_blank" rel="noopener">${dlong(x.date)}</a></td><td>${esc(x.note||'—')}${sp.skip?'':' <span class="muted">(gravação curta: assistir inteira)</span>'}${state.skip[x.id]?' <span class="muted">(você tirou do plano)</span>':''}</td><td class="r num">${dur(x.secs)}</td><td class="r num">${dur(sp.eff)}</td><td class="r num">${sp.parts}</td></tr>`; }).join('')}
      </tbody><tfoot><tr><td>${ss.length} sessões</td><td></td><td class="r num">${hours(sum(ss,x=>x.secs))}</td><td class="r num">${hours(sum(ss,x=>spPlan(x).eff))}</td><td class="r num">${sum(ss,x=>spPlan(x).parts)}</td></tr></tfoot></table></div></div>`; }).join('');
  const optCourses=EXTRAS.optCourses.map(o=>`<li><a href="${BASE}/${BINDERS[o.sem]}/course_registrations/${o.c}/lessons" target="_blank" rel="noopener">${esc(o.t)}</a> · S${o.sem} · ${o.n} vídeos, ${dur(o.mins.reduce((a,b)=>a+b,0)*60)} · ${esc(o.who)}</li>`).join('');
  const special=EXTRAS.special.map(o=>`<li><a href="${eventHref(BINDERS[o.sem],o.id)}" target="_blank" rel="noopener">${esc(o.t)}</a> · S${o.sem}, ${dlong(o.date)} · ${dur(o.secs)}</li>`).join('');
  return `<div class="section">
    <div class="card"><h2>O que foi auditado</h2>
      <p>Percorri os três semestres na sua conta da BSSM Português (Semestre Um de agosto de 2025, Dois de fevereiro de 2026 e Três de agosto de 2026): os 121 cards da página Módulos, a Visão Geral, as Lições e as atividades de cada um, e todas as semanas da Agenda. As durações vêm dos próprios vídeos.</p>
      <ul class="clean">
        <li>Cada aula semanal tem <b>um vídeo</b>. Em ${T('lL')} módulos ele fica na aba <b>Lições</b>; nos outros ${T('lA')}, fica dentro da <b>atividade do Dever de Casa</b> (por isso esses módulos não têm a aba Lições).</li>
        <li><b>Papo de Mesa</b> e <b>Sessão Principal</b> ficam na Agenda, com o botão Assistir Replay. As Sessões Principais longas começam com cerca de 1 hora de louvor: no plano, a parte 1 já começa em 1:00.</li>
        <li><b>Grupo de Avivamento</b> (um por semestre, às quartas, 9h–11h15) não tem gravação na Agenda e ficou fora do plano.</li>
        <li><b>Repetição encontrada:</b> “Cuidando da Unção” (S3, semana 16) usa o mesmo vídeo de “Aumentando sua Capacidade” (S1, semana 8), de Bill Johnson. No plano ele aparece uma vez.</li>
      </ul></div>
    ${kpis}
    <h2>Por semestre</h2>${perSem}
    <h2>Aulas semanais</h2>${lessonTables}
    <h2>Papo de Mesa e Sessão Principal</h2>${papoTables}
    <div class="card"><h2>Fora do plano</h2><p class="muted">Material gravado que existe na plataforma mas não entrou no plano. Os dias de respiro são um bom lugar para eles.</p>
      <h3>Cursos opcionais</h3><ul class="clean">${optCourses}</ul>
      <h3>Sessões especiais</h3><ul class="clean">${special}</ul>
      <h3>Outros</h3><ul class="clean">
        <li>Comunidades: ${EXTRAS.communities[1]} replays no S1, ${EXTRAS.communities[2]} no S2 e ${EXTRAS.communities[3]} no S3 (Liderança, Comunhão com Deus, Profética, Cura e Milagres, Cultivando Avivamentos, Adoração, Negócios do Reino, Mulheres), de 35 min a 2 h cada.</li>
        <li>Sessões de adoração: 4 no S1, mais a Noite de Adoração da Imersão (3h01); 1 no S2 (YouTube); 2 Salas de Adoração no S3.</li>
        <li>Ativações BSSM Português: 5 vídeos curtos (2 a 8 min) em set, nov e dez de 2025 e mar e abr de 2026.</li>
        <li>Administrativos: Orientação Estudantil (1h15), Dia de Registro, Manual do Estudante, Reflexão Um (vídeo de 5 min), Anúncio das Missões 2026 (58 min) e as pesquisas do S3.</li>
      </ul></div>
  </div>`;
}

/* ---------- Onde você está (registro manual) ---------- */
function whereBooksHTML(){ const P=PLAN.pace.pg.P; const cb=currentBook(P); const inBook=Math.min(BOOKS[cb].pages, Math.max(0,P-BOOK_OFFSET[cb]));
  return `<div class="card"><h3>Onde você está</h3>
    <p class="muted">Leu mais do que a meta, ou começou antes do plano? Informe a página onde parou. O plano recalcula as metas dos próximos dias até ${dlong(PLAN.end)}.</p>
    <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:flex-end">
      <label class="field" for="pg-book"><span class="lbl" style="font-weight:600">Livro</span>
        <select id="pg-book" style="font:inherit; padding:7px 10px; border:1px solid var(--line); border-radius:8px; background:var(--bg); color:var(--ink); max-width:100%">${BOOK_ORDER.map((bk,i)=>`<option value="${bk}"${bk===cb?' selected':''}>${i+1}. ${esc(BOOKS[bk].t)}</option>`).join('')}</select></label>
      <label class="field" for="pg-num"><span class="lbl" style="font-weight:600">Li até a página</span>
        <input type="number" id="pg-num" min="0" max="${BOOKS[cb].pages}" value="${inBook}" style="font:inherit; padding:7px 10px; border:1px solid var(--line); border-radius:8px; background:var(--bg); color:var(--ink); width:110px"></label>
      <button class="btn" id="pg-save" type="button">Atualizar</button>
    </div><span class="muted" id="pg-msg" role="status"></span></div>`; }
function whereBibleHTML(){ const refs=PLAN.refs, C=PLAN.pace.ch.P; const books=[]; refs.forEach(r=>{ if(!books.includes(r[0])) books.push(r[0]); });
  const curRef=refs[Math.min(refs.length-1, Math.max(0,C-1))]; const curBook=C>0?curRef[0]:refs[0][0]; const curCh=C>0?curRef[1]:0;
  return `<div class="card"><h3>Onde você está</h3>
    <p class="muted">Leu além da meta? Informe o último capítulo lido. O plano recalcula as leituras dos próximos dias até ${dlong(PLAN.end)}.</p>
    <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:flex-end">
      <label class="field" for="ch-book"><span class="lbl" style="font-weight:600">Livro</span>
        <select id="ch-book" style="font:inherit; padding:7px 10px; border:1px solid var(--line); border-radius:8px; background:var(--bg); color:var(--ink); max-width:100%">${books.map(b=>`<option value="${b}"${b===curBook?' selected':''}>${esc(BIBLE[b][0])}</option>`).join('')}</select></label>
      <label class="field" for="ch-num"><span class="lbl" style="font-weight:600">Li até o capítulo</span>
        <input type="number" id="ch-num" min="0" max="150" value="${curCh}" style="font:inherit; padding:7px 10px; border:1px solid var(--line); border-radius:8px; background:var(--bg); color:var(--ink); width:110px"></label>
      <button class="btn" id="ch-save" type="button">Atualizar</button>
    </div><span class="muted" id="ch-msg" role="status"></span></div>`; }

/* ---------- Bíblia ---------- */
function renderBible(){
  const cov=bibleCoverage(); const p=PLAN;
  const weeks=[1,2,3].map(s=>`<div class="card"><h3>${SEM_NAME[s]}</h3><div class="tbl-wrap"><table><thead><tr><th>Semana</th><th>Leitura designada</th></tr></thead><tbody>
    ${BSSM_WEEKS[s].map(([w,t])=>`<tr><td class="num">${w}</td><td>${esc(t)}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td></td><td>${cov.assigned[s]} capítulos designados · ${cov.fresh[s]} novos</td></tr></tfoot></table></div></div>`).join('');
  const byMonth=p.months.map(M=>{ const ds=M.days.filter(d=>d.view.some(t=>t.type==='biblia')); if(!ds.length) return '';
    return `<div class="week"><div class="week-head"><span>Mês ${M.i+1} · ${M.label}</span><span class="muted">${sum(ds,d=>sum(d.view.filter(t=>t.type==='biblia'),t=>t.to-t.from))} capítulos</span></div>
      ${ds.map(d=>`<div class="day"><div class="dd"><span class="dow">${DOW[d.dow]}</span><span class="dn num">${String(d.date.getDate()).padStart(2,'0')}</span><span class="mo">${MON[d.date.getMonth()]}</span></div><div class="tasks">${d.view.filter(t=>t.type==='biblia').map(t=>taskHTML(t,'bib',d)).join('')}</div></div>`).join('')}</div>`; }).join('');
  const trackName=state.track==='full'?'Bíblia inteira':'Trilha BSSM'; const ch=p.pace.ch;
  return `<div class="section">
    <div class="verdict"><span class="eyebrow">Resposta</span><p><b>Não, o plano de leitura da BSSM não cobre a Bíblia inteira.</b> Nos três semestres ele passa por ${cov.unique} capítulos diferentes, ${Math.round(100*cov.unique/TOTAL_CH)}% dos ${TOTAL_CH.toLocaleString('pt-BR')}. Fecha ${cov.full.length} dos 66 livros; ${cov.partial.join(' e ')} ficam incompletos; ${cov.none.length} livros não aparecem, entre eles Marcos e Apocalipse.</p></div>
    ${whereBibleHTML()}
    <div class="card"><h2>O plano diário refeito</h2>
      <p>Você está na <b>${trackName}</b> (troque em Ajustes, no fim da página): ${ch.P} de ${ch.total} capítulos lidos. Ficam de fora Mateus, Marcos, João e Lucas 1–12, que você já leu. A leitura de cada dia se recalcula a partir do que você marca, sempre terminando até ${dlong(p.end)}.</p>
      <ul class="clean">
        <li><b>Trilha BSSM</b>: começa em Lucas 13, para você terminar Lucas, e só depois segue o plano da escola na ordem dos semestres, um livro de cada vez, sem repetições (inclui 1 Coríntios 16). São ${TRACK_BSSM.length} capítulos, cerca de ${perDay(TRACK_BSSM.length)} por dia, de segunda a sábado.</li>
        <li><b>Bíblia inteira</b>: também começa em Lucas 13 e depois vai de Gênesis a Apocalipse. São ${TRACK_FULL.length.toLocaleString('pt-BR')} capítulos, cerca de ${perDay(TRACK_FULL.length)} por dia. Fecha a Bíblia toda, mas pesa mais.</li>
        <li>No primeiro dia de cada livro há um link opcional para o vídeo do BibleProject, como a escola pedia.</li>
      </ul></div>
    <div class="card"><h3>Livros completos no plano da escola (${cov.full.length})</h3><p>${cov.full.map(esc).join(', ')}.</p>
      <h3>Livros que não aparecem (${cov.none.length})</h3><p class="muted">${cov.none.map(esc).join(', ')}.</p>
      <p class="muted">Provérbios 20–31, Tiago e Lucas 1–13 foram lidos duas vezes (S2 e S3). 1 Coríntios 16 ficou de fora das atividades.</p></div>
    ${byMonth}
    <h2>O plano original da BSSM, semana a semana</h2>${weeks}
  </div>`;
}

/* ---------- Livros ---------- */
function renderBooks(){
  const p=PLAN, pg=p.pace.pg; const ppd=Math.max(1,Math.round(pg.avg||0));
  return `<div class="section"><div class="card"><p>Os 7 livros dos relatórios da BSSM, um de cada vez: primeiro Fortalecido no Senhor, depois O Poder Sobrenatural do Perdão e então os outros na ordem dos semestres. A meta está em cerca de ${ppd} páginas por dia, ${state.sunday==='book'?'todos os dias (no domingo é a única tarefa)':'de segunda a sábado (domingo livre)'}, e se recalcula conforme você lê. ${pg.endIso?`Nesse ritmo, os livros terminam em ${dlong(pg.endIso)}.`:'Todos os livros estão lidos.'}${pg.pre?` Você registrou ${pg.pre} páginas lidas antes do início do plano.`:''}</p>
    <p class="muted">As páginas são contadas a partir do início do livro; se o seu exemplar tiver introdução ou prefácio antes, use os números como referência.</p></div>
    ${whereBooksHTML()}
    ${BOOK_ORDER.map((bk,pos)=>{ const B=BOOKS[bk]; const off=BOOK_OFFSET[bk]; const read=Math.min(B.pages, Math.max(0,pg.P-off));
      const rows=p.all.flatMap(d=>d.view.filter(t=>t.type==='livro'&&bookSegments(t.from,t.to).some(s=>s.bk===bk)).map(t=>({t,d})));
      const fut=rows.filter(r=>r.t.mode==='task');
      const status=read>=B.pages?'Lido':(read>0?`${read} de ${B.pages} páginas lidas`:'Ainda não começado');
      return `<div class="card book"><div class="book-head"><div><div class="eyebrow">${pos+1}º livro · Semestre ${B.sem} da BSSM</div><h3>${esc(B.t)}</h3><span class="muted">${esc(B.a)} · ${esc(B.ed)}, ${B.pages} páginas · ${B.ch.length} capítulos${B.intro?' + introdução':''}</span></div>
        <a class="open" href="${BASE}/${BINDERS[B.sem]}/course_registrations/${B.c}/homeworks" target="_blank" rel="noopener">Seu relatório na BSSM ↗</a></div>
        <p><b>${status}</b>${fut.length?` · previsão: ${dshort(fut[0].d.date)} a ${dshort(fut[fut.length-1].d.date)} (${plural(fut.length,'dia','dias')})`:''}</p>
        ${rows.length?`<details class="toc"><summary>Ver os dias de leitura</summary><div class="tasks" style="margin-top:10px">${rows.map(({t,d})=>`<div style="display:grid; grid-template-columns:90px minmax(0,1fr); gap:10px; align-items:start"><span class="num muted" style="padding-top:2px">${DOW[d.dow]} ${dshort(d.date)}</span>${taskHTML(t,'book',d)}</div>`).join('')}</div></details>`:''}
        <details class="toc"><summary>Sumário${B.tocLang==='en'?' (títulos da edição original)':''}</summary><ol>${B.ch.map(c=>`<li>${esc(c)}</li>`).join('')}</ol></details></div>`; }).join('')}
  </div>`;
}

function showTab(tab){ currentTab=tab; document.querySelectorAll('.tabs a').forEach(a=>a.setAttribute('aria-current', a.dataset.tab===tab?'page':'false'));
  const v=document.getElementById('view');
  v.innerHTML= tab==='relatorio'?renderReport(): tab==='biblia'?renderBible(): tab==='livros'?renderBooks(): renderPlan(); }
function refresh(keepScroll){ const y=window.scrollY;
  PLAN=buildPlan(state.start, state.end, state.track); applyProgress(PLAN); renderHeader(); renderToday(); showTab(currentTab);
  document.getElementById('start-date').value=state.start; document.getElementById('end-date').value=state.end; document.getElementById('track-'+state.track).checked=true; document.getElementById('sun-'+state.sunday).checked=true;
  document.getElementById('opt-list').innerHTML=OPTIONAL.map(o=>{ const src=o.kind==='papo'?PAPOS.find(p=>p.id===o.id):SPS.find(s=>s.id===o.id); const secs=o.kind==='sp'?spPlan(src).eff:src.secs;
    return `<label class="radio"><input type="checkbox" id="opt-${o.id}" data-opt="${o.id}"${state.skip[o.id]?'':' checked'}><span>${o.kind==='papo'?'Papo de Mesa':'Sessão Principal'} · ${esc(o.why)} <span class="muted">(${dlong(src.date)}, ${dur(secs)})</span></span></label>`; }).join('');
  if(keepScroll) window.scrollTo(0,y); }

/* ====================== EVENTOS ====================== */
document.addEventListener('change', e=>{
  const t=e.target;
  if(t.id==='backup-file'){ const f=t.files&&t.files[0]; if(!f) return; const rd=new FileReader();
    rd.onload=()=>{ try{ const o=JSON.parse(rd.result); if(!o||(o.v!==2&&o.v!==3)||typeof o.done!=='object') throw new Error('formato');
        state.done={}; state.log={}; applyState(o); persist(); currentMonth=null; refresh(); backupMsg('Backup restaurado.'); }
      catch(err){ backupMsg('Esse arquivo não é um backup deste plano. Escolha o arquivo .json baixado em "Baixar backup".'); }
      t.value=''; };
    rd.onerror=()=>backupMsg('Não deu para ler o arquivo. Tente de novo.'); rd.readAsText(f); return; }
  if(t.matches('input[type="checkbox"][data-id]')){ const id=t.dataset.id; if(t.checked) state.done[id]=todayISO; else delete state.done[id]; persist(); refresh(true); return; }
  if(t.matches('input[type="checkbox"][data-act]')){ const key=t.dataset.key;
    if(t.dataset.act==='adv'){ const P=logTotal(key); const to=+t.dataset.to; if(to>P) addLog(todayISO,key,to-P); }
    else { const iso=t.dataset.iso; const v=+((state.log[iso]||{})[key])||0; if(v) addLog(iso,key,-v); }
    persist(); refresh(true); return; }
  if(t.id==='start-date'&&t.value){ state.start=t.value; currentMonth=null; persist(); refresh(); return; }
  if(t.id==='end-date'&&t.value){ state.end=t.value; currentMonth=null; persist(); refresh(); return; }
  if(t.dataset&&t.dataset.opt){ const id=+t.dataset.opt; if(t.checked) delete state.skip[id]; else state.skip[id]=1; persist(); refresh(true); return; }
  if(t.name==='track'){ state.track=t.value; persist(); refresh(true); return; }
  if(t.name==='sunday'){ state.sunday=t.value; persist(); refresh(true); return; }
  if(t.id==='pg-book'){ const bk=+t.value; const n=document.getElementById('pg-num'); n.max=BOOKS[bk].pages; n.value=Math.min(BOOKS[bk].pages, Math.max(0, PLAN.pace.pg.P-BOOK_OFFSET[bk])); return; }
});
document.addEventListener('click', e=>{
  const mb=e.target.closest('.months button'); if(mb){ currentMonth=+mb.dataset.month; showTab('plano'); return; }
  if(e.target.id==='pg-save'){ const bk=+document.getElementById('pg-book').value; const n=Math.round(+document.getElementById('pg-num').value);
    if(!isFinite(n)||n<0||n>BOOKS[bk].pages){ document.getElementById('pg-msg').textContent='Digite uma página entre 0 e '+BOOKS[bk].pages+'.'; return; }
    const target=BOOK_OFFSET[bk]+n; addLog(todayISO,'pg',target-logTotal('pg')); persist(); refresh(true);
    const m=document.getElementById('pg-msg'); if(m) m.textContent='Registrado. As metas dos próximos dias foram recalculadas.'; return; }
  if(e.target.id==='ch-save'){ const b=+document.getElementById('ch-book').value; const c=Math.round(+document.getElementById('ch-num').value); const refs=PLAN.refs;
    if(!isFinite(c)||c<0){ document.getElementById('ch-msg').textContent='Digite um capítulo válido.'; return; }
    let idx=-1; for(let i=0;i<refs.length;i++){ if(refs[i][0]===b && refs[i][1]<=c) idx=i; }
    let target; if(idx>=0) target=idx+1; else target=refs.findIndex(r=>r[0]===b);
    if(target<0) target=0; addLog(todayISO,'ch',target-logTotal('ch')); persist(); refresh(true);
    const m=document.getElementById('ch-msg'); if(m) m.textContent='Registrado. As leituras dos próximos dias foram recalculadas.'; return; }
  if(e.target.id==='backup-save'){
    if(!DL){ backupMsg('Baixar arquivos não está disponível aqui. Abra este link no navegador do computador.'); return; }
    DL.save({filename:'backup-plano-bssm-'+todayISO+'.json', data:backupText()})
      .then(()=>backupMsg('Backup baixado. No arquivo do computador, use Restaurar backup para levar este progresso para lá.'))
      .catch(err=>backupMsg(err&&err.code==='declined'?'Download cancelado.':'Não deu para baixar agora. Tente de novo em instantes.'));
    return; }
  if(e.target.id==='backup-load'){ document.getElementById('backup-file').click(); return; }
  if(e.target.id==='reset'){ e.target.hidden=true; document.getElementById('reset-yes').hidden=false; document.getElementById('reset-no').hidden=false; return; }
  if(e.target.id==='reset-no'||e.target.id==='reset-yes'){ if(e.target.id==='reset-yes'){ state.done={}; state.log={}; persist(); refresh(); }
    document.getElementById('reset').hidden=false; document.getElementById('reset-yes').hidden=true; document.getElementById('reset-no').hidden=true; }
});
function route(){ const h=(location.hash||'').replace('#',''); showTab(['plano','relatorio','biblia','livros'].includes(h)?h:'plano'); }
window.addEventListener('hashchange', route);

loadLocal();
const h0=(location.hash||'').replace('#',''); if(['plano','relatorio','biblia','livros'].includes(h0)) currentTab=h0;
refresh();
saveLocal();
connect();
})();
