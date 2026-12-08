{
/* ================= DATA ================= */
const CAT=[['bigasan','Bigasan'],['print','Printing'],['almusal','Pang-almusal'],['meryenda','Meryenda'],['inumin','Inumin'],['ulam','Ulam at de-lata'],['rekado','Rekado'],['ligo','Pampaligo'],['linis','Panlinis ng bahay'],['iba','Iba pa']];
// d: s = estante, h = sabitan, j = garapon. lv is hidden from the player.
const ITEMS=[
 {id:'pandesal',n:'Pandesal',cat:'almusal',p:3,c:2,pack:12,lv:1,st:12,d:'s'},
 {id:'kape',n:'Kape 3-in-1',cat:'almusal',p:8,c:5,pack:10,lv:1,st:8,d:'h'},
 {id:'asukal',n:'Asukal (tingi)',cat:'almusal',p:15,c:11,pack:8,lv:1,st:5,d:'s'},
 {id:'itlog',n:'Itlog',cat:'almusal',p:10,c:7,pack:12,lv:1,st:8,d:'s'},
 {id:'gatas',n:'Gatas (sachet)',cat:'almusal',p:12,c:8,pack:10,lv:2,st:6,d:'h'},
 {id:'kendi',n:'Kendi',cat:'meryenda',p:1,c:.5,pack:30,lv:1,st:30,d:'j'},
 {id:'chichirya',n:'Chichirya',cat:'meryenda',p:15,c:10,pack:10,lv:2,st:6,d:'h'},
 {id:'biskwit',n:'Biskwit',cat:'meryenda',p:2,c:1,pack:30,lv:2,st:20,d:'j'},
 {id:'polvoron',n:'Polvoron',cat:'meryenda',p:5,c:3,pack:24,lv:3,st:12,d:'j'},
 {id:'ensaymada',n:'Ensaymada',cat:'meryenda',p:12,c:8,pack:8,lv:2,st:5,d:'s'},
 {id:'bigas',n:'Bigas (kilo)',cat:'ulam',p:50,c:42,pack:10,lv:2,st:6,d:'s'},
 {id:'softdrinks',n:'Softdrinks',cat:'inumin',p:20,c:15,pack:6,lv:2,st:5,d:'s'},
 {id:'juice',n:'Juice (sachet)',cat:'inumin',p:10,c:6,pack:10,lv:2,st:6,d:'h'},
 {id:'yelo',n:'Yelo',cat:'inumin',p:5,c:2,pack:10,lv:2,st:6,d:'s'},
 {id:'sardinas',n:'Sardinas',cat:'ulam',p:25,c:19,pack:6,lv:1,st:5,d:'s'},
 {id:'noodles',n:'Instant mami',cat:'ulam',p:15,c:11,pack:8,lv:1,st:6,d:'s'},
 {id:'cornedbeef',n:'Corned beef',cat:'ulam',p:40,c:31,pack:6,lv:3,st:3,d:'s'},
 {id:'toyo',n:'Toyo (tingi)',cat:'rekado',p:6,c:3,pack:10,lv:1,st:6,d:'s'},
 {id:'suka',n:'Suka',cat:'rekado',p:12,c:8,pack:6,lv:1,st:4,d:'s'},
 {id:'asin',n:'Asin',cat:'rekado',p:8,c:5,pack:8,lv:1,st:4,d:'s'},
 {id:'patis',n:'Patis',cat:'rekado',p:14,c:10,pack:6,lv:3,st:4,d:'s'},
 {id:'mantika',n:'Mantika (tingi)',cat:'rekado',p:12,c:8,pack:10,lv:3,st:5,d:'s'},
 {id:'bawang',n:'Bawang',cat:'rekado',p:5,c:3,pack:12,lv:3,st:8,d:'s'},
 {id:'shampoo',n:'Shampoo sachet',cat:'ligo',p:7,c:5,pack:10,lv:1,st:8,d:'h'},
 {id:'sabon',n:'Sabong pampaligo',cat:'ligo',p:25,c:19,pack:6,lv:1,st:4,d:'s'},
 {id:'toothpaste',n:'Toothpaste sachet',cat:'ligo',p:10,c:7,pack:10,lv:3,st:6,d:'h'},
 {id:'panlaba',n:'Sabong panlaba',cat:'linis',p:10,c:7,pack:10,lv:3,st:6,d:'h'},
 {id:'panghugas',n:'Panghugas ng plato',cat:'linis',p:8,c:5,pack:10,lv:3,st:6,d:'h'},
 {id:'pampaputi',n:'Pampaputi (bleach)',cat:'linis',p:18,c:13,pack:6,lv:3,st:3,d:'s'},
 {id:'tasty',n:'Tinapay (tasty)',cat:'almusal',p:45,c:36,pack:6,lv:2,st:3,d:'s'},
 {id:'tubig',n:'Mineral water',cat:'inumin',p:15,c:10,pack:12,lv:2,st:6,d:'s'},
 {id:'mani',n:'Adobong mani',cat:'meryenda',p:10,c:6,pack:10,lv:2,st:6,d:'h'},
 {id:'cubes',n:'Pampalasa (cubes)',cat:'rekado',p:6,c:4,pack:12,lv:2,st:8,d:'h'},
 {id:'kondensada',n:'Kondensada',cat:'almusal',p:38,c:30,pack:6,lv:3,st:3,d:'s'},
 {id:'sotanghon',n:'Sotanghon',cat:'ulam',p:18,c:13,pack:8,lv:3,st:4,d:'s'},
 {id:'kornik',n:'Kornik',cat:'meryenda',p:8,c:5,pack:10,lv:3,st:6,d:'h'},
 {id:'ketchup',n:'Ketchup (sachet)',cat:'rekado',p:5,c:3,pack:12,lv:3,st:8,d:'h'},
 {id:'sipilyo',n:'Sipilyo',cat:'ligo',p:25,c:18,pack:6,lv:3,st:3,d:'h'},
 {id:'barsabon',n:'Sabong panlaba (bar)',cat:'linis',p:25,c:19,pack:6,lv:3,st:3,d:'s'},
 {id:'baterya',n:'Baterya',cat:'iba',p:15,c:10,pack:8,lv:3,st:4,d:'s'},
 {id:'luncheon',n:'Luncheon meat',cat:'ulam',p:55,c:44,pack:6,lv:4,st:3,d:'s'},
 {id:'dinorado',n:'Dinorado',unit:'kilo',cat:'bigasan',p:56,c:46,pack:25,lv:3,st:10,d:'b'},
 {id:'sinandomeng',n:'Sinandomeng',unit:'kilo',cat:'bigasan',p:50,c:41,pack:25,lv:3,st:10,d:'b'},
 {id:'malagkit',n:'Malagkit',unit:'kilo',cat:'bigasan',p:70,c:58,pack:25,lv:3,st:5,d:'b'},
 {id:'xerox',n:'Xerox (short)',unit:'kopyang',cat:'print',p:3,c:1,pack:100,lv:4,st:50,d:'p'},
 {id:'printa4',n:'Print (A4)',unit:'kopyang',cat:'print',p:5,c:2,pack:100,lv:4,st:50,d:'p'},
 {id:'printlong',n:'Print (long)',unit:'kopyang',cat:'print',p:10,c:4,pack:100,lv:4,st:50,d:'p'},
 {id:'b2b',n:'Print (back-to-back)',unit:'kopyang',cat:'print',p:20,c:8,pack:100,lv:4,st:30,d:'p'},
 {id:'kandila',n:'Kandila',cat:'iba',p:5,c:3,pack:12,lv:2,st:6,d:'s'},
 {id:'posporo',n:'Posporo',cat:'iba',p:2,c:1,pack:20,lv:2,st:10,d:'s'},
 {id:'loadcard',n:'Load card',cat:'iba',p:22,c:20,pack:10,lv:4,st:5,d:'s'},
 {id:'monay',n:'Monay',cat:'almusal',p:4,c:2,pack:12,lv:1,st:10,d:'s'},
 {id:'pancit',n:'Pancit canton',cat:'ulam',p:16,c:12,pack:10,lv:1,st:6,d:'s'},
 {id:'choco',n:'Choco drink (sachet)',cat:'almusal',p:9,c:6,pack:10,lv:1,st:8,d:'h'},
 {id:'cupmami',n:'Cup noodles',cat:'ulam',p:25,c:19,pack:6,lv:2,st:4,d:'s'},
 {id:'tuna',n:'Tuna (de-lata)',cat:'ulam',p:32,c:25,pack:6,lv:2,st:4,d:'s'},
 {id:'tsitsaron',n:'Tsitsaron',cat:'meryenda',p:12,c:8,pack:10,lv:2,st:6,d:'h'},
 {id:'paminta',n:'Paminta (sachet)',cat:'rekado',p:4,c:2,pack:12,lv:2,st:8,d:'h'},
 {id:'conditioner',n:'Conditioner sachet',cat:'ligo',p:7,c:5,pack:10,lv:2,st:8,d:'h'},
 {id:'lighter',n:'Lighter',cat:'iba',p:20,c:14,pack:10,lv:2,st:4,d:'s'},
 {id:'sago',n:"Sago't gulaman",cat:'inumin',p:15,c:9,pack:10,lv:3,st:5,d:'s'},
 {id:'alcohol',n:'Alcohol (maliit)',cat:'ligo',p:35,c:27,pack:6,lv:3,st:3,d:'s'},
 {id:'napkin',n:'Napkin',cat:'ligo',p:8,c:5,pack:10,lv:3,st:6,d:'h'}];
const STAGES=[
 {cust:5,happy:3,letter:"Apo, salamat at ikaw muna ang bahala sa tindahan habang nagpapahinga ako. Nandiyan na ang mga pangunahing bilihin: pandesal, kape, asukal, itlog, sardinas, toyo, suka, at iba pa. Bilangin mong mabuti ang sukli, at alagaan mo si Mingming na pusa. — Lola Iska"},
 {cust:7,happy:4,letter:"Apo, nagpadala ako ng meryenda at inumin: chichirya, biskwit, ensaymada, softdrinks, juice, at yelo. May bigas na rin, per kilo! Nagpadala rin ako ng kandila at posporo. Kapag nag-brownout, siguradong hahanapin 'yan. Kulang na ang sabitan, kaya ikaw na ang mag-ayos kung alin ang ilalabas. At ingat kina Marites at Lorna, magkaribal 'yang dalawa. Kung may mangungutang, isulat mo sa listahan! — Lola Iska"},
 {cust:9,happy:5,letter:"Apo, dumating na ang panlinis ng bahay at mga rekado: sabong panlaba, panghugas, pampaputi, patis, mantika, at bawang. May polvoron pa sa garapon! Ayusin mo ang estante ayon sa gusto mo. Ang suking madaling makahanap, masayang suki! — Lola Iska"},
 {cust:10,happy:6,letter:"Apo, may bago ulit: load card! Marami nang nagpapa-load sa kanto. Ipinagmamalaki kita. — Lola Iska"}];
/* Kabanata 1: twelve hand-tuned days. Each day teaches one thing, then tests it.
   c = customers, pat = patience drain multiplier, mx = max items per order, lv = store level unlocked,
   f = features switched on from this day, ev = scripted event, nw = what Lola tells you is new. */
const CH_DAYS=12;
const LEVELS=[
 {c:6,pat:.55,mx:1,lv:1,f:[],nw:'Isa-isang bilihin lang muna. Tapikin ang paninda, iabot, tapos bilangin ang sukli.'},
 {c:7,pat:.65,mx:1,lv:1,f:['plastik'],nw:'Bago: plastik. Pakinggan ang suki: kapag marami o mabigat, gusto nila ng supot.'},
 {c:8,pat:.7,mx:2,lv:1,f:['kwento'],nw:'Bago: kwentuhan at dalawang bilihin. Mahalaga ang magandang sagot sa suki.'},
 {c:9,pat:.75,mx:2,lv:2,f:['utang','reklamo','biro'],nw:'Bago: utang sa Listahan, at mga makulit na reklamo. Dumating na rin sina Marites at Lorna.'},
 {c:9,pat:.8,mx:2,lv:2,f:[],ev:'ulan',nw:'Uulan daw ngayon. Kaunti ang suki, pero hahanapin ang kape at mami.'},
 {c:10,pat:.85,mx:2,lv:2,f:['peke'],nw:'Bago: pekeng pera. Mas maputla ang kulay at walang mukha. Pindutin ang "Peke \'yan!"'},
 {c:10,pat:.9,mx:2,lv:3,f:[],nw:'Bukas na ang bigasan! Per kilo ang bigas, at may bagong rekado at panlinis.'},
 {c:11,pat:.95,mx:3,lv:3,f:[],ev:'brownout',nw:'May brownout mamaya. Ihanda ang kandila at posporo. Hanggang tatlong bilihin na ang order.'},
 {c:12,pat:1,mx:3,lv:3,f:[],nw:'Mas mabilis mainip ang suki ngayon. Ayusin ang estante para madaling hanapin.'},
 {c:13,pat:1,mx:3,lv:4,f:[],nw:'Dumating na ang printer! Xerox at print, at may load card na rin.'},
 {c:15,pat:1.05,mx:3,lv:4,f:[],ev:'fiesta',nw:'Fiesta bukas! Maraming suki. Mag-stock ng softdrinks, yelo at chichirya.'},
 {c:15,pat:1.1,mx:3,lv:4,f:[],fin:1,nw:'Huling araw ng kabanata. May espesyal na bisita mamayang hapon…'}];
const DAYNAME=['Unang araw sa counter','Supot at sukli','Kwentuhan sa kanto','Ang Listahan','Tag-ulan','Matalas na mata','Bukas na ang bigasan','Brownout!','Siksikan sa hapon','Xerox, print, load','Fiesta sa barangay','Pagbabalik ni Lola'];
const LOLA_KW={q:'Apo! Nakauwi na ako. Dumaan muna ako bago umuwi. Ang ganda na ng tindahan, ha? Kumusta ka naman dito?',a:[['Masaya po, Lola. Ang dami kong natutunan!','Ipinagmamalaki kita, apo. Sa\'yo na muna ang tindahan, ha? Pabili nga pala…',2,20],['Mahirap po pala, pero kinaya ko!','Ganyan talaga, apo. Kaya mo \'yan. Teka, pabili nga…',2,15]]};
const ALLF=['plastik','kwento','utang','reklamo','biro','peke'];
const L=()=>S.day<=CH_DAYS?LEVELS[S.day-1]:{c:Math.min(20,15+Math.floor((S.day-CH_DAYS)/3)),pat:1.15,mx:3,lv:S.lvl,f:[],free:1};
const feat=k=>{if(S.day>CH_DAYS)return true;for(let d=0;d<S.day;d++)if(LEVELS[d].f.includes(k))return true;return false};
const goals=()=>{const l=L();return{serve:Math.ceil(l.c*.6),happy:Math.ceil(l.c*.6)}};
const UPS=[
 {id:'bander',n:'Banderitas',d:'Mas masaya ang tindahan: +2 suki bawat araw',cost:150},
 {id:'radyo',n:'Radyo',d:'Minsan nagbibigay ng tip ang suki',cost:200},
 {id:'sabitan',n:'Dagdag na sabitan',d:'+2 sabitan para sa sachet at chichirya',cost:220},
 {id:'garapon',n:'Isa pang garapon',d:'+1 garapon sa counter',cost:120}];
const LOLA={n:'Lola Iska',st:'lola',h:'#dcdcdc',b:'#e7a1b8',s:'#d9a37a',fl:1,r:2};
const PEOPLE=[
 {n:'Aling Nena',st:'bun',h:'#9a9a9a',b:'#b85c8a',s:'#e0a57a',r:3.5,lv:1},
 {n:'Mang Tonyo',st:'short',h:'#2c1b12',b:'#4f7fb0',s:'#b97a50',r:4,lv:1,adult:1},
 {n:'Junjun',st:'cap',h:'#2c1b12',b:'#f2b632',s:'#d9956a',r:5,kid:1,lv:1},
 {n:'Ate Bea',st:'pony',h:'#3a2216',b:'#5aa37a',s:'#eab08a',r:4,lv:1},
 {n:'Lolo Pido',st:'bald',h:'#eee',b:'#8a7a6a',s:'#c98a5e',r:2.5,lv:1,adult:1},
 {n:'Aling Marites',st:'curly',h:'#4a2a1a',b:'#e06a6a',s:'#e0a57a',r:6,rek:1,lv:2,fl:1},
 {n:'Mareng Lorna',st:'bob',h:'#2c1b12',b:'#8a6ad0',s:'#c98a5e',r:5,lv:2},
 {n:'Kuya Jhay',st:'spiky',h:'#1a120c',b:'#4a4a5a',s:'#a8714a',r:4.5,lv:3,adult:1},
 {n:'Mang Ben',st:'short',h:'#2c1b12',b:'#eeeae0',s:'#a8714a',r:3.5,lv:1,adult:1,towel:1},
 {n:'Ate Joy',st:'turban',h:'#3a2216',b:'#f2b632',s:'#e0a57a',r:4.5,lv:1},
 {n:'Mimay',st:'pigtail',h:'#2c1b12',b:'#f49ac1',s:'#d9956a',r:5.5,kid:1,lv:1},
 {n:'Lolo Berto',st:'bald',h:'#ddd',b:'#5a7a5a',s:'#b07a52',r:3,lv:2,adult:1,towel:1},
 {n:'Kuya Nonoy',st:'spiky',h:'#2c1b12',b:'#f4f4f4',s:'#c98a5e',r:5,lv:2}];
const RELS=[['Aling Marites','Mareng Lorna','rival','Magkaribal'],['Lolo Pido','Mang Tonyo','friend','Magkalaro sa dama'],['Ate Bea','Junjun','family','Mag-ina'],['Aling Nena','Lolo Pido','friend','Magkababata'],['Kuya Jhay','Ate Bea','friend','Magkatrabaho'],['Mang Ben','Ate Joy','family','Mag-asawa'],['Mimay','Junjun','friend','Magkalaro'],['Lolo Berto','Lolo Pido','rival','Magkaribal sa dama'],['Kuya Nonoy','Ate Bea','family','Magkapatid']];
const KW={
 'Aling Marites':[{q:'Alam mo ba, si Mareng Lorna, may bagong cellphone na naman! Saan kaya galing ang pera?',a:[['Talaga po? Kwento pa!','Ay naku, mahabang kwento! Sa susunod, ikukwento ko lahat.',1,5],['Baka po pinag-ipunan niya.','Hmp! Kampi ka pala kay Lorna!',-1,-12]]}],
 'Mareng Lorna':[{q:'Si Marites ba ang nandito kanina? Ano ang sinabi niya tungkol sa akin?',a:[['Wala po, bumili lang siya.','Mabuti naman. Tahimik ka, gusto ko \'yan.',1,6],['Marami po siyang kwento…','Sabi ko na nga ba! Hay naku, ang babaeng \'yon.',-1,-10]]}],
 'Lolo Pido':[{q:'Noong panahon ko, apo, beinte singko sentimos lang ang pandesal!',a:[['Talaga po, Lolo? Ang mura!','Oo! At mas malaki pa noon. Mabait kang bata.',1,10],['Iba na po ngayon, Lolo.','Oo nga… iba na talaga ngayon.',0,-6]]}],
 'Mang Tonyo':[{q:'Nakita mo ba si Pido? Tatalunin ko siya sa dama mamaya!',a:[['Kaya n\'yo po \'yan!','Haha! Sabi mo \'yan, ha. Ililibre kita ng kape kapag nanalo ako.',1,8],['Si Lolo Pido po ang magaling.','Aba! Kampi ka pala sa kanya.',-1,-8]]}],
 'Junjun':[{q:'Pwede po bang dagdagan ng isang kendi? Kulang po kasi ang baon ko…',a:[['Sige, libre na \'yung isa.','Yehey! Salamat po! Ikukwento ko kay Nanay!',2,10,'libre'],['Pasensya na, bawal ang libre.','Okay lang po…',0,-6]]}],
 'Ate Bea':[{q:'Pagod na pagod ako sa trabaho. Ang init pa!',a:[['Pahinga po muna kayo sa lilim.','Salamat, ang bait mo. Sana lahat ng tindahan ganito.',1,10],['Bili na po kayo, may pila pa.','Ay, sige… pasensya na.',-1,-10]]}],
 'Aling Nena':[{q:'Kumusta na ang Lola Iska mo? Miss ko na ang kwentuhan namin dito.',a:[['Okay na po siya, nagpapahinga lang.','Salamat sa Diyos! Pakisabi, dadalaw ako.',1,10],['Hindi ko po alam eh.','Ay… kumustahin mo ang lola mo, apo.',-1,-8]]}],
 'Mang Ben':[{q:'Kakagising ko lang, apo. Kape muna bago ang lahat!',a:[['Sige po, gising na gising tayo!','Haha! Ikaw talaga, ang sigla mo.',1,8],['Tanghali na po, Mang Ben.','Aba, pinagsasabihan mo ako?',-1,-8]]}],
 'Ate Joy':[{q:'Kaliligo ko lang, kaya naka-tuwalya pa ako. Huwag mo akong pagtawanan, ha!',a:[['Bagay po sa inyo!','Bolero! Pero salamat.',1,8],['Hehe, para po kayong ice cream.','Ay grabe ka!',-1,-10]]}],
 'Mimay':[{q:'May sticker po ba kayo? Kahit isa lang…',a:[['Wala, pero heto, ngiti na lang!','Hihi, sige po!',1,6],['Wala po kaming ganyan.','Okay po…',0,-4]]}],
 'Lolo Berto':[{q:'Sabi ni Pido, siya raw ang hari ng dama. Hah! Ako ang tunay na hari!',a:[['Kayo po ang hari, Lolo!','Tama! Matalino kang bata.',1,10],['Si Lolo Pido po ang nanalo kahapon.','Daya! Hindi totoo \'yan!',-1,-10]]}],
 'Kuya Nonoy':[{q:'May exam kami bukas. Pa-sweet muna para sipagin mag-aral.',a:[['Kaya mo \'yan, galingan mo!','Salamat! Pag pumasa ako, babalik ako.',1,8],['Mag-aral ka na lang kesa kumain.','Grabe naman…',-1,-6]]}],
 'Kuya Jhay':[{q:'Pare, may liga mamaya sa court. Nood ka?',a:[['Sige po, pagkasara ng tindahan!','Ayos! Kita tayo doon.',1,6],['Busy po ako sa tindahan.','Sipag mo naman. Respeto.',0,0]]}]};
const STORY={
 'Kuya Nonoy':[{at:4,q:'Bukas na ang exam ko sa Math. Kinakabahan ako!',a:[["Kaya mo 'yan! Mag-review ka lang.",'Salamat! Gagalingan ko talaga.',1,8],['Sana pumasa ka.','Sana nga…',0,2]]},{at:9,q:'PUMASA AKO! Salamat sa pagpapalakas ng loob ko!',a:[['Congrats, Nonoy! Libre na ang isang kendi mo!','Yehey! Hindi kita makakalimutan!',2,15,'libre'],['Galing mo!','Salamat!',1,10]],album:'Pumasa si Kuya Nonoy sa exam!'}],
 'Lolo Pido':[{at:6,q:'Apo, may dama tournament sa plaza sa Sabado. Kami ni Berto ang finals!',a:[["Galingan n'yo po, Lolo!",'Hehe, para sa\'yo ang panalo ko!',1,10],['Si Lolo Berto po ang mananalo.','Aba, aba!',-1,-8]],album:'Dama finals: Lolo Pido laban kay Lolo Berto'}],
 'Ate Joy':[{at:6,q:'Anibersaryo namin ni Ben bukas! Ano kaya ang magandang regalo?',a:[["Lutuan n'yo po ng paborito niya!",'Ay, tama! Salamat sa idea!',1,10],['Bulaklak po siguro.','Pwede rin…',0,4]],album:'Anibersaryo nina Mang Ben at Ate Joy'}],
 'Mimay':[{at:5,q:"Ginuhit kita! Para sa'yo po ito.",a:[['Wow, ang ganda! Salamat, Mimay!','Hihi! Idikit mo po sa tindahan, ha!',2,15],['Salamat.','Hehe…',1,5]],album:'Ang guhit ni Mimay'}],
 'Aling Marites':[{at:8,q:"Psst… nagbati na kami ni Lorna. Huwag mong ipagsabi, ha!",a:[['Masaya po ako para sa inyo!',"Ikaw lang ang pinagsabihan ko, ha!",2,12],['Ikukwento ko po kay Aling Nena!','HOY! Huwag!',-2,-15]],album:'Nagbati sina Marites at Lorna'}],
 'Aling Nena':[{at:7,q:'Apo, dumalaw ako kay Lola Iska kahapon. Ipinagmamalaki ka raw niya!',a:[['Salamat po sa pagdalaw!','Walang anuman. Para ka nang apo ko rin.',2,12],['Talaga po?','Oo naman!',1,6]],album:'Dumalaw si Aling Nena kay Lola Iska'}]};
const PICK=a=>a[Math.floor(Math.random()*a.length)];
const BIRO=[
 {q:'Apo, bakit parang lumiit ang pandesal mo? Dati kasinlaki ng kamao ko!',a:[['Lumaki lang po siguro ang kamao n\'yo!','Hahaha! Ikaw talaga, ang kulit mo!',1,10],['Pati po pandesal nagda-diet ngayon.','Hay naku, pati tinapay may problema! Hahaha!',1,6],['Ganyan na po talaga.','Hmp.',0,-4]]},
 {q:'Bakit walang Wi-Fi dito? Paano ako magcha-chat habang naghihintay?',a:[['Ang password po: bumili-ka-muna.','Hahaha! Sige na nga, bibili na ako!',1,10],['Ako na lang po ang tingnan n\'yo, mas maganda pa sa cellphone.','Ay, ang lakas ng loob! Hahaha!',1,8],['Wala po talaga.','Sayang naman.',0,-3]]},
 {q:'Ang tamis ng kendi mo, pati bulsa ko nagka-diabetes!',a:[['Libre na po ang ngiti ko, pampaasim!','Hahaha, sige na nga!',1,9],['Kendi po \'yan, hindi ampalaya.','Hahaha! Oo nga naman.',1,7],['Huwag na lang po kayong bumili.','Aba, ang sungit!',-1,-8]]},
 {q:'May pusa kahapon sa estante mo, nakaupo sa sardinas! Kasama ba \'yon sa presyo?',a:[['Si Mingming po, libre ang pa-cute!','Hahaha! Ang cute nga niya!',1,10],['Bantay po \'yon ng sardinas.','Hahaha! Kaya pala!',1,8],['Hindi ko po alam \'yan.','Hmm, sige.',0,-2]]},
 {q:'Puro barya ang sukli mo! Para akong may dalang alkansya pauwi!',a:[['Simula na po ng ipon n\'yo, ako pa ang nag-umpisa!','Hahaha, oo nga, salamat!',1,9],['Pabigat po para hindi kayo liparin ng hangin.','Hahaha! Ang galing mong magpalusot!',1,8],['Wala po kasing papel.','Ah, ganoon ba.',0,-2]]},
 {q:'Nag-diet ako, pero dito ako laging napapadaan. Kasalanan mo \'to!',a:[['Kaya nga po may mineral water din ako!','Hahaha, sige, isang tubig na rin!',1,10],['Tindahan po talaga ito ng tukso, pasensya!','Hahaha! Totoo \'yan!',1,8],['Kayo po ang may problema.','Aray ko!',-1,-8]]},
 {q:'Ang tagal mong sumagot sa "Pabili po!" Akala ko tulog ka!',a:[['Nagme-meditate po ako. Templo po ang tindahang ito.','Hahaha! Ang lalim mo naman!',1,9],['Nag-iipon po ako ng lakas para sa ngiti ko.','Hahaha! Ang ganda nga ng ngiti mo!',1,8],['Busy po ako.','Ay, sige.',0,-3]]},
 {q:'Ang lamig ng softdrinks mo, nanigas ang ngipin ko!',a:[['Ibig sabihin po, sariwa ang lamig!','Hahaha! Sige, isa pa nga!',1,9],['Libreng pampamanhid na po bago magpabunot.','Hahaha! Loko ka!',1,8],['Inumin n\'yo po nang dahan-dahan.','Sige na nga.',0,1]]},
 {q:'Bakit "Lola" ang pangalan ng tindahan, e ang bata mo pa?',a:[['Lola po sa puso, apo sa itsura!','Hahaha! Ang bolero mo!',2,12],['Para po mukhang may karanasan.','Hahaha! Matalino!',1,8],['Kay Lola Iska po talaga ito.','Ah, oo nga.',0,2]]},
 {q:'Ang liit ng plastik mo, hindi kasya ang mga problema ko!',a:[['Pang-paninda lang po, hindi pang-problema.','Hahaha! Ang hugot mo!',1,10],['Dodoblehin ko na po para sa inyo!','Ay, salamat, ang bait!',1,8],['Magdala po kayo ng bayong.','Hmp, sige na.',0,-2]]},
 {q:'Napanaginipan kita kagabi. Ang mahal daw ng itlog mo!',a:[['Bangungot po \'yon. Sa totoo, mura!','Hahaha! Sige, patingin nga!',1,10],['Sa panaginip lang po ako nagtataas ng presyo.','Hahaha! Ang kulit mo!',1,8],['Panaginip lang po \'yon.','Sabagay.',0,0]]},
 {q:'Bakit ang ingay ng tricycle sa labas? Ikaw ba ang nagpatawag?',a:[['Opo, background music po ng tindahan.','Hahaha! Bagay sa\'yo!',1,8],['Siya po ang pinakamaingay kong suki.','Hahaha!',1,7],['Hindi ko po hawak \'yan.','Sabagay.',0,0]]},
 {q:'Apo, ang dami mong paninda. Pang-mall na \'to, ah! May escalator ba?',a:[['Meron po, hagdan sa likod. Manual nga lang!','Hahaha! Ang kulit!',1,10],['Mini-mall po, maxi-ngiti!','Hahaha! Ang cute mo!',1,8],['Wala po.','Ah, okay.',0,-1]]},
 {q:'Bakit ang presyo mo may 50 sentimos pa? Saan ako kukuha ng sentimos?',a:[['Sa alkansya po ng pamangkin n\'yo!','Hahaha! Lagot ako!',1,9],['Bilugin na lang po natin, para sa\'yo!','Ay, salamat, ang bait!',1,10],['Kayo po ang bahala.','Hmp.',0,-3]]}];
const RK={
 wrong:["Hindi po 'yan ang sabi ko! {o} po.","Ano ba 'yan, bingi ka ba? {o} kako!","Ay, iba 'yan! {o} ang kailangan ko.","Naku, mali na naman! {o} po."],
 kulang:["Kulang po ng ₱{x} ang sukli ko!","Hoy, ₱{x} pa ang kulang! Akala mo hindi ko bibilangin?","Teka, kulang ng ₱{x}! Bilangin mo ulit.","Aba, may ₱{x} pang kulang. Ingat sa pagbilang, ha!"],
 wala:["Ay, wala ba? Sayang… sa susunod na lang.","Lagi na lang walang ganyan dito!","Ano ba 'yan, wala na naman. Sa kabila na lang ako.","Hay, sige na nga, sa susunod na lang."],
 tagal:["Ang tagal naman! Sa kabilang tindahan na lang ako.","Inabot na ako ng siyam-siyam dito!","Naku, nilanggam na ako sa paghihintay!","Male-late na ako, ang bagal!"],
 bilis:["Bilisan mo naman, may niluluto pa ako!","Dali-dali, nasusunog na ang sinaing ko!","Bilis-bilis, may dyip pa akong hahabulin!"],
 pasko:["Maligayang Pasko, apo! Nagsimbang gabi ka na ba?","Ang ganda ng parol ninyo, apo!","Ilang tulog na lang, Pasko na!","Pang-noche buena ko 'to, apo. Bibingka na lang ang kulang.","Mangangaroling ang mga bata mamaya, apo. Maghanda ka ng barya!"],
 random:["Ang daming langaw dito, apo!","Bakit ang mahal na ng lahat ngayon?","Kahapon walang barya si Lola, sana ngayon meron!","Ang alikabok ng daan, kakaligo ko lang!"],
 init:["Ang init-init dito, wala bang bentilador?"],
 tahimik:["Ang tahimik naman dito, wala bang radyo?"],
 pila:["Uy, ang tagal ng chismisan diyan!","Ako naman po! Kanina pa ako nakapila.","Pakibilisan po, mainit dito sa labas!","Hay naku, nagkwentuhan pa!"],
 waited:["Sa wakas, ako na! Kanina pa ako nakapila.","Ang haba ng pila, apo. ","Muntik na akong umuwi sa haba ng chismisan kanina! "]};
RK.wrong.push("Hay naku, salamin ba ang kailangan mo o ako? {o} nga!","Mali! Pag inuwi ko 'to, papagalitan ako. {o} po!");
RK.tagal.push("Tinubuan na ako ng ugat dito sa harap!","Ang bagal, parang pila sa munisipyo!");
RK.wala.push("Wala? E ano'ng tinda n'yo, hangin?","Tindahan ba 'to o display lang?");
RK.kulang.push("Hindi ako papayag na kulang ng ₱{x}, pinaghirapan ko 'yan!");
const RKX={
 kid:{wrong:["Hindi po 'yan! Papagalitan po ako ni Nanay! {o} po!"],tagal:["Sabi ni Nanay, bawal daw ako paghintayin nang matagal!","Uuwi na po ako, hinahanap na ako!"],wala:["Waaah, wala po?","Sige po, sa kabila na lang po."],kulang:["Kulang po ng ₱{x}! Bibilangin po ni Nanay 'yan!"]},
 lolo:{wrong:["Apo, matanda na ako pero hindi pa ako ulyanin. {o} ang sabi ko!"],tagal:["Noong panahon namin, mabilis ang tindera!","Apo, baka abutan na ako ng kaarawan ko dito."],wala:["Noong panahon ni Iska, laging meron niyan!"],kulang:["Kulang ng ₱{x}, apo. Kahit matanda ako, marunong pa akong magbilang!"]},
 marites:{wrong:["Ay naku, ikukwento ko 'to sa buong barangay! {o} kako!"],tagal:["Ang tagal! Ipo-post ko 'to sa group chat ng barangay!","Kung ganito kabagal, kay Lorna na lang ako bibili!"],wala:["Wala? Sabi na nga ba, malapit nang magsara 'tong tindahan!"],kulang:["Kulang ng ₱{x}! Nakuuu, malalaman 'to ng lahat!"]}};
function rk(k){const p=cur&&cur.p;let a=RK[k].slice();if(p){const x=p.kid?RKX.kid:/^Lolo/.test(p.n)?RKX.lolo:p.rek?RKX.marites:null;if(x&&x[k])a=a.concat(x[k],x[k])}return PICK(a)}
const fill=(t,o)=>t.replace('{o}',o.o||'').replace('{x}',o.x||'');
const DEN=[1000,500,200,100,50,20,10,5,1];
const BILL={50:'#e57a6e',100:'#a58ad6',200:'#77c086',500:'#f2cf4a',1000:'#74aee0'};
const BRK={1000:[500,200,200,100],500:[200,100,100,50,50],200:[100,50,20,20,10],100:[50,20,20,5,5],50:[20,20,5,5],20:[10,5,5],10:[5,1,1,1,1,1],5:[1,1,1,1,1]};
const MOOD={happy:'Masaya',ok:'Okay',meh:'Naiinip',mad:'Inis',sad:'Tampo'};
const LOCK='<svg class="ico" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
const MEDAL='<svg class="ico" viewBox="0 0 24 24"><path d="M7 2h4l2 6H9zM13 2h4l-2 6h-4z" fill="#c8432f"/><circle cx="12" cy="15" r="6.5" fill="#e0a020" stroke="#a8701a" stroke-width="1.5"/><path d="M12 11.5l1.1 2.2 2.4.3-1.8 1.6.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.6 2.4-.3z" fill="#fff3c4"/></svg>';
const moodOf=p=>p>75?'happy':p>50?'ok':p>30?'meh':p>12?'mad':'sad';
const tierOf=r=>r>=10?'Kapamilya ♥♥♥':r>=4?'Suki ♥♥':'Kakilala ♥';
const TRACKS=[
 {n:'Hapon kay Lola',bpm:80,w:'sine',g:.06,m:[69,0,72,0,76,74,72,0,69,0,67,69,0,0,0,0,72,0,74,76,0,79,76,74,72,0,69,0,0,0,0,0],b:[45,45,41,41,48,48,43,43]},
 {n:'Merienda',bpm:96,w:'triangle',g:.05,m:[72,0,76,79,0,76,74,72,74,0,76,72,69,0,0,0,72,0,76,79,81,79,76,74,72,0,74,76,72,0,0,0],b:[48,55,45,52,48,55,43,50]},
 {n:'Fiesta sa Kanto',bpm:132,w:'square',g:.016,m:[72,76,79,76,72,76,79,84,81,79,77,76,74,0,74,0,71,74,77,74,71,74,77,79,76,74,72,71,72,0,0,0],b:[48,43,48,43,41,48,43,48]},
 {n:'Pasko sa Kanto',bpm:120,w:'triangle',g:.05,m:[76,76,76,0,76,76,76,0,76,79,72,74,76,0,0,0,77,77,77,77,77,76,76,76,76,74,74,76,74,0,79,0],b:[48,48,53,48,48,53,43,48]}];

/* ---------- spots (where paninda can be displayed) ---------- */
const SPOTS=[];
[[176,6],[241,6],[176,636],[241,636]].forEach(([by,x0],r)=>{for(let c=0;c<3;c++)SPOTS.push({id:'s'+(r*3+c),t:'s',x:x0+c*53,y:by-58,w:52,h:58})});
[186,210,614,590,566,542].forEach((cx,i)=>SPOTS.push({id:'h'+i,t:'h',x:cx-11,y:44,w:22,h:128,cx,req:i>3?'sabitan':0}));
for(let i=0;i<7;i++){const cx=-578+i*28;SPOTS.push({id:'h'+(6+i),t:'h',x:cx-11,y:24,w:22,h:86,cx})}
[204,242,548].forEach((x,i)=>SPOTS.push({id:'j'+i,t:'j',x,y:206,w:36,h:50,req:i>1?'garapon':0}));
[110,176,241].forEach((by,r)=>{for(let c=0;c<9;c++)SPOTS.push({id:c<6?'w'+(r*6+c):'x'+(r*3+c-6),t:'s',x:812+c*64,y:by-58,w:62,h:58})});
[176,241].forEach((by,r)=>{for(let c=0;c<3;c++)SPOTS.push({id:'u'+(r*3+c),t:'s',x:-590+c*64,y:by-58,w:62,h:58})});
[176].forEach((by,r)=>{for(let c=0;c<6;c++)SPOTS.push({id:'v'+(r*6+c),t:'s',x:-388+c*62,y:by-58,w:62,h:58})});
const SECS=[{id:'L1',x:4,w:162,by:176,sp:['s0','s1','s2']},{id:'L2',x:4,w:162,by:241,sp:['s3','s4','s5']},{id:'R1',x:634,w:162,by:176,sp:['s6','s7','s8']},{id:'R2',x:634,w:162,by:241,sp:['s9','s10','s11']},
 {id:'W1',x:806,w:388,by:110,sp:[0,1,2,3,4,5].map(i=>'w'+i)},{id:'W2',x:806,w:388,by:176,sp:[6,7,8,9,10,11].map(i=>'w'+i)},{id:'W3',x:806,w:388,by:241,sp:[12,13,14,15,16,17].map(i=>'w'+i)},{id:'X1',x:1194,w:200,by:110,sp:['x0','x1','x2']},{id:'X2',x:1194,w:200,by:176,sp:['x3','x4','x5']},{id:'X3',x:1194,w:200,by:241,sp:['x6','x7','x8']},{id:'U1',x:-594,w:196,by:176,sp:['u0','u1','u2']},{id:'U2',x:-594,w:196,by:241,sp:['u3','u4','u5']}];
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const secOf=spId=>SECS.find(x=>x.sp.includes(spId));
function drawSecs(){
  if(!S.sec)S.sec={};const edit=phase==='closed'||phase==='ayos';
  $('secs').innerHTML=phase==='title'?'':SECS.map(x=>{const n=S.sec[x.id];if(!n&&!edit)return '';const t=n||'+ Pangalanan';const w=Math.max(58,t.length*5.2+16),cx=x.x+x.w/2,y=x.by+9;
    return `<g data-sec="${x.id}" style="cursor:pointer" role="button" aria-label="Pangalan ng section"><path d="M${cx-w/2+8} ${x.by+4}l-2 ${5} M${cx+w/2-8} ${x.by+4}l2 5" stroke="#5a3418" stroke-width="1.2"/><rect x="${cx-w/2}" y="${y}" width="${w}" height="13" rx="3" fill="${n?'#2f4a3a':'rgba(255,253,244,.85)'}" stroke="${n?'#8a5330':'#c9b48a'}" stroke-dasharray="${n?'':'3 2'}"/><text x="${cx}" y="${y+9.6}" font-size="8" text-anchor="middle" font-weight="800" font-family="Nunito,sans-serif" fill="${n?'#f4f1e6':'#8a7a6a'}">${esc(t)}</text></g>`}).join('')}
function secSheet(id){
  const cur0=S.sec[id]||'';
  modal(`<h2>Pangalan ng section</h2><p style="margin:0 0 8px">Piliin o isulat ang pangalan ng hanay na ito. Kapag tugma ang laman sa pangalan (hal. lahat ng rekado nasa "Rekado"), mas mabilis makahanap ang suki at mas masaya sila.</p><div class="cats" style="flex-wrap:wrap">${CAT.map(([c,n])=>`<button data-secname="${esc(n)}" aria-pressed="${cur0===n}">${n}</button>`).join('')}</div>
   <label style="display:block;font-weight:700;margin:6px 0 4px">O isulat ang sarili mong pangalan</label><input id="secIn" maxlength="18" value="${esc(cur0)}" style="width:100%;font:600 16px Nunito,sans-serif;padding:10px;border:2px solid #c9b48a;border-radius:8px;background:#fff">
   <div class="btns"><button class="go" id="secSave">I-save</button><button class="cr" id="secDel">Alisin ang pangalan</button></div>`);
  $('modal').dataset.sec=id}
function secMatch(id){const it=item(id),spId=Object.keys(S.disp).find(k=>S.disp[k]===id);if(!spId)return false;const x=secOf(spId);const n=x&&S.sec&&S.sec[x.id];const cn=CAT.find(c=>c[0]===it.cat)[1];return !!n&&n.trim().toLowerCase()===cn.toLowerCase()}
const spotOn=s=>!s.req||S.up[s.req];
const BOARDS=[[4,176,162],[4,241,162],[634,176,162],[634,241,162],[806,110,588],[806,176,588],[806,241,588],[-594,176,588],[-594,241,588]];
let moveMode=false;
function edgeSlide(e){const br=$('board').getBoundingClientRect();{const now=performance.now(),dir=e.clientX>br.right-br.width*.05?1:e.clientX<br.left+br.width*.05?-1:0;if(!dir||camT+dir>1||camT+dir<-1){drag.zone=0}else if(drag.zone!==dir){drag.zone=dir;drag.zoneT=now}else if(now-drag.zoneT>450&&(!drag.edgeT||now-drag.edgeT>900)){cam(camT+dir);drag.edgeT=now;drag.zoneT=now}}}
function applyPos(){SPOTS.forEach(sp=>{if(sp.ox==null){sp.ox=sp.x;sp.oy=sp.y}const o=S.pos&&S.pos[sp.id];sp.x=o?o.x:sp.ox;sp.y=o?o.y:sp.oy;if(sp.t==='h')sp.cx=sp.x+11})}
function tryMove(id,p){const sp=SPOTS.find(s=>s.id===id);if(!sp)return;let nx=Math.round(p.x-sp.w/2),ny=sp.y;
  if(sp.t==='s'){let best=null;BOARDS.forEach(([bx,by,bw])=>{const x=Math.max(bx+2,Math.min(bx+bw-sp.w-2,nx));if(Math.abs(x-nx)>sp.w*.6)return;const d=Math.abs(by-29-p.y);if(!best||d<best.d)best={d,x,y:by-58}});
    if(!best||best.d>45){bonk();hint('Walang estante diyan. Ilagay sa ibabaw ng estante.');return}nx=best.x;ny=best.y;
    if(ny===183&&nx+sp.w>-396&&nx<-50){bonk();hint('Nandiyan ang bigasan at xerox.');return}}
  else if(sp.t==='h'){nx=Math.max(-594,Math.min(1380,nx))}
  else if(sp.t==='j'){nx=Math.max(174,Math.min(592,nx))}
  const hit=SPOTS.filter(spotOn).find(o=>o!==sp&&o.t===sp.t&&Math.abs(o.y-ny)<20&&Math.abs(o.x-nx)<(sp.t==='h'?20:sp.w*.85));
  if(!S.pos)S.pos={};
  if(hit){S.pos[hit.id]={x:sp.x,y:sp.y};nx=hit.x;ny=hit.y}
  if(!S.pos)S.pos={};S.pos[id]={x:nx,y:ny};applyPos();tone(990,.06);save();drawProds();drawSecs();bodega()}

const fresh=()=>{const st={};ITEMS.forEach(i=>st[i.id]=i.lv===1?i.st:0);const s={lvl:1,day:1,best:{},hearts:0,rep:3,cash:{1:10,5:8,10:10,20:10,50:3,100:3,200:1},stock:st,up:{},rel:{},buzz:{},utang:{},disp:{},plastik:50};return s};
let S;try{S=JSON.parse(localStorage.getItem('tindahanNiLola3'))}catch(e){}
if(!S||!S.disp)S=fresh();if(S.day<=12){const t=[1,1,1,2,2,2,3,3,3,4,4,4][S.day-1];while(S.lvl<t){S.lvl++;ITEMS.filter(i=>i.lv===S.lvl).forEach(i=>S.stock[i.id]+=i.st)}}if(S.plastik==null)S.plastik=50;for(let i=6;i<12;i++)delete S.disp['v'+i];
const DEC=new Date().getMonth()===11;let SET={mus:1,track:DEC?3:0,snd:1,vib:1,ts:1,pasko:DEC?1:0};try{Object.assign(SET,JSON.parse(localStorage.getItem('tnlSet'))||{})}catch(e){}
const save=()=>{try{localStorage.setItem('tindahanNiLola3',JSON.stringify(S));localStorage.setItem('tnlSet',JSON.stringify(SET))}catch(e){}};
const $=id=>document.getElementById(id);
const item=id=>ITEMS.find(i=>i.id===id);
const avail=i=>i.lv<=S.lvl;
const shown=id=>{const it=ITEMS.find(i=>i.id===id);if(it&&(it.d==='b'||it.d==='p'))return it.lv<=S.lvl;return Object.values(S.disp).includes(id)};
const cashTotal=()=>DEN.reduce((s,d)=>s+d*(S.cash[d]||0),0);
const addCash=a=>a.forEach(d=>S.cash[d]=(S.cash[d]||0)+1);
const split=v=>{const o=[];for(const d of DEN)while(v>=d){o.push(d);v-=d}return o};
const sum=a=>a.reduce((x,y)=>x+y,0);
const rnd=n=>Math.floor(Math.random()*n);
function autoPlace(){ITEMS.filter(i=>avail(i)&&i.d!=='b'&&i.d!=='p'&&!shown(i.id)).forEach(i=>{const sp=SPOTS.find(s=>s.t===i.d&&spotOn(s)&&!S.disp[s.id]);if(sp)S.disp[sp.id]=i.id})}
autoPlace();
let line=[];
function newGuest(cp){const busy=[cp&&cp.n,...line.map(g=>g.p.n)];let c=PEOPLE.filter(p=>p.lv<=S.lvl&&!busy.includes(p.n));if(!c.length)c=PEOPLE.filter(p=>p.lv<=S.lvl);return{p:c[rnd(c.length)],wait:0}}
function drawLine(){$('line').innerHTML=''} /* the queue stays off-screen: one suki at the window at a time */
let phase='title',queue=0,cur=null,tray=[],give=[],sel=null,drag=null,today={earn:0,bad:0,n:0,ok:0,happy:0,total:0},AC;

/* ================= SOUND ================= */
function ac(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}return AC}
function note(f,t,d,type,g){const a=ac();if(!a)return;const o=a.createOscillator(),v=a.createGain();o.type=type||'sine';o.frequency.value=f;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(v).connect(a.destination);o.start(t);o.stop(t+d+.02)}
function tone(f,d,type,g){if(!SET.snd||!ac())return;note(f,AC.currentTime,d,type,g||.08)}
function sweep(f1,f2,t,d,type,g){if(!SET.snd||!ac())return;const a=AC,o=a.createOscillator(),v=a.createGain(),t0=a.currentTime+t;o.type=type||'sawtooth';o.frequency.setValueAtTime(f1,t0);o.frequency.linearRampToValueAtTime(f2,t0+d);v.gain.setValueAtTime(.0001,t0);v.gain.linearRampToValueAtTime(g||.04,t0+.03);v.gain.exponentialRampToValueAtTime(.0008,t0+d);o.connect(v).connect(a.destination);o.start(t0);o.stop(t0+d+.05)}
const rooster=()=>{sweep(500,900,0,.16,'sawtooth',.03);sweep(900,760,.17,.14,'sawtooth',.03);sweep(950,620,.33,.5,'sawtooth',.03)};
const meow=()=>{sweep(620,820,0,.12,'triangle',.06);sweep(820,520,.12,.3,'triangle',.06)};
const trike=()=>{if(!SET.snd||!ac())return;const a=AC,o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),v=a.createGain(),t0=a.currentTime;o.type='sawtooth';o.frequency.value=62;l.frequency.value=14;lg.gain.value=10;l.connect(lg).connect(o.frequency);v.gain.setValueAtTime(.0001,t0);v.gain.linearRampToValueAtTime(.025,t0+1.2);v.gain.linearRampToValueAtTime(.0001,t0+2.8);o.connect(v).connect(a.destination);o.start(t0);l.start(t0);o.stop(t0+2.9);l.stop(t0+2.9)};
setInterval(()=>{if(['order','bayad','sukli','kwento','plastik','reklamo'].includes(phase)&&Math.random()<.35)trike()},20000);
const clink=()=>{tone(1320,.09);setTimeout(()=>tone(1760,.12),70)};
const bonk=()=>{tone(160,.25,'square',.05);if(SET.vib)try{navigator.vibrate&&navigator.vibrate(90)}catch(e){}};
const yay=()=>{tone(660,.1);setTimeout(()=>tone(880,.14),90)};
let mStep=0,mNext=0;
setInterval(()=>{if(!SET.mus||!AC||AC.state!=='running')return;const T=TRACKS[SET.track],dt=60/T.bpm/2;
  if(mNext<AC.currentTime)mNext=AC.currentTime+.05;
  while(mNext<AC.currentTime+.25){const m=T.m[mStep%T.m.length];if(m)note(440*2**((m-69)/12),mNext,dt*1.6,T.w,T.g);
    if(mStep%4===0)note(440*2**((T.b[(mStep/4|0)%T.b.length]-69)/12),mNext,dt*3.5,'sine',.06);mNext+=dt;mStep++}},60);
function applyTs(){const k={0:.9,1:1,2:1.15}[SET.ts]||1;document.documentElement.style.setProperty('--u',`calc(min(1vw,2vh)*${k})`);document.documentElement.style.setProperty('--k',k)}
function syncSet(){applyTs();document.body.classList.toggle('pasko',!!SET.pasko);['tMus','hMus'].forEach(i=>$(i)&&$(i).setAttribute('aria-pressed',!!SET.mus));save()}
function modal(h){$('mbody').innerHTML=h;$('modal').classList.add('on')}
function settings(){
  const b=(k,v,t)=>`<button data-s="${k}:${v}" aria-pressed="${SET[k]==v}">${t}</button>`;
  modal(`<h2>Settings</h2><b>Music</b><div class="opt">${b('mus',1,'Bukas')}${b('mus',0,'Patay')}</div><b>Pumili ng kanta</b><div class="opt">${TRACKS.map((t,i)=>b('track',i,t.n)).join('')}</div><b>Tunog</b><div class="opt">${b('snd',1,'Bukas')}${b('snd',0,'Patay')}</div><b>Vibrate</b><div class="opt">${b('vib',1,'Bukas')}${b('vib',0,'Patay')}</div><b>Pasko sa kanto</b><div class="opt">${b('pasko',1,'Christmas lights')}${b('pasko',0,'Wala muna')}</div><b>Laki ng letra</b><div class="opt">${b('ts',0,'Maliit')}${b('ts',1,'Katamtaman')}${b('ts',2,'Malaki')}</div>${GOOGLE_CLIENT_ID?`<b>I-save ang laro</b><div class="opt"><button id="gSave">I-save sa Google account</button><button id="gLoad">Kunin ang naka-save</button></div><p id="gMsg" style="margin:4px 0;font-size:13px;color:#7a6450">Gamitin ang parehong Gmail sa bagong Android phone para makuha ang laro mo.</p>`:''}<div class="btns"><button class="cr" id="apoEdit">Ayusin si Apo</button><button class="go" id="mclose">Sige</button></div>`)}

/* ================= ART ================= */
function money(v,fake){
  if(fake)return `<rect x="-30" y="-15" width="60" height="30" rx="2" fill="${BILL[v]}" opacity=".62" stroke="rgba(0,0,0,.15)"/><circle cx="-15" cy="0" r="8" fill="rgba(255,255,255,.35)"/><text x="11" y="6" font-size="12" text-anchor="middle" font-weight="400" fill="#5a5050" font-family="serif" transform="rotate(-4)">P${v}</text>`;
  if(v<=20){const c={1:['#c9d1d8','#dde3e8'],5:['#e3c25a','#efd47a'],10:['#c9d1d8','#e3c25a'],20:['#e3c25a','#c9d1d8']}[v];const r={1:11,5:12,10:13,20:14}[v];
    return `<circle r="${r}" fill="${c[0]}" stroke="rgba(0,0,0,.3)"/><circle r="${r-4}" fill="${c[1]}"/><circle cx="-${r/3}" cy="-${r/3}" r="${r/3}" fill="#fff" opacity=".35"/><text y="3.5" font-size="9" text-anchor="middle" font-weight="700" fill="#4a3a1a" font-family="Fredoka">${v}</text>`}
  return `<rect x="-30" y="-15" width="60" height="30" rx="4" fill="${BILL[v]}" stroke="rgba(0,0,0,.3)"/><rect x="-26" y="-11" width="52" height="22" rx="3" fill="none" stroke="rgba(255,255,255,.7)" stroke-dasharray="2 2"/><circle cx="-15" cy="0" r="8" fill="rgba(255,255,255,.6)"/><circle cx="-18" cy="-2" r="1.3" fill="#4a3a1a"/><circle cx="-12" cy="-2" r="1.3" fill="#4a3a1a"/><path d="M-18 2q3 3 6 0" stroke="#4a3a1a" fill="none" stroke-width="1.3"/><text x="9" y="5" font-size="13" text-anchor="middle" font-weight="700" fill="#3a2a1c" font-family="Fredoka">₱${v}</text>`}
/* a pile of real-looking money: stacked coins or fanned bills, no numbers */
function pile(v,n){
  if(!n)return v<=20?`<svg viewBox="-20 -30 40 44"><ellipse cx="0" cy="6" rx="14" ry="5" fill="none" stroke="#c9b48a" stroke-dasharray="3 3"/></svg>`:`<svg viewBox="-40 -30 80 50"><rect x="-30" y="-12" width="60" height="28" rx="4" fill="none" stroke="#c9b48a" stroke-dasharray="4 4"/></svg>`;
  if(v<=20){const k=Math.min(n,8);let g='';for(let i=0;i<k;i++){const y=6-i*3.2;g+=`<g transform="translate(${(i%2)*1.2},${y}) scale(1,.45)">${money(v).replace(/<text[^>]*>.*?<\/text>/,'')}</g>`}
    g+=`<g transform="translate(${((k-1)%2)*1.2},${6-(k-1)*3.2-8})">${money(v)}</g>`;return `<svg viewBox="-20 -36 40 50">${g}</svg>`}
  const k=Math.min(n,5);let g='';for(let i=0;i<k;i++){const a=(i-(k-1)/2)*7;g+=`<g transform="rotate(${a}) translate(0,${-i*1.5}) scale(.95)">${money(v)}</g>`}
  return `<svg viewBox="-42 -32 84 56">${g}</svg>`}
const SHORT={posporo:'Posporo',noodles:'Mami',sabon:'Sabon',pampaputi:'Bleach',panlaba:'Panlaba',panghugas:'Panghugas',toothpaste:'Toothpaste',kape:'Kape',shampoo:'Shampoo',gatas:'Gatas',juice:'Juice',loadcard:'Load',cornedbeef:'Corned beef',mantika:'Mantika',asukal:'Asukal',toyo:'Toyo',bigas:'Bigas'};
const pr=id=>(S.price&&S.price[id])||item(id).p;
let saleCache=null;
function saleOf(id){if(!saleCache||saleCache.d!==S.day||saleCache.l!==S.lvl){const pool=ITEMS.filter(avail).map(i=>i.id).sort();let x=(S.day*7919+13)%2147483647;const m={};const k=Math.min(4,pool.length);while(Object.keys(m).length<k){x=(x*48271)%2147483647;const id=pool[x%pool.length];if(!m[id])m[id]=[15,20,25,30][x%4]}saleCache={d:S.day,l:S.lvl,m}}return saleCache.m[id]||0}
const bulk=it=>Math.round(it.c*it.pack*(1-saleOf(it.id)/100));
const prMin=it=>Math.max(1,Math.ceil(it.c)),prMax=it=>Math.ceil(it.p*1.6);
const short=id=>SHORT[id]||item(id).n.split(' (')[0];
const ICON={
 tasty:()=>`<path d="M-11 0v-10q0-6 11-6t11 6v10z" fill="#f4e1b0"/><path d="M-11-10q0-6 11-6t11 6" fill="#c98a3a"/><rect x="-11" y="-7" width="22" height="7" fill="#e85d5d" opacity=".85"/><path d="M-11 0v-10q0-6 11-6t11 6v10z" fill="url(#gl)"/>`,
 tubig:()=>`<ellipse cx="0" cy="0" rx="6" ry="1.4" fill="rgba(0,0,0,.18)"/><path d="M-3-28h6v2q2.5 1.5 2.5 4v20.5q0 1.5-1.5 1.5h-8q-1.5 0-1.5-1.5v-20.5q0-2.5 2.5-4z" fill="rgba(190,225,248,.75)" stroke="#8ab8d4" stroke-width=".6"/><path d="M-5.5-20h11M-5.5-6h11" stroke="#a6cfe8" stroke-width=".8"/><rect x="-5.5" y="-16" width="11" height="6" fill="#2f78c4"/><path d="M-3-14.2h6" stroke="#fff" stroke-width=".9"/><rect x="-3.2" y="-31" width="6.4" height="3.4" rx=".8" fill="#2f78c4"/><path d="M-3.4-24v20" stroke="#fff" stroke-opacity=".8" stroke-width="1.3"/>`,
 kondensada:()=>`<rect x="-7" y="-14" width="14" height="14" rx="2" fill="#f4efe0"/><rect x="-7" y="-10" width="14" height="6" fill="#3f6ab0"/><ellipse cx="0" cy="-14" rx="7" ry="2" fill="#d7dde2"/><rect x="-7" y="-14" width="14" height="14" rx="2" fill="url(#gl)"/>`,
 sotanghon:()=>`<rect x="-10" y="-13" width="20" height="13" rx="2" fill="rgba(255,255,255,.85)" stroke="#d8d2c4"/><path d="M-7-9q2-2 4 0t4 0t4 0t4 0M-7-5q2-2 4 0t4 0t4 0t4 0" stroke="#e8dcc0" fill="none"/><rect x="-10" y="-13" width="20" height="4" fill="#3f7d4e"/>`,
 barsabon:()=>`<rect x="-11" y="-11" width="22" height="11" rx="2" fill="#6ab0e0"/><rect x="-8" y="-8" width="16" height="5" rx="1" fill="#fff"/><rect x="-11" y="-11" width="22" height="11" rx="2" fill="url(#gl)"/>`,
 baterya:()=>`<rect x="-4" y="-18" width="8" height="18" rx="1.5" fill="#2e2e2e"/><rect x="-4" y="-18" width="8" height="7" fill="#f2b632"/><rect x="-1.5" y="-20" width="3" height="2" fill="#c9c9c9"/>`,
 luncheon:()=>`<rect x="-11" y="-13" width="22" height="13" rx="3" fill="#2f5d9a"/><rect x="-8" y="-10" width="16" height="7" rx="1" fill="#f49a90"/><rect x="-11" y="-13" width="22" height="13" rx="3" fill="url(#gl)"/>`,
 mani:()=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="rgba(255,255,255,.85)" stroke="#d8c9a8"/><g fill="#b8743a"><ellipse cx="-3" cy="-10" rx="2.5" ry="2"/><ellipse cx="2" cy="-7" rx="2.5" ry="2"/><ellipse cx="3" cy="-12" rx="2.5" ry="2"/><ellipse cx="-2" cy="-4" rx="2.5" ry="2"/></g><path d="M-8-16h16" stroke="#c8432f" stroke-width="2"/>`,
 cubes:()=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="#f2b632"/><rect x="-5" y="-12" width="10" height="8" rx="1" fill="#fff4d0"/><path d="M-8-16h16" stroke="#c8432f" stroke-width="2"/>`,
 kornik:()=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="#e85d3a"/><g fill="#ffd36a"><circle cx="-3" cy="-10" r="2.2"/><circle cx="2" cy="-7" r="2.2"/><circle cx="3" cy="-12" r="2.2"/></g><path d="M-8-16h16" stroke="#fff" stroke-width="1.5"/>`,
 ketchup:()=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="#d8403a"/><circle cx="0" cy="-9" r="4" fill="#ff8a70"/><path d="M-8-16h16" stroke="#fff" stroke-width="1.5"/>`,
 sipilyo:()=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="rgba(255,255,255,.85)" stroke="#9cc4d6"/><rect x="-1.5" y="-16" width="3" height="14" rx="1.5" fill="#4aa3c9"/><rect x="-2.5" y="-16" width="5" height="4" fill="#fff" stroke="#c9c9c9" stroke-width=".5"/>`,
 dinorado:()=>`<ellipse cx="0" cy="-7" rx="9" ry="6" fill="#f4efe2"/><g fill="#fff">${[[-4,-9],[0,-11],[4,-8],[-1,-6],[3,-5]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.4" ry=".8"/>`).join('')}</g>`,
 xerox:()=>`<rect x="-7" y="-18" width="14" height="18" fill="#fff" stroke="#c9c2b2"/><path d="M-4-14h8M-4-11h8M-4-8h6M-4-5h8" stroke="#9a9a9a"/>`,
 kandila:()=>`<rect x="-3" y="-24" width="6" height="24" rx="1.5" fill="#fbf7ec"/><rect x="-3" y="-24" width="2" height="24" fill="#fff"/><path d="M0-24v-3" stroke="#3a2a1c"/>`,
 posporo:()=>`<rect x="-8" y="-10" width="16" height="10" rx="1.5" fill="#f2b632"/><rect x="-8" y="-10" width="16" height="3" fill="#c8432f"/><rect x="-8" y="-2" width="16" height="2" fill="#5a3418"/><circle cx="0" cy="-5" r="2" fill="#fff"/>`,
 bigas:()=>`<ellipse cx="0" cy="-1" rx="10" ry="2" fill="rgba(60,30,10,.2)"/><path d="M-9 0q-2-14 2-19h14q4 5 2 19z" fill="#efe4c8"/><path d="M-9 0q-2-14 2-19h14q4 5 2 19z" fill="url(#gl)"/><path d="M-7-19q7-5 14 0" fill="#fbf8f0"/><g fill="#fff"><ellipse cx="-3" cy="-20" rx="1.2" ry=".7"/><ellipse cx="1" cy="-21" rx="1.2" ry=".7"/><ellipse cx="4" cy="-20" rx="1.2" ry=".7"/></g><rect x="-7" y="-12" width="14" height="6" fill="#3f7d4e"/><text x="0" y="-7.6" font-size="4.6" text-anchor="middle" fill="#fff" font-weight="700" font-family="Fredoka">BIGAS</text>`,
 pandesal:()=>`<ellipse cx="0" cy="-.5" rx="9.5" ry="2" fill="rgba(60,30,10,.25)"/><path d="M-9-4q0-8 9-8.5t9 8.5q0 3.5-9 3.5t-9-3.5z" fill="url(#breadg)"/><path d="M-6-9q6 2.5 12 0" stroke="#9a5a22" stroke-width=".8" fill="none" opacity=".5"/><g fill="#f3e3c4"><circle cx="-4" cy="-9.5" r=".7"/><circle cx="-1" cy="-11" r=".6"/><circle cx="2.5" cy="-10.5" r=".7"/><circle cx="5" cy="-8.5" r=".6"/><circle cx="0" cy="-8" r=".5"/><circle cx="-6" cy="-7" r=".5"/><circle cx="3.5" cy="-7.2" r=".5"/></g>`,
 ensaymada:()=>`<ellipse cx="0" cy="-1" rx="10" ry="2" fill="rgba(60,30,10,.2)"/><path d="M-10-3q0-10 10-10t10 10z" fill="#e9b04f"/><path d="M-6-6q6-7 12 0M-3-9q3-3 6 0" stroke="#c98a2a" fill="none" stroke-width="1.4"/><g fill="#fff"><circle cx="-4" cy="-10" r=".9"/><circle cx="2" cy="-11" r=".9"/><circle cx="5" cy="-7" r=".9"/><circle cx="-7" cy="-6" r=".9"/><circle cx="0" cy="-7" r=".8"/></g><path d="M-10-3h20" stroke="#fff4dc" stroke-width="2"/>`,
 asukal:()=>`<path d="M-7 0q-3-10 2-14h10q5 4 2 14z" fill="#fdf8ee" stroke="#d9cfb8"/><path d="M-6-4q6 2 12 0" stroke="#efe6d2" stroke-width="5"/><path d="M-2-14l2-4 2 4" stroke="#c8432f" stroke-width="1.5" fill="none"/><path d="M-5-12q1 6 0 10" stroke="#fff" stroke-width="2" opacity=".9"/>`,
 itlog:k=>`<ellipse cx="0" cy="0" rx="7" ry="1.8" fill="rgba(60,30,10,.25)"/><path d="M0-17C4.6-17 7.6-9.5 7.6-5.6C7.6-1.2 4.4 1 0 1S-7.6-1.2-7.6-5.6C-7.6-9.5-4.6-17 0-17z" fill="url(#eggg)"${(k||0)%3===1?' style="filter:brightness(1.07)"':(k||0)%3===2?' style="filter:brightness(.94)"':''}/><g fill="#9a6a3e" opacity=".35"><circle cx="2.5" cy="-9" r=".45"/><circle cx="-3" cy="-5" r=".35"/><circle cx="4" cy="-4" r=".4"/><circle cx="-1" cy="-12" r=".3"/></g><ellipse cx="-2.6" cy="-11" rx="1.6" ry="2.8" fill="#fff" opacity=".55" transform="rotate(-18 -2.6 -11)"/>`,
 sardinas:()=>`<ellipse cx="0" cy="0" rx="12" ry="2" fill="rgba(0,0,0,.22)"/><rect x="-11" y="-13" width="22" height="13" rx="2" fill="#c63b2c"/><rect x="-11" y="-9.5" width="22" height="6" fill="#f6ead0"/><path d="M-7-6.5q4-3.4 8.5 0l3-1.8v3.6l-3-1.8q-4.5 3.4-8.5 0z" fill="#8fa2b0"/><circle cx="-4.5" cy="-6.6" r=".6" fill="#2b2118"/><rect x="-11" y="-13" width="22" height="13" rx="2" fill="url(#cyl)"/><ellipse cx="0" cy="-13" rx="11" ry="2.4" fill="url(#canm)"/><ellipse cx="0" cy="-13" rx="8.5" ry="1.6" fill="none" stroke="#8f979e" stroke-width=".6"/><circle cx="6" cy="-13.4" r="1" fill="none" stroke="#6f777e" stroke-width=".7"/>`,
 noodles:()=>`<rect x="-11" y="-15" width="22" height="15" rx="3" fill="#f08a2a"/><rect x="-11" y="-15" width="22" height="15" rx="3" fill="url(#gl)"/><path d="M-7-6q7 6 14 0z" fill="#fff6e0"/><path d="M-5-7q1-3 2 0t2 0t2 0t2 0" stroke="#e9b04f" fill="none" stroke-width="1.2"/><path d="M-9-12h18" stroke="#c8432f" stroke-width="2"/>`,
 cornedbeef:()=>`<ellipse cx="0" cy="0" rx="11" ry="2" fill="rgba(0,0,0,.22)"/><path d="M-9 0l-2-15h22l-2 15z" fill="#b83a2e"/><path d="M-10.3-10.5h20.6l-.5 4.5h-19.6z" fill="#f6ead0"/><path d="M-5-8.2h10" stroke="#b83a2e" stroke-width="1.3"/><path d="M-9 0l-2-15h22l-2 15z" fill="url(#cyl)"/><path d="M-9.4-3h18.8" stroke="#8a2a20" stroke-width=".6" opacity=".6"/><ellipse cx="0" cy="-15" rx="11" ry="2" fill="url(#canm)"/><path d="M8-15.5l4-1.5" stroke="#8f979e" stroke-width="1.2"/>`,
 toyo:()=>`<path d="M-6 0q-3-9 1-13h10q4 4 1 13z" fill="#4a2410"/><path d="M-4-11q-1 6 0 9" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="M-2-13l2-3 2 3" stroke="#d8c9a8" stroke-width="1.5" fill="none"/>`,
 suka:()=>`<rect x="-5" y="-24" width="10" height="24" rx="3" fill="#f4eed8" opacity=".9" stroke="#cfc6a8"/><rect x="-5" y="-14" width="10" height="14" rx="3" fill="#efe2b0"/><rect x="-2.5" y="-29" width="5" height="6" rx="1" fill="#c8432f"/><rect x="-5" y="-12" width="10" height="5" fill="#3f7d4e"/><path d="M-3-22v18" stroke="#fff" stroke-width="1.5"/>`,
 asin:()=>`<rect x="-7" y="-16" width="14" height="16" rx="2" fill="#fff"/><rect x="-7" y="-16" width="14" height="5" fill="#4f7fb0"/><text x="0" y="-3" font-size="5" text-anchor="middle" font-weight="700" fill="#4f7fb0" font-family="Fredoka">ASIN</text><rect x="-7" y="-16" width="14" height="16" rx="2" fill="url(#gl)"/>`,
 patis:()=>`<rect x="-4.5" y="-26" width="9" height="26" rx="3" fill="#c98a2a"/><rect x="-2.5" y="-30" width="5" height="5" fill="#3a2a1c"/><rect x="-4.5" y="-14" width="9" height="7" fill="#fff4e0"/><path d="M-2.5-24v20" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>`,
 mantika:()=>`<path d="M-6 0q-3-11 1-15h10q4 4 1 15z" fill="#f2c230"/><path d="M-4-12q-1 6 0 10" stroke="#fff" stroke-opacity=".6" stroke-width="2"/><path d="M-2-15l2-3 2 3" stroke="#d8c9a8" stroke-width="1.5" fill="none"/>`,
 bawang:()=>`<path d="M0-15q-8 3-8 9q0 6 8 6t8-6q0-6-8-9z" fill="#f5efe6"/><path d="M0-15v15M-4-12q-2 6 0 11M4-12q2 6 0 11" stroke="#d9c9e0" stroke-width="1.2" fill="none"/><path d="M0-15l0-4" stroke="#c8b89a" stroke-width="2"/>`,
 sabon:()=>`<rect x="-11" y="-12" width="22" height="12" rx="3" fill="#f5b3c8"/><rect x="-7" y="-9.5" width="14" height="6" rx="2" fill="#fff"/><circle cx="0" cy="-6.5" r="1.8" fill="#e0567a"/><rect x="-11" y="-12" width="22" height="12" rx="3" fill="url(#gl)"/>`,
 softdrinks:()=>`<ellipse cx="0" cy="0" rx="7.5" ry="1.6" fill="rgba(0,0,0,.25)"/><path d="M-2.8-37h5.6v7q4.6 3.6 4.6 10v18.5q0 1.5-1.5 1.5h-11.8q-1.5 0-1.5-1.5v-18.5q0-6.4 4.6-10z" fill="#3a1a0c"/><path d="M-2.8-37h5.6v7q4.6 3.6 4.6 10v18.5q0 1.5-1.5 1.5h-11.8q-1.5 0-1.5-1.5v-18.5q0-6.4 4.6-10z" fill="url(#glassg)"/><rect x="-7.4" y="-17" width="14.8" height="7" fill="#c8302a"/><path d="M-5-13.5q5-2.5 10 0" stroke="#fff" stroke-width="1.2" fill="none"/><path d="M-4.4-27q-1.6 9-.6 23" stroke="#fff" stroke-opacity=".55" stroke-width="1.4" fill="none"/><rect x="-3.4" y="-40" width="6.8" height="3.4" rx=".8" fill="#d0453a"/><path d="M-3.4-38.4h6.8" stroke="#a82e24" stroke-width=".6" stroke-dasharray=".8 .6"/>`,
 yelo:()=>`<path d="M-8-20q8-4 16 0l2 20h-20z" fill="rgba(225,243,252,.92)" stroke="#9cc4d6"/><rect x="-5" y="-13" width="5" height="5" fill="#fff"/><rect x="1" y="-8" width="5" height="5" fill="#fff"/><path d="M-2-22l2-3 2 3" stroke="#9cc4d6" fill="none"/>`,
 pampaputi:()=>`<path d="M-6 0v-18q0-4 4-5h4q4 1 4 5v18z" fill="#fff"/><rect x="-2" y="-27" width="5" height="5" rx="1" fill="#4f7fb0"/><path d="M3-20q6 0 5 6" stroke="#ddd" stroke-width="2" fill="none"/><rect x="-6" y="-12" width="12" height="6" fill="#8ad0e0"/><path d="M-4-18v14" stroke="#e6eef2" stroke-width="2"/>`,
 loadcard:()=>`<rect x="-10" y="-14" width="20" height="14" rx="2" fill="#6a5acd"/><text x="0" y="-5" font-size="5.5" text-anchor="middle" fill="#fff" font-weight="700" font-family="Fredoka">LOAD</text><rect x="-10" y="-14" width="20" height="14" rx="2" fill="url(#gl)"/>`,
 // sachets (hang)
 kape:()=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="#6b3a1e"/><circle cx="0" cy="-9" r="4" fill="#f4e9d2"/><path d="M-2-14q1-2 0-3M1-14q1-2 0-3" stroke="#f4e9d2" stroke-width=".8" fill="none"/><path d="M-8-16h16" stroke="#e3c25a" stroke-width="1.5"/>`,
 shampoo:()=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="#4aa3c9"/><path d="M0-14q4 5 0 8q-4-3 0-8z" fill="#f49ac1"/><path d="M-8-16h16" stroke="#fff" stroke-width="1.5"/>`,
 gatas:()=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="#f4f8fb"/><path d="M-8-6q8-4 16 0v6h-16z" fill="#4f7fb0"/><circle cx="-2" cy="-12" r="2" fill="#3a2a1c"/><circle cx="3" cy="-13" r="1.5" fill="#3a2a1c"/>`,
 chichirya:()=>`<path d="M-9-19l1 2-1 2 1 2-1 2v11h18v-11l-1-2 1-2-1-2 1-2z" fill="#f2a12a"/><ellipse cx="0" cy="-9" rx="5" ry="3.5" fill="#ffe07a"/><path d="M-3-10q3-2 6 0" stroke="#d98a1a" fill="none"/><path d="M-9-17h18M-9 -2h18" stroke="#c8432f" stroke-width="1.6"/><path d="M-6-17v14" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>`,
 juice:()=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="#f7a23a"/><circle cx="0" cy="-9" r="4.5" fill="#ffd25a"/><path d="M0-13.5v9M-4.5-9h9" stroke="#f7a23a" stroke-width=".8"/><path d="M1-14q2-3 4-2" stroke="#3f7d4e" stroke-width="1.5" fill="none"/>`,
 toothpaste:()=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="#fff"/><path d="M-8-12h16v4h-16z" fill="#d0453a"/><path d="M-8-8h16v2h-16z" fill="#4aa3c9"/>`,
 panlaba:()=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="#6d5ac9"/><circle cx="-3" cy="-11" r="2.5" fill="#fff" opacity=".8"/><circle cx="2" cy="-8" r="2" fill="#fff" opacity=".8"/><circle cx="3" cy="-13" r="1.4" fill="#fff" opacity=".8"/>`,
 panghugas:()=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="#5bb35b"/><ellipse cx="0" cy="-9" rx="5" ry="3.5" fill="#f7e35a"/><path d="M-8-16h16" stroke="#fff" stroke-width="1.5"/>`,
 // jar contents
 kendi:k=>{const c=['#e85d75','#56b3a3','#f2b632','#8a6ad0'][k%4];return `<path d="M-9-9l4 3-4 3zM9-9l-4 3 4 3z" fill="${c}"/><ellipse cx="0" cy="-6" rx="5.5" ry="4.2" fill="${c}"/><path d="M-3-8q3-2 6 0" stroke="#fff" fill="none" stroke-width="1.2"/>`},
 polvoron:k=>{const c=['#f4f0e6','#f2b632','#e85d75'][k%3];return `<path d="M-9-9l3 3-3 3zM9-9l-3 3 3 3z" fill="${c}"/><ellipse cx="0" cy="-6" rx="6" ry="4.6" fill="${c}" stroke="#d8c9a8" stroke-width=".6"/><circle cx="0" cy="-6" r="2" fill="#d9a066"/>`},
 biskwit:()=>`<circle cx="0" cy="-6" r="6" fill="#d59a4a"/><circle cx="0" cy="-6" r="4.5" fill="none" stroke="#b97a32" stroke-dasharray="1.5 1.5"/><circle cx="-1.5" cy="-7" r=".8" fill="#7a4a2a"/><circle cx="2" cy="-5" r=".8" fill="#7a4a2a"/>`,
};
['sinandomeng','malagkit'].forEach(k=>ICON[k]=ICON.dinorado);
const CRIMP='<path d="M-8-17.1h16M-8-1h16" stroke="rgba(0,0,0,.28)" stroke-width="1.6" stroke-dasharray=".9 .9"/><rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="url(#foil)"/>';
ITEMS.filter(i=>i.d==='h').forEach(i=>{const f=ICON[i.id];if(f)ICON[i.id]=k=>f(k)+CRIMP});['printa4','printlong','b2b'].forEach(k=>ICON[k]=ICON.xerox);
const SACH=(c,inner)=>`<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="${c}"/><rect x="-8" y="-18" width="16" height="3" fill="rgba(0,0,0,.15)"/>${inner}<rect x="-8" y="-18" width="16" height="18" rx="1.5" fill="url(#gl)"/>`;
Object.assign(ICON,{
 monay:()=>`<path d="M-8 0q-2-10 8-10t8 10z" fill="#e2b06a"/><path d="M0-10v10" stroke="#c98a3a" stroke-width="1.5"/><path d="M-8 0q-2-10 8-10t8 10z" fill="url(#gl)"/>`,
 pancit:()=>`<rect x="-9" y="-14" width="18" height="14" rx="2" fill="#f2b632"/><rect x="-9" y="-14" width="18" height="4" fill="#c8432f"/><path d="M-6-6q2-2 4 0t4 0t4 0" stroke="#fff" fill="none"/><rect x="-9" y="-14" width="18" height="14" rx="2" fill="url(#gl)"/>`,
 choco:()=>SACH('#6b3e22','<circle cx="0" cy="-9" r="4" fill="#f2b632"/><rect x="-5" y="-4" width="10" height="2" fill="#fff"/>'),
 cupmami:()=>`<path d="M-8-18h16l-2 18h-12z" fill="#fffaf0" stroke="#d8c9a8"/><rect x="-8" y="-18" width="16" height="4" fill="#c8432f"/><rect x="-6" y="-11" width="12" height="4" fill="#f2b632"/>`,
 tuna:()=>`<rect x="-8" y="-10" width="16" height="10" rx="2" fill="#4f9fd0"/><ellipse cx="0" cy="-10" rx="8" ry="2" fill="#d7dde2"/><rect x="-6" y="-7" width="12" height="4" fill="#fff"/><rect x="-8" y="-10" width="16" height="10" rx="2" fill="url(#gl)"/>`,
 tsitsaron:()=>SACH('#f6e1a8','<path d="M-5-10l3-3 3 3 3-2v5h-9z" fill="#d8954a"/><rect x="-6" y="-5" width="12" height="2" fill="#c8432f"/>'),
 paminta:()=>SACH('#f4efe0','<g fill="#2a2a2a"><circle cx="-3" cy="-10" r="1.3"/><circle cx="2" cy="-8" r="1.3"/><circle cx="-1" cy="-5" r="1.3"/><circle cx="3" cy="-12" r="1.3"/></g>'),
 conditioner:()=>SACH('#a98ad8','<path d="M-3-12q3-3 6 0q-3 6-6 0z" fill="#fff"/><rect x="-5" y="-5" width="10" height="2" fill="#fff"/>'),
 lighter:()=>`<rect x="-3" y="-16" width="6" height="16" rx="1.5" fill="#e85d5d"/><rect x="-3" y="-16" width="6" height="4" fill="#c9c9c9"/><rect x="-3" y="-16" width="6" height="16" rx="1.5" fill="url(#gl)"/>`,
 sago:()=>`<path d="M-6-18h12l-1.5 18h-9z" fill="rgba(255,240,220,.85)" stroke="#d8c9a8"/><path d="M-5-8h10l-1 8h-8z" fill="#6b3e22" opacity=".6"/><g fill="#fff"><circle cx="-2" cy="-4" r="1.5"/><circle cx="2" cy="-3" r="1.5"/></g><path d="M2-18l3-6" stroke="#e85d5d" stroke-width="2"/>`,
 alcohol:()=>`<rect x="-5" y="-22" width="10" height="22" rx="2" fill="rgba(220,240,255,.9)" stroke="#9ab8cc"/><rect x="-3" y="-26" width="6" height="5" fill="#3f7d4e"/><rect x="-5" y="-14" width="10" height="7" fill="#3f7d4e"/>`,
 napkin:()=>SACH('#f49ac1','<path d="M-4-12q4-4 8 0q-4 5-8 0z" fill="#fff"/>')});
Object.assign(ICON,{});
const IW={monay:16,pancit:18,cupmami:16,tuna:16,lighter:6,sago:12,alcohol:10,choco:16,tsitsaron:16,paminta:16,conditioner:16,napkin:16,tasty:22,tubig:12,kondensada:15,sotanghon:20,barsabon:22,baterya:10,luncheon:22,kandila:8,posporo:17,bigas:20,pandesal:18,ensaymada:20,asukal:16,itlog:13,sardinas:25,noodles:23,cornedbeef:23,toyo:14,suka:12,asin:15,patis:11,mantika:14,bawang:17,sabon:23,softdrinks:15,yelo:20,pampaputi:16,loadcard:21};
const IH={monay:10,pancit:14,cupmami:18,tuna:10,lighter:16,sago:24,alcohol:26,choco:18,tsitsaron:18,paminta:18,conditioner:18,napkin:18,tasty:16,tubig:30,kondensada:14,sotanghon:13,barsabon:11,baterya:20,luncheon:13,kandila:28,posporo:11,bigas:22,pandesal:12,ensaymada:13,asukal:18,itlog:15,sardinas:14,noodles:15,cornedbeef:16,toyo:16,suka:29,asin:16,patis:30,mantika:18,bawang:19,sabon:12,softdrinks:41,yelo:22,pampaputi:27,loadcard:14};
const at=(x,y,s,i)=>`<g transform="translate(${x},${y})${i?' scale('+i+')':''}">${s}</g>`;
function slots(sp,id){
  if(sp.t==='h'){const n=Math.max(2,Math.min(5,Math.floor((sp.h-26)/20)));return Array.from({length:n},(_,i)=>[sp.cx,sp.y+22+i*20])}
  if(sp.t==='j'){const o=[];for(let r=0;r<3;r++)for(let c=0;c<2;c++)o.push([sp.x+10+c*14,sp.y+46-r*12]);return o}
  const w=IW[id]||18,h=IH[id]||16,cols=Math.max(1,Math.floor((sp.w-4)/(w+1))),rows=h<=20?3:1,o=[];
  for(let r=0;r<rows;r++)for(let c=0;c<cols-(r%2);c++)o.push([sp.x+4+w/2+c*(w+1)+(r%2)*w/2,sp.y+sp.h-r*(h-2)]);return o}
function spotArt(sp,id){
  let s='';const it=item(id),st=S.stock[id];
  if(sp.t==='h')s+=`<path d="M${sp.cx} 30V${sp.y+sp.h-4}" stroke="#8a7a6a"/>`;
  if(sp.t==='j')s+=`<ellipse cx="${sp.x+18}" cy="${sp.y+50}" rx="20" ry="4" fill="rgba(60,30,10,.25)"/>`;
  const sl=slots(sp,id),n=Math.min(st,sl.length);
  for(let i=0;i<n;i++)s+=at(sl[i][0],sl[i][1],ICON[id](i));
  if(sp.t==='j')s+=`<rect x="${sp.x+1}" y="${sp.y+8}" width="34" height="42" rx="8" fill="rgba(240,250,255,.28)" stroke="#fff" stroke-width="1.6"/><rect x="${sp.x+5}" y="${sp.y+1}" width="26" height="8" rx="2" fill="${{kendi:'#d0453a',biskwit:'#3f7d4e',polvoron:'#4f7fb0'}[id]||'#a8683a'}"/><path d="M${sp.x+6} ${sp.y+14}v28" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`;
  // name + price tag
  const lab=`${short(id)} ₱${pr(id)}`;
  if(sp.t==='h'){s+=`<text x="${sp.cx}" y="${sp.y+sp.h+13}" font-size="6.2" text-anchor="middle" font-weight="700" font-family="Fredoka" fill="#3a2a1c" stroke="#fffdf4" stroke-width="2" paint-order="stroke">${short(id)}</text><g transform="translate(${sp.cx},${sp.y+sp.h-4})"><rect x="-11" y="0" width="22" height="10" rx="2" fill="#fffdf4" stroke="#d8c9a8" stroke-width=".8"/><text y="7.6" font-size="7" text-anchor="middle" font-weight="700" font-family="Fredoka" fill="#c8432f">₱${pr(id)}</text></g>`}
  else{const w=lab.length*3.7+8,tx=sp.t==='s'?sp.x+sp.w/2:sp.x+18,ty=sp.t==='s'?sp.y+sp.h-3:sp.y-9;
    s+=`<g transform="translate(${tx},${ty})"><rect x="${-w/2}" y="0" width="${w}" height="11" rx="2" fill="#fffdf4" stroke="#d8c9a8" stroke-width=".8"/><text y="8" font-size="7" text-anchor="middle" font-weight="700" font-family="Fredoka" fill="#3a2a1c">${short(id)} <tspan fill="#c8432f">₱${pr(id)}</tspan></text></g>`}
  if(pr(id)<it.p){const sx=sp.t==='h'?sp.cx:sp.t==='s'?sp.x+sp.w/2:sp.x+18,sy=sp.t==='h'?sp.y+sp.h-15:sp.t==='s'?sp.y+sp.h-14:sp.y-20;s+=`<g transform="translate(${sx},${sy}) rotate(-6)"><rect x="-12" y="-5" width="24" height="10" rx="2" fill="#c8432f"/><text y="3" font-size="7" text-anchor="middle" font-weight="800" font-family="Fredoka" fill="#fff">SALE</text></g>`}
  const bx=sp.t==='h'?sp.cx+10:sp.x+sp.w-6,by=sp.t==='h'?sp.y+8:sp.y+sp.h-24;
  if(!st)s+=`<g transform="translate(${bx},${by})"><rect x="-13" y="-6" width="26" height="12" rx="6" fill="#c8432f"/><text y="3" font-size="7.5" text-anchor="middle" font-weight="700" font-family="Fredoka" fill="#fff">Ubos</text></g>`;
  return s}
function staticBits(){
  const sc=decoOpt('estante')[3],bam=S.deco&&S.deco.estante==='kawayan';
  const board=(x,y,w)=>`<rect x="${x}" y="${y}" width="${w}" height="12" rx="2" fill="rgba(40,60,50,.18)"/><path d="M${x} ${y}h${w}l-4 -6h-${w-8}z" fill="${sc[0]}"/><rect x="${x}" y="${y}" width="${w}" height="8" fill="${sc[1]}"/>${bam?Array.from({length:Math.floor(w/30)},(_,k)=>`<path d="M${x+15+k*30} ${y}v8" stroke="#8a7a3a" stroke-width="1.5"/>`).join(''):''}`;
  $('shelves').innerHTML=board(4,176,162)+board(4,241,162)+board(634,176,162)+board(634,241,162)+board(806,110,588)+board(806,176,588)+board(806,241,588)+board(-594,176,588)+board(-594,241,588);
  let s='';for(let i=0;i<7;i++){const y=48+i*8,x=588+Math.sin(i)*3;s+=`<circle cx="${x}" cy="${y}" r="3.4" fill="#fff"/><circle cx="${x}" cy="${y}" r="1.2" fill="#f2e6a8"/>`}
  $('samp').innerHTML=s+'<path d="M588 102l-4 10M588 102l4 10" stroke="#c8432f" stroke-width="2"/>';
  let m='';for(let x=-1400;x<=1600;x+=60){m+=`<path d="M${400+(x-400)*.55} 259L${x} 400"/>`}
  $('seams').innerHTML=m}
function drawProds(){applyPos();
  let g='';
  SPOTS.filter(spotOn).forEach(sp=>{const id=S.disp[sp.id];
    const hit=`<rect x="${sp.x}" y="${sp.y}" width="${sp.w}" height="${sp.h}" fill="transparent"/>`;
    if(id&&avail(item(id)))g+=`<g class="prod" data-spot="${sp.id}" data-a="${id}" role="button" aria-label="${item(id).n}">${spotArt(sp,id)}${hit}</g>`;
    else g+=`<g data-spot="${sp.id}">${sp.t==='j'?`<rect x="${sp.x+1}" y="${sp.y+8}" width="34" height="42" rx="8" fill="rgba(240,250,255,.15)" stroke="#fff" stroke-opacity=".5" stroke-dasharray="3 3"/>`:''}${hit}</g>`});
  $('prods').innerHTML=g;drawSecs();
  let d='';
  if(S.up.bander){const c=['#c8432f','#f2b632','#3f7d4e','#4f7fb0','#f49ac1'];d+='<path d="M204 46Q400 64 596 46" stroke="#5a3418" fill="none"/>';for(let i=0;i<19;i++){const x=208+i*20,y=47+Math.sin(i/18*Math.PI)*9;d+=`<path d="M${x} ${y}l9 13 9-13z" fill="${c[i%5]}"/>`}}
  let gear='';if(S.up.radyo)gear+='<g transform="translate(498,268)"><rect width="50" height="26" rx="6" fill="#c8432f"/><rect width="50" height="6" rx="3" fill="#e06a55"/><circle cx="14" cy="15" r="7" fill="#3a2a1c"/><path d="M27 10h18M27 15h18M27 20h18" stroke="#fff" stroke-width="1.5"/><path d="M8 0l10-10" stroke="#3a2a1c" stroke-width="2"/></g>';
  const fanOn=S.fanOn!==false,lightOn=S.lightOn!==false;
  gear+=`<g transform="translate(-34,-8)"><g id="fan" style="cursor:pointer" role="button" aria-label="Bentilador sa dingding"><path d="M202 60h86" stroke="#6a7e86" stroke-width="4"/><rect x="198" y="52" width="10" height="16" rx="2" fill="#8aa0a8"/><circle cx="306" cy="62" r="20" fill="#cfe6ee" opacity=".6" stroke="#7aa4b4" stroke-width="2"/><g transform="translate(306,62)"><path d="M0 0l0-16M0 0l14 8M0 0l-14 8" stroke="#4f7fb0" stroke-width="6" stroke-linecap="round">${fanOn?'<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur=".45s" repeatCount="indefinite"/>':''}</path></g><path d="M286 62a20 20 0 0 1 40 0M290 50h32M290 74h32" stroke="#7aa4b4" stroke-width="1.1" fill="none"/><circle cx="306" cy="62" r="4" fill="#3d6690"/></g></g>`;
  gear+=`<g transform="translate(116,98)"><rect x="-22" y="-10" width="44" height="22" rx="3" fill="#f4f1ea" stroke="#b8b0a0"/>
   <g data-sw="light" style="cursor:pointer" role="button" aria-label="Switch ng ilaw"><rect x="-19" y="-7" width="17" height="16" rx="2" fill="${lightOn?'#ffd36a':'#d8d2c4'}"/><rect x="-14" y="${lightOn?-5:2}" width="7" height="5" rx="1" fill="#fff"/><text x="-10.5" y="18" text-anchor="middle" font-size="5" font-weight="800" font-family="Nunito" fill="#3a2a1c">ILAW</text></g>
   <g data-sw="fan" style="cursor:pointer" role="button" aria-label="Switch ng bentilador"><rect x="2" y="-7" width="17" height="16" rx="2" fill="${fanOn?'#8ad0e0':'#d8d2c4'}"/><rect x="7" y="${fanOn?-5:2}" width="7" height="5" rx="1" fill="#fff"/><text x="10.5" y="18" text-anchor="middle" font-size="5" font-weight="800" font-family="Nunito" fill="#3a2a1c">FAN</text></g></g>`;
  gear+=`<g><path d="M356 0v44" stroke="#3a2a1c" stroke-width="1.5"/><rect x="351" y="42" width="10" height="8" rx="2" fill="#5a4a3a"/>${lightOn?'<circle cx="356" cy="60" r="26" fill="url(#glow)" opacity=".9"/>':''}<path d="M348 50h16q4 8-2 16h-12q-6-8-2-16z" fill="${lightOn?'#fff6c0':'#d8d2c4'}" stroke="#c9b48a"/><rect x="352" y="66" width="8" height="4" fill="#a89a80"/></g>`;
  gear+=stations();
  $('deco').innerHTML=d;$('gear').innerHTML=gear;
  $('peek').innerHTML=cashTotal()>0?`<g transform="translate(322,293) rotate(-12) scale(.45)">${money(100)}</g><g transform="translate(352,292) rotate(10) scale(.45)">${money(50)}</g>`:'';
  drawSpots()}
function drawSpots(){
  if(phase!=='ayos'){$('spots').innerHTML='';return}
  if(moveMode){$('spots').innerHTML=SPOTS.filter(spotOn).map(sp=>`<rect x="${sp.x-1}" y="${sp.y-1}" width="${sp.w+2}" height="${sp.h+2}" rx="6" fill="rgba(79,127,176,.14)" stroke="#4f7fb0" stroke-width="2" stroke-dasharray="6 3" pointer-events="none"/>`).join('');return}
  $('spots').innerHTML=SPOTS.filter(spotOn).map(sp=>{const on=sel&&sel===sp.id,fit=sel&&sel.startsWith('b:')&&item(sel.slice(2)).d===sp.t;
    return `<rect x="${sp.x-1}" y="${sp.y-1}" width="${sp.w+2}" height="${sp.h+2}" rx="6" fill="${on?'rgba(242,182,50,.25)':fit?'rgba(63,125,78,.18)':'none'}" stroke="${on?'#f2b632':fit?'#3f7d4e':'#fffaf0'}" stroke-width="${on||fit?2.5:1.4}" stroke-dasharray="${on?'':'5 4'}" pointer-events="none"/>`}).join('')}
function drawBilao(){
  if(phase==='bagwait')return;let g='';
  if(phase==='sukli')give.forEach((v,i)=>g+=`<g data-g="${i}" style="cursor:pointer">${at(340+(i%6)*24,292+Math.floor(i/6)*16,money(v),v<=20?1:.6)}</g>`);
  else{const grp=[];tray.forEach((id,i)=>{let q=grp.find(x=>x.id===id);if(!q)grp.push(q={id,ix:[]});q.ix.push(i)});
    const G=grp.length,gap=Math.min(56,170/Math.max(1,G));
    grp.forEach((q,gi)=>{const big=(IH[q.id]||18)>24,sc=big?.6:.85,sx=(IW[q.id]||18)*sc*.7+3,gx=410+(gi-(G-1)/2)*gap;let b=1;while(b*(b+1)/2<q.ix.length)b++;
      let k=0,parts=[];for(let r=0;r<b&&k<q.ix.length;r++){const nr=Math.min(b-r,q.ix.length-k);for(let c=0;c<nr;c++,k++)parts.push([gx+(c-(nr-1)/2)*sx,318-r*(big?11:8),k])}
      g+=`<g data-r="${q.ix[q.ix.length-1]}" style="cursor:pointer">${parts.map(([x,y,k])=>at(x,y,ICON[q.id](k),sc)).join('')}</g>`})}
  $('bil').innerHTML=g}
function face(m){
  const k='#3a2216';let e;
  if(m==='happy')e=`<path d="M184 121q4-6 8 0M208 121q4-6 8 0" stroke="${k}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  else if(m==='sad')e=`<path d="M184 119q4 5 8 0M208 119q4 5 8 0" stroke="${k}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M187 125q-3 6 0 8q3-2 0-8z" fill="#7ec8e8"/>`;
  else e=`<ellipse cx="188" cy="121" rx="3.8" ry="4.8" fill="${k}"/><ellipse cx="212" cy="121" rx="3.8" ry="4.8" fill="${k}"/><circle cx="189.4" cy="119.2" r="1.4" fill="#fff"/><circle cx="213.4" cy="119.2" r="1.4" fill="#fff"/>`;
  if(m==='mad')e+=`<path d="M181 110l11 5M219 110l-11 5" stroke="${k}" stroke-width="2.8" stroke-linecap="round"/>`;
  if(m==='meh')e+=`<path d="M182 112h10M208 112h10" stroke="${k}" stroke-width="2.4" stroke-linecap="round"/>`;
  const mo={happy:'M192 132q8 8 16 0',ok:'M194 133q6 4 12 0',meh:'M195 135h10',mad:'M193 137q7-7 14 0',sad:'M194 137q6-5 12 0'}[m];
  return e+`<ellipse cx="180" cy="131" rx="5.5" ry="3.2" fill="#f49a90" opacity=".7"/><ellipse cx="220" cy="131" rx="5.5" ry="3.2" fill="#f49a90" opacity=".7"/><path d="${mo}" stroke="${k}" stroke-width="2.4" fill="${m==='happy'?'#c0504a':'none'}" stroke-linecap="round"/>`}
function hair(p){
  const h=p.h,cap=`<path d="M166 120A34 34 0 0 1 234 120Q216 98 200 101Q184 98 166 120Z" fill="${h}"/>`;
  const glasses='<circle cx="188" cy="121" r="8.5" fill="none" stroke="#5a4a3a" stroke-width="2"/><circle cx="212" cy="121" r="8.5" fill="none" stroke="#5a4a3a" stroke-width="2"/><path d="M196.5 121h7" stroke="#5a4a3a" stroke-width="2"/>';
  return {bun:`<circle cx="200" cy="80" r="13" fill="${h}"/>`+cap,
   lola:`<circle cx="200" cy="80" r="14" fill="${h}"/><path d="M190 76q10-6 20 0" stroke="#c8432f" stroke-width="2.5" fill="none"/>`+cap+glasses+'<path d="M168 124q-6 30 10 40M232 124q6 30-10 40" stroke="#c9a46e" stroke-width="1.2" fill="none"/>',
   short:cap+`<path d="M189 127q5 4 11 0q6 4 11 0" stroke="${h}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
   cap:`<path d="M166 114A34 34 0 0 1 234 114Z" fill="#c8432f"/><path d="M200 110h42q5 7-4 9h-38z" fill="#a8302a"/><circle cx="200" cy="82" r="4" fill="#a8302a"/>`,
   pony:cap+`<path d="M230 100q26 8 14 46q-6-22-18-34z" fill="${h}"/><circle cx="232" cy="102" r="4" fill="#f49ac1"/>`,
   bald:`<path d="M168 122q-6-14 4-20M232 122q6-14-4-20" stroke="${h}" stroke-width="7" stroke-linecap="round" fill="none"/>`+glasses,
   curly:cap+[170,185,200,215,230].map(x=>`<circle cx="${x}" cy="${94+Math.abs(x-200)/2.5}" r="9" fill="${h}"/>`).join('')+'<rect x="180" y="82" width="13" height="8" rx="3" fill="#f49ac1"/><rect x="207" y="82" width="13" height="8" rx="3" fill="#8ad0e0"/>',
   bob:`<path d="M164 136V112A36 36 0 0 1 236 112V136H226V114Q200 100 174 114V136Z" fill="${h}"/><rect x="214" y="96" width="14" height="6" rx="3" fill="#f2b632"/>`,
   turban:`<path d="M164 118q0-42 36-44q36 2 36 44q-36-14-72 0z" fill="#8ad0e0"/><path d="M176 86q24-18 48 0q-4 18-24 20q-20-2-24-20z" fill="#8ad0e0"/><path d="M170 106q30-12 60 0M176 94q24-10 48 0M186 82q14-6 28 0" stroke="#fff" stroke-width="3" fill="none" opacity=".85"/>`,
   pigtail:cap+`<circle cx="162" cy="114" r="10" fill="${h}"/><circle cx="238" cy="114" r="10" fill="${h}"/><circle cx="168" cy="104" r="4" fill="#f2b632"/><circle cx="232" cy="104" r="4" fill="#f2b632"/>`,
   spiky:`<path d="M166 118L169 94L180 102L187 84L198 98L208 82L216 98L227 88L234 118Q200 100 166 118Z" fill="${h}"/>`}[p.st]}
function person(p,m,reach){
  const fl=p.fl?[[176,196],[214,188],[196,222],[228,214],[170,226]].map(([x,y])=>`<g transform="translate(${x},${y})"><circle r="4" fill="#fff"/><circle r="1.6" fill="#f2b632"/></g>`).join(''):'';
  return `<ellipse cx="200" cy="246" rx="50" ry="7" fill="rgba(40,25,10,.2)"/><rect x="190" y="140" width="20" height="50" rx="6" fill="${p.s}"/><path d="M190 148h20v12q-10 6-20 0z" fill="#000" opacity=".13"/><path d="M148 254q0-54 22-68q14-8 30-8t30 8q22 14 22 68z" fill="${p.b}"/><path d="M148 254q0-54 22-68q14-8 30-8q-28 8-32 76z" fill="#000" opacity=".08"/><path d="M232 196q10 22 10 56" stroke="#fff" stroke-opacity=".22" stroke-width="6" fill="none"/>${fl}
   <path d="M188 179q12 18 24 0z" fill="${p.s}"/><path d="M185 179q15 22 30 0" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="3" stroke-linecap="round"/>${p.towel?'<path d="M162 194q38-24 76 0l-3 13q-35-17-70 0z" fill="#e05a4a"/><path d="M166 198q34-19 68 0" stroke="#fff" stroke-width="3" fill="none"/><path d="M224 198l9 46h13l-8-48z" fill="#e05a4a"/><path d="M232 206l6 34" stroke="#fff" stroke-width="2.5"/>':''}
   <circle cx="156" cy="224" r="9" fill="${p.s}"/>${reach?'':`<circle cx="244" cy="224" r="9" fill="${p.s}"/>`}
   <circle cx="200" cy="116" r="34" fill="${p.s}"/><circle cx="200" cy="116" r="34" fill="url(#hl)" opacity=".7"/><path d="M200 150a34 34 0 0 0 33-26a40 40 0 0 1-33 20z" fill="#000" opacity=".07"/>
   <ellipse cx="166" cy="120" rx="5" ry="7" fill="${p.s}"/><ellipse cx="234" cy="120" rx="5" ry="7" fill="${p.s}"/>
   <g transform="translate(0,-2)">   ${hair(p)}${face(m)}</g>`}
const PCAT=[['laso','Laso','leeg'],['bandana','Bandana','leeg'],['sombrero','Sombrero','ulo'],['damit','Damit','damit']];
const PV=[
 ['laso_pula','laso','Pulang laso',30,1,['#d8403a','#a8302a']],['laso_rosas','laso','Rosas na laso',30,1,['#f49ac1','#d86a9a']],['laso_dilaw','laso','Dilaw na laso',40,2,['#f2c230','#c9921a']],['laso_polka','laso','Asul na may tuldok',50,2,['#4f7fb0','#2f5480','dots']],['laso_ginto','laso','Gintong laso',90,3,['#e9c25a','#b8892a','shine']],
 ['ban_asul','bandana','Asul na bandana',60,2,['#3d6690','dots']],['ban_pula','bandana','Pulang bandana',60,2,['#c8432f','dots']],['ban_check','bandana','Berdeng checkered',80,3,['#3f7d4e','check']],['ban_dilaw','bandana','Dilaw na bulaklakin',80,3,['#f2b632','flower']],
 ['som_salakot','sombrero','Salakot',120,2,['salakot']],['som_beret','sombrero','Pulang beret',100,3,['beret','#c8432f']],['som_beretb','sombrero','Itim na beret',100,3,['beret','#2e2e2e']],['som_korona','sombrero','Korona',300,5,['korona']],['som_pasko','sombrero','Sombrero ng Pasko',200,6,['pasko']],
 ['dam_guhitp','damit','Kamisetang guhit-pula',150,3,['guhit','#e85d5d']],['dam_guhita','damit','Kamisetang guhit-asul',150,3,['guhit','#4f7fb0']],['dam_kapote','damit','Dilaw na kapote',150,3,['kapote','#f7c948']],['dam_kapoteb','damit','Asul na kapote',150,3,['kapote','#7fb4e0']],
 ['dam_barong','damit','Barong Tagalog',250,4,['barong']],['dam_jerseyp','damit','Pulang jersey',200,4,['jersey','#c8432f']],['dam_jerseya','damit','Asul na jersey',200,4,['jersey','#3d6690']],['dam_baro','damit',"Baro't saya",250,5,['baro','#e85d9a']],['dam_baroa','damit',"Asul na baro't saya",250,5,['baro','#6a9ad0']]];
const pv=id=>PV.find(v=>v[0]===id);
function wearSVG(id){
  const v=pv(id);if(!v)return {o:''};const a=v[5],cat=v[1];
  if(cat==='laso'){const [c1,c2,p]=a;return {o:`<path d="M50 382l-13-8q-3 8 0 16zM50 382l13-8q3 8 0 16z" fill="${c1}"/>${p==='dots'?'<g fill="#fff"><circle cx="42" cy="380" r="1.3"/><circle cx="44" cy="386" r="1.3"/><circle cx="58" cy="380" r="1.3"/><circle cx="56" cy="386" r="1.3"/></g>':''}${p==='shine'?'<path d="M40 378l6 3M60 378l-6 3" stroke="#fff6c0" stroke-width="2"/>':''}<circle cx="50" cy="382" r="4" fill="${c2}"/><circle cx="49" cy="381" r="1.3" fill="#fff" opacity=".6"/>`}}
  if(cat==='bandana'){const [c,p]=a;const pat=p==='dots'?'<g fill="#fff">'+[[36,379],[46,383],[56,383],[64,379],[50,390]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3"/>`).join('')+'</g>':p==='check'?'<path d="M34 380h32M38 386h24M42 376v12M50 376v18M58 376v12" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/>':'<g>'+[[40,380],[56,381],[50,388]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#fff"/><circle cx="${x}" cy="${y}" r=".8" fill="#e8484f"/>`).join('')+'</g>';
    return {o:`<path d="M28 374q22 12 44 0l-4 8q-18 9-36 0z" fill="${c}"/><path d="M40 384l10 14 10-14z" fill="${c}"/>${pat}<circle cx="68" cy="377" r="3" fill="${c}" stroke="rgba(0,0,0,.25)"/>`}}
  if(cat==='sombrero'){const t=a[0];return {o:t==='salakot'?'<path d="M20 345q30-34 60 0z" fill="#d9b06a"/><path d="M20 345q30-34 60 0" fill="url(#hl)" opacity=".5"/><path d="M28 340q22-20 44 0M36 334q14-12 28 0M50 316v28" stroke="#a8824a" fill="none" stroke-width="1.2"/><circle cx="50" cy="317" r="3" fill="#a8824a"/>'
    :t==='beret'?`<ellipse cx="54" cy="340" rx="24" ry="9" fill="${a[1]}"/><ellipse cx="54" cy="338" rx="24" ry="9" fill="url(#hl)" opacity=".4"/><path d="M54 331v-4" stroke="${a[1]}" stroke-width="3" stroke-linecap="round"/>`
    :t==='korona'?'<path d="M34 344l4-16 7 9 5-14 5 14 7-9 4 16z" fill="#f2c230" stroke="#c9921a" stroke-width="1.2"/><path d="M34 344h32" stroke="#c9921a" stroke-width="2"/><circle cx="50" cy="331" r="2.4" fill="#c8432f"/><circle cx="41" cy="338" r="1.8" fill="#4f7fb0"/><circle cx="59" cy="338" r="1.8" fill="#3f7d4e"/>'
    :'<path d="M30 348q16-32 42-14q6 6 0 14z" fill="#d8403a"/><path d="M72 334q10 10 8 20" stroke="#d8403a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="80" cy="356" r="5" fill="#fff"/><path d="M28 348q22 6 46 0" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>'}}
  const t=a[0],c=a[1],sh='<path d="M58 356q40-14 84 2l6 26q-46 16-94 0z" fill="url(#hl)" opacity=".35"/>';
  return {o:t==='guhit'?`<path d="M58 358q40-14 82 2l6 24q-46 16-92 0z" fill="#fff"/><path d="M60 364q40-12 82 2M58 372q42-12 86 2M58 380q44-10 88 2" stroke="${c}" stroke-width="3" fill="none"/>${sh}`
   :t==='kapote'?`<path d="M54 356q44-16 90 4l6 26q-50 16-100 0z" fill="${c}"/>${sh}<circle cx="84" cy="370" r="2" fill="rgba(0,0,0,.3)"/><circle cx="96" cy="372" r="2" fill="rgba(0,0,0,.3)"/>`
   :t==='barong'?'<path d="M56 356q42-16 88 2l6 26q-48 16-98 0z" fill="#fbf4e2" opacity=".92"/><path d="M98 352v32" stroke="#e0cfa0" stroke-width="1.5"/>'+[0,1,2,3].map(k=>`<path d="M86 ${358+k*7}q6-4 12 0q6 4 12 0" stroke="#c9a46e" fill="none"/>`).join('')
   :t==='jersey'?`<path d="M58 356q40-14 84 2l6 26q-46 16-94 0z" fill="${c}"/><path d="M58 356q40-14 84 2" stroke="#fff" stroke-width="3" fill="none"/><text x="100" y="381" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" font-family="Nunito">8</text>${sh}`
   :`<path d="M56 358q42-14 88 2l6 26q-48 16-98 0z" fill="${c}"/><path d="M60 370q40-8 84 4" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>${sh}`}}
function curWear(){S.petOwn=S.petOwn||{};if(!S.wear){S.wear={};if(!S.catAcc||S.catAcc==='laso'){S.wear.leeg='laso_pula';S.petOwn.laso_pula=1}}return S.wear}
const FOOD=[['tuyo','Tuyo',10,35],['isda','Pritong isda',25,70],['catfood','Cat food',40,100]];
function petSVG(w,f){
  const sad=f<20,nk=wearSVG(w.leeg).o,ht=wearSVG(w.ulo).o,bd=wearSVG(w.damit).o;
  return `<ellipse cx="92" cy="396" rx="62" ry="9" fill="rgba(40,20,5,.28)"/>
  <path d="M140 384q30 4 22 -18q-4 -10 -14 -6" stroke="#d98a3a" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="98" cy="376" rx="50" ry="23" fill="url(#catg)"/>
  <path d="M84 356q6 8 0 18M100 354q6 8 0 18M116 357q6 8 0 16" stroke="#c97a2a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>${bd}
  <ellipse cx="62" cy="394" rx="12" ry="6" fill="#ffd8a0"/><ellipse cx="84" cy="397" rx="12" ry="6" fill="#ffd8a0"/>
  <circle cx="50" cy="360" r="22" fill="url(#catg)"/>
  <path d="M33 ${sad?352:346}l-5 -18 15 10zM67 ${sad?352:346}l5 -18 -15 10z" fill="#f0b060"/><path d="M34 344l-2 -9 7 5zM66 344l2 -9 -7 5z" fill="#f4a0a0" ${sad?'opacity=".4"':''}/>
  ${sad?'<path d="M40 360q4 3 8 0M53 360q4 3 8 0" stroke="#3a2216" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M45 371q5 -3 10 0" stroke="#3a2216" stroke-width="1.6" fill="none"/>'
       :'<path d="M40 359q4 -4 8 0M53 359q4 -4 8 0" stroke="#3a2216" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M48 366l2 2 2 -2z" fill="#c0504a"/><path d="M46 370q4 3 8 0" stroke="#3a2216" stroke-width="1.5" fill="none"/>'}
  <ellipse cx="40" cy="366" rx="4" ry="2.4" fill="#f49a90" opacity=".7"/><ellipse cx="61" cy="366" rx="4" ry="2.4" fill="#f49a90" opacity=".7"/>
  <path d="M44 367h-14M44 369l-13 4M56 367h14M56 369l13 4" stroke="#fff" stroke-width=".9"/>${nk}${ht}`}
let petCat='laso';
function petGrid(){const W=curWear(),slot=PCAT.find(x=>x[0]===petCat)[2],cw=W[slot]&&pv(W[slot])&&pv(W[slot])[1]===petCat?W[slot]:'';
  return [['none','',' Wala',0,1]].concat(PV.filter(v=>v[1]===petCat)).map(v=>{const id=v[0],isNone=id==='none',n=isNone?'Tanggalin':v[2],c=v[3],lv=v[4],on=isNone?!cw:cw===id,lock=!isNone&&lv>S.lvl,own=isNone||S.petOwn[id],pw=Object.assign({},W);pw[slot]=isNone?'':id;
   return `<button data-pv="${id}" ${lock?'disabled':''} style="display:flex;flex-direction:column;align-items:center;padding:6px 4px;border-radius:10px;background:${on?'#e3f1dd':'#f6ecd6'};border:2px solid ${on?'#3f7d4e':'transparent'};min-height:0"><svg viewBox="14 306 160 100" width="86" height="54" style="${lock?'filter:grayscale(1);opacity:.5':''}">${petSVG(pw,70)}</svg><span style="font-size:12px;font-weight:800">${n}</span><span style="font-size:11px;color:#7a6450">${lock?'Sarado pa':isNone?'':on?'Suot na':own?'Nabili na':'₱'+c}</span></button>`}).join('')}
const CATG='<defs><radialGradient id="catg" cx=".4" cy=".3" r=".75"><stop offset="0" stop-color="#ffd8a0"/><stop offset=".55" stop-color="#f0b060"/><stop offset="1" stop-color="#c9823a"/></radialGradient></defs>';
function drawPet(){
  const g=$('pet');if(!g)return;if(phase==='title'){g.innerHTML='';return}
  const f=S.food==null?70:S.food;
  g.innerHTML=CATG+`<g transform="translate(10,6)">${petSVG(curWear(),f)}${f<20?'<text x="150" y="382" font-size="11" font-weight="800" fill="#c8432f" font-family="Nunito">gutom…</text>':''}</g>`}
function petBonus(){const f=S.food==null?70:S.food;return f>=50}
function drawCust(m){
  if(!cur)return;m=m||moodOf(cur.pat);cur.m=m;
  $('cust').innerHTML=`<g transform="translate(100,12)${cur.p.kid?' translate(200,252) scale(.8) translate(-200,-252)':''}">${person(cur.p,m,!$('hand').classList.contains('hide'))}</g>`;
  $('mood').textContent=MOOD[m];$('mood').dataset.m=m}
function drawHand(){
  const p=cur.p,pay=cur.paid||[];
  $('hand').innerHTML=`<g transform="translate(100,30)"><rect x="186" y="184" width="30" height="36" rx="12" fill="${p.b}"/><circle cx="201" cy="224" r="11" fill="${p.s}"/><circle cx="198" cy="220" r="5" fill="#fff" opacity=".25"/>`+
   pay.slice(0,3).map((v,i)=>at(196+i*8,240-i*4,money(v,cur.fake&&i===0),v<=20?1:.75)).join('')+`<path d="M193 230q8 6 16 0" stroke="${p.s}" stroke-width="7" stroke-linecap="round" fill="none"/></g>`}
function sky(){
  const f=today.total?today.n/today.total:0,night=phase==='closed'||phase==='ayos';
  const c=night?['#3c4a7a','#a68aa8']:f<.34?['#9fd3e6','#fde7c2']:f<.67?['#ffd59a','#fff0cf']:['#5a5a9a','#f39a6b'];
  $('s1').setAttribute('stop-color',c[0]);$('s2').setAttribute('stop-color',c[1]);
  $('sunc').setAttribute('cy',night?70:88+f*50);$('sun').setAttribute('cy',night?70:88+f*50);$('sunc').setAttribute('fill',night?'#f4f1e0':'#fff0b0')}
function stats(){$('lvl').textContent=S.day<=CH_DAYS?S.day+'/'+CH_DAYS:S.day;$('xpi').style.width=(today.total?Math.min(100,today.n/today.total*100):0)+'%';$('money').textContent=cashTotal();const r=Math.round(S.rep);$('rep').textContent='★'.repeat(r)+'☆'.repeat(5-r)}
function say(t,who,mad){const b=$('bub');if(!t){b.classList.add('hidden');return}b.classList.remove('hidden','mad');void b.offsetWidth;if(mad)b.classList.add('mad');
  $('who').textContent=who||'';$('say').textContent=t;const live=cur&&who===cur.p.n;
  $('patw').style.display=$('tier').style.display=$('mood').style.display=live?'':'none';if(live)$('tier').textContent=cur.p===LOLA?'Lola mo ♥♥♥':tierOf(S.rel[cur.p.n]||0)}
const hint=t=>{$('hint').classList.remove('tut');$('hint').textContent=t||''};
function pop(t,x,y,q){const h=document.createElement('div');h.className='float'+(q?' qpop':'');h.textContent=t;h.style.left=x;h.style.top=y;$('board').appendChild(h);setTimeout(()=>h.remove(),1000)}
const rep=d=>{S.rep=Math.max(0,Math.min(5,S.rep+d));stats()};
const mood=d=>{cur.pat=Math.max(0,Math.min(100,cur.pat+d));drawCust()};

/* ================= GAME FLOW ================= */
function addAlbum(t){S.album=S.album||[];if(S.album.some(a=>a.t===t))return;S.album.push({t,d:S.day});setTimeout(()=>pop('Bagong alaala sa album!','36%','18%','q'),300);save()}
const BADGES=[['unang','Unang Benta','Nakabenta sa unang suki',()=>S.hearts>=1],['mintis','Walang Mintis sa Sukli','Isang araw na walang mali, 5+ suki',()=>S.cleanDay],['paborito','Paborito ng Barangay','3 suking Kapamilya',()=>Object.values(S.rel).filter(r=>r>=10).length>=3],
 ['matalas','Matalas ang Mata','Nakahuli ng 3 pekeng pera',()=>(S.fakeCaught||0)>=3],['maayos','Maayos na Tindahan','4 na section na tama ang pangalan',()=>SECS.filter(x=>{const n=S.sec&&S.sec[x.id];return n&&CAT.some(c=>c[1].toLowerCase()===n.toLowerCase())}).length>=4],
 ['bigay','Mapagbigay','Nagpatawad ng 3 utang',()=>(S.forgiven||0)>=3],['kwentista','Kwentista','15 magandang kwentuhan',()=>(S.kwGood||0)>=15],['palabiro','Palabiro','10 nakakatawang sagot sa reklamo',()=>(S.biroGood||0)>=10],['banat','Hari ng Banat','30 nakakatawang sagot sa reklamo',()=>(S.biroGood||0)>=30],['masipag','Masipag','Umabot sa Araw 10',()=>S.day>=10],['tindera','Tindera ng Taon','Umabot sa Level 5',()=>S.lvl>=5]];
function checkBadges(){S.badges=S.badges||{};BADGES.forEach(([id,n,,f])=>{if(!S.badges[id]&&f()){S.badges[id]=S.day;setTimeout(()=>pop('Parangal: '+n,'34%','12%','q'),600)}});save()}
const STAR_P='M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z';
const starSVG=(n,sz)=>[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="star${i<n?' on':''}"${sz?` style="width:${sz}px;height:${sz}px"`:''}><path d="${STAR_P}"/></svg>`).join('');
const chStars=()=>{let t=0;for(let d=1;d<=CH_DAYS;d++)t+=(S.best&&S.best[d])||0;return t};
const ENDING=()=>`<div class="letter">Apo, labindalawang araw kang nagbantay ng tindahan. Kilala ka na ng buong kanto: si Junjun sa kendi, si Lolo Pido sa kwento, pati si Marites sa chismis. Hindi lang paninda ang binebenta natin dito. Samahan. Ituloy mo lang, ha? — Lola Iska</div><div class="ev">Tapos na ang Kabanata 1 · ${chStars()} sa 36 na bituin. Tuloy ang tindahan sa Malayang laro.</div>`;
function kalSheet(){let g='';for(let d=1;d<=CH_DAYS;d++){const b=(S.best&&S.best[d])||0,done=d<S.day,now=d===S.day;
  g+=`<div class="kday${done?' done':''}${now?' now':''}"><span class="kn">${d}</span><span class="kt">${DAYNAME[d-1]}</span><span class="ks">${done?starSVG(b,14):now?'Ngayon':''}</span></div>`}
  return `<div class="mhead"><span class="kick">Kabanata 1 · ${chStars()} / 36 bituin</span><h2>Kalendaryo ni Lola</h2></div><div class="kal">${g}</div>${S.day>CH_DAYS?'<p>Tapos na ang kabanata. Malayang laro na: patuloy na dadami ang suki.</p>':''}`}
const needXP=l=>[250,400,550,700][l-1]||700+(l-4)*150;
function addXP(n){S.xp=(S.xp||0)+n;stats()}
const TOD={umaga:['pandesal','kape','gatas','itlog','asukal'],hapon:['chichirya','biskwit','ensaymada','juice','polvoron','kendi'],gabi:['softdrinks','yelo','noodles','sardinas','bigas','cornedbeef']};
const TODN={umaga:'Umaga',hapon:'Hapon',gabi:'Gabi'};
const todOf=()=>{const f=today.total?today.n/today.total:0;return f<.34?'umaga':f<.67?'hapon':'gabi'};
const ST=()=>STAGES[Math.min(S.lvl,STAGES.length)-1];
const orderText=o=>o.map(x=>{const it=item(x.id);return x.q+' '+(it.unit?it.unit+' ':'')+it.n}).join(' at ');
const total=()=>Math.max(0,cur.order.reduce((s,o)=>s+pr(o.id)*o.q,0)-(cur.disc||0));
const dayTotal=()=>Math.max(3,L().c+(S.up.bander?2:0)+(EVENTS[EV].dc||0));
function goalHtml(){const g=goals();return `<ol class="goals"><li>Makapagsilbi ng <b>${g.serve}</b> suki</li><li>Walang maling abot o sukli</li><li><b>${g.happy}</b> suking masaya ang umalis</li></ol>`}
function letter(){const st=ST(),l=L();pickEvent();genMissions();
  modal(`<div class="mhead"><span class="kick">${S.day<=CH_DAYS?`Kabanata 1 · Araw ${S.day} ng ${CH_DAYS}`:`Malayang laro · Araw ${S.day}`}</span><h2>${S.day<=CH_DAYS?DAYNAME[S.day-1]:'Isa pang araw sa kanto'}</h2></div>${S.read!==S.lvl&&S.lvl<=STAGES.length?`<div class="letter">${st.letter}</div>`:''}${l.nw?`<div class="note"><b>Bilin ni Lola</b>${l.nw}</div>`:''}${EV!=='none'?`<div class="ev">${EVENTS[EV].n} ${EVENTS[EV].t}</div>`:''}<b>Para sa tatlong bituin</b>${goalHtml()}<b>Mga hamon</b>${misHtml()}<div class="btns"><button class="go" id="mopen">Buksan ang tindahan · ${dayTotal()} suki</button></div>`);S.read=S.lvl;save()}
function openDay(){line=[];if(EV!=='none')addAlbum(`Unang ${EVENTS[EV].n.replace('!','').toLowerCase()} sa tindahan`);$('modal').classList.remove('on');sel=null;$('bodega').classList.add('hidden');drawProds();if(S.day>=2)S.tut=1;today={earn:0,bad:0,n:0,ok:0,happy:0,kw:0,total:dayTotal()};queue=today.total;phase='opening';draw();drawFx();
  $('shutter').classList.add('up');tone(220,.5,'sawtooth',.03);setTimeout(rooster,700);setTimeout(()=>{say(EV!=='none'?EVENTS[EV].t:'Bukas na ang tindahan! Parating na ang unang suki.',EV!=='none'?EVENTS[EV].n:`Level ${S.lvl} · Araw ${S.day}`);drawFx();next()},1300)}
function pickOrder(p){
  const all=ITEMS.filter(avail),disp=all.filter(i=>shown(i.id)),order=[];
  const mx=L().mx,k=mx===1||Math.random()<.5?1:(mx>=3&&Math.random()<.35?3:2);let tries=0;
  while(order.length<Math.min(k,all.length)&&tries++<50){
    let it=Math.random()<.88&&disp.length?disp[rnd(disp.length)]:all[rnd(all.length)];
    const td=TOD[todOf()].filter(id=>avail(item(id))&&shown(id));if(td.length&&Math.random()<.4)it=item(td[rnd(td.length)]);
    const bias=(EVENTS[EV].bias||[]).filter(id=>avail(item(id)));if(bias.length&&Math.random()<.55)it=item(bias[rnd(bias.length)]);
    if(p.kid&&Math.random()<.6)it=item(Math.random()<.5&&avail(item('chichirya'))?'chichirya':'kendi');
    if(order.some(o=>o.id===it.id))continue;
    order.push({id:it.id,q:it.d==='p'?1+rnd(5):it.d==='b'?1+rnd(3):['kendi','biskwit'].includes(it.id)?2+rnd(4):it.id==='posporo'||it.id==='kandila'?1+rnd(3):it.p<=10?1+rnd(3):1})}
  return order}
function next(){
  tray=[];give=[];$('hand').classList.add('hide');$('cust').classList.add('out');$('lid').classList.remove('open');
  if(queue<=0){setTimeout(closeDay,700);return}
  queue--;phase='leaving';draw();
  setTimeout(()=>{
    if(!line.length)line.push(newGuest(cur&&cur.p));let gq=line.shift();if(L().fin&&queue===0&&!S.lolaMet)gq={p:LOLA,wait:0};const p=gq.p;while(line.length<Math.min(3,queue))line.push(newGuest(p));drawLine();
    const order=pickOrder(p);
    cur={p,order,pat:90,rate:(p.r||3)*L().pat*(S.fanOn!==false?.75:1),petted:0,ask:feat('utang')&&p!==LOLA&&!p.kid&&Math.random()<.2&&(S.utang[p.n]||0)<120};
    S.rel[p.n]=S.rel[p.n]||0;let pre='';const bz=S.buzz[p.n];
    if(bz){if(bz.t==='rival')pre=bz.d>0?`Narinig kong nainis daw si ${bz.src} dito. Buti nga! `:`Ikaw pala ang paborito ni ${bz.src}, ha? `;
      else pre=bz.d>0?`Sabi ni ${bz.src}, ang bait mo raw! `:`Narinig ko kay ${bz.src}, nagkamali ka raw sa kanya… `;
      cur.pat=bz.d>0?100:68;delete S.buzz[p.n]}
    if(gq.wait){cur.pat=Math.max(40,cur.pat-gq.wait*8);pre+=PICK(RK.waited)+' '}
    if(todOf()==='gabi'&&S.lightOn===false&&EV!=='brownout'){cur.pat-=10;pre+=PICK(['Ang dilim naman dito, buksan mo ang ilaw! ','Hindi ko makita ang paninda, ang dilim! '])}
    if(petBonus())cur.pat=Math.min(100,cur.pat+5);else if((S.food||0)<20&&Math.random()<.3)pre+='Payat na ang pusa mo, pakainin mo naman! ';
    if(!gq.wait&&Math.random()<.22){const env=[...(SET.pasko?[...RK.pasko,...RK.pasko]:[]),...RK.random.filter(x=>!petBonus()||!/langaw/.test(x)),...(S.fanOn!==false?[]:RK.init),...(S.up.radyo?[]:RK.tahimik)];pre+=PICK(env)+' ';cur.pat-=5}
    const owe=S.utang[p.n]||0;
    if(owe&&Math.random()<.3){addCash(split(owe));delete S.utang[p.n];S.rel[p.n]+=1;pre+=`Heto na pala ang ₱${owe} na utang ko. Salamat sa tiwala! `;clink();stats();save()}
    drawCust();$('cust').classList.remove('out');sky();drawFx();
    const tn=todOf();if(today.seg!==tn){if(today.seg)pop(tn==='hapon'?'Hapon na! Oras ng meryenda':'Gabi na! Hanap ng softdrinks at ulam','28%','24%','q');today.seg=tn}
    const stry=(STORY[p.n]||[]).find(x=>(S.rel[p.n]||0)>=x.at&&!(S.story||{})[p.n+x.at]);
    if(p===LOLA){phase='kwento';cur.kw=LOLA_KW;cur.story='lola';say(LOLA_KW.q,p.n)}
    else if(stry&&feat('kwento')){phase='kwento';cur.kw=stry;cur.story=p.n+stry.at;say(pre+stry.q,p.n)}
    else if(feat('kwento')&&KW[p.n]&&Math.random()<.4){phase='kwento';cur.kw=KW[p.n][rnd(KW[p.n].length)];say(pre+cur.kw.q,p.n)}
    else if(feat('biro')&&!gq.wait&&Math.random()<.15){phase='kwento';cur.kw=PICK(BIRO);cur.biro=1;say(pre+cur.kw.q,p.n)}
    else if(feat('reklamo')&&p.rek&&Math.random()<.5){const it=item(order[0].id);phase='reklamo';mood(-10);say(pre+`Ay naku, ang mahal naman ng ${it.n} mo! Sa kabila, ₱${Math.max(1,Math.min(it.p,pr(it.id))-2)} lang 'yan!`,p.n,true);bonk()}
    else{phase='order';const base=sum(order.map(o=>item(o.id).p*o.q)),mine=sum(order.map(o=>pr(o.id)*o.q)),ratio=mine/base;
      if(ratio>1.12){cur.pat-=Math.round((ratio-1)*70);if(Math.random()<.6)pre+=PICK(['Ang mahal naman ng presyo mo! ','Grabe, tumaas na naman! ','Sa kabila mas mura, ha! '])}else if(ratio<.95){cur.pat=Math.min(100,cur.pat+6);if(Math.random()<.4)pre+=PICK(['Ang mura dito, buti na lang! ','Sulit dito sa inyo! '])}
      const neat=order.every(o=>secMatch(o.id));if(neat){cur.pat=Math.min(100,cur.pat+8);if(Math.random()<.35)pre+=PICK(['Ang ayos ng tindahan mo, madaling hanapin! ','Uy, may pangalan na ang mga estante, galing! ','Ang linis tingnan ng estante mo, apo! '])}say(pre+`Pabili po! ${orderText(order)}.`,p.n)}
    draw()},800)}
function kwento(i){
  const a=cur.kw.a[i];if(cur.biro){cur.biro=0;if(a[2]>0){S.biroGood=(S.biroGood||0)+1;addXP(4);setTimeout(()=>pop('Panalo ang banat!','36%','22%'),300)}}if(cur.story==='lola'){S.lolaMet=1;addAlbum('Dumalaw si Lola Iska sa tindahan');cur.story=null}
  if(cur.story){S.story=S.story||{};S.story[cur.story]=1;if(cur.kw.album)addAlbum(cur.kw.album);cur.story=null}S.rel[cur.p.n]+=a[2];if(a[2]>0){misAdd('kwento',1);addXP(5);S.kwGood=(S.kwGood||0)+1}mood(a[3]);if(a[2]>0)pop('♥','38%','30%');
  if(a[4]==='libre'&&S.stock.kendi>0){S.stock.kendi--;buzz('Ate Bea','Junjun',1,'family');drawProds()}
  if(a[2]<0)bonk();else tone(880,.08);
  phase='chat';say(a[1],cur.p.n,a[2]<0);draw();
  line.forEach(g=>g.wait++);drawLine();
  setTimeout(()=>{if(phase!=='chat')return;phase='order';say(`Ay, oo nga pala. Pabili po! ${orderText(cur.order)}.`,cur.p.n);draw()},1900)}
function reklamo(ok){
  if(ok){cur.disc=2*cur.order.length;rep(.2);mood(15);phase='order';say(`Ayan! Ang bait mo talaga. O sige, ${orderText(cur.order)}.`,cur.p.n)}
  else if(Math.random()<.5){mood(-5);phase='order';say(`Hmp! Sige na nga. ${orderText(cur.order)}.`,cur.p.n)}
  else{drawCust('mad');rep(-.4);bonk();say('Hmp! Doon na lang ako sa kabilang tindahan!',cur.p.n,true);leave(1600,0);return}
  draw()}
function counts(a){const m={};a.forEach(x=>m[x]=(m[x]||0)+1);return m}
function handOver(){
  if(!tray.length){hint('Tapikin muna ang paninda sa estante.');return}
  const t=counts(tray),ok=cur.order.every(o=>t[o.id]===o.q)&&Object.keys(t).length===cur.order.length;
  if(!ok){bonk();today.bad++;rep(-.2);mood(-20);drawCust('mad');say(fill(rk('wrong'),{o:orderText(cur.order)}),cur.p.n,true);return}
  cur.order.forEach(o=>{S.stock[o.id]-=o.q;misAdd('sell',o.q,o.id)});tray=[];drawProds();yay();mood(8);
  if(cur.ask){phase='utang';say(`Ah… pwede bang pautang muna? ₱${total()} lang. Isulat mo na lang sa listahan, babayaran ko sa susunod!`,cur.p.n);draw()}
  else askBag()}
function utang(yes){
  if(yes){S.utang[cur.p.n]=(S.utang[cur.p.n]||0)+total();S.rel[cur.p.n]+=1;mood(10);say(`Salamat! Nakasulat na sa listahan, ha? Babayaran ko talaga.`,cur.p.n);pop('✎','14%','70%');leave(1600,1,1)}
  else{mood(-10);say('Ay, sige… babayaran ko na lang ngayon.',cur.p.n);setTimeout(askPay,1000)}}
const RKB={want:["Ha? Paano ko bibitbitin 'to nang walang plastik?","Naku, malalaglag 'to sa daan! Pa-plastik naman!","Wala akong dalang lalagyan, apo!"],
 nowant:["Ay, sayang ang plastik, may bayong ako!","Hindi na sana, apo, isa lang naman 'yan.","Plastik na naman? Kawawa ang kalikasan!"],
 ok:["Salamat, apo!","Ayan, ayos!","Ang galing mo, alam mo ang gusto ko!"]};
function singil(){
  const n=cur.p.n,owe=S.utang[n]||0;if(!owe||cur.singiled)return;cur.singiled=1;
  const r=S.rel[n]||0,p=r>=10?.85:r>=4?.65:.45,x=Math.random();let t,bad=0;
  if(x<p){addCash(split(owe));delete S.utang[n];today.earn+=owe;clink();t=PICK([`Ay, oo nga pala! Heto na ang ₱${owe}. Pasensya na sa tagal.`,`Heto, buo na: ₱${owe}. Salamat sa pasensya!`,`Ay, nahiya tuloy ako. Heto ang ₱${owe}.`])}
  else if(x<p+.25){const h=Math.ceil(owe/2);addCash(split(h));S.utang[n]=owe-h;today.earn+=h;clink();t=`Heto muna ang ₱${h}. Sa susunod na ang kulang, ha?`}
  else{bad=1;S.rel[n]=r-1;mood(-10);bonk();t=PICK(["Sa sweldo na lang, apo, promise!","Wala pa akong pera ngayon, sa Biyernes na lang.","Hala, naiwan ko ang pitaka ko!","Ang aga-aga, singil agad? Sa susunod na!"])}
  stats();save();say(t,n,bad);draw();
  setTimeout(()=>{if(phase==='order'&&cur&&cur.p.n===n)say(`O sige, ${orderText(cur.order)} nga pala.`,n)},1800)}
function askBag(){
  if(!feat('plastik')){askPay();return}
  const units=sum(cur.order.map(o=>o.q));
  cur.bag=Math.random()<(units>=4?.85:cur.p.kid?.25:/^Lolo/.test(cur.p.n)?.3:.5);
  phase='plastik';say(PICK(cur.bag?["Medyo marami 'to, ha.","Mabigat-bigat 'to.","Salamat! Uuwi na ako pagkatapos."]:["Kaya ko na 'to bitbitin.","May dala akong bayong.","Salamat! Uuwi na ako pagkatapos."]),cur.p.n);draw()}
function bagChoice(yes){
  if(yes&&S.plastik<=0){bonk();hint('Ubos na ang plastik! Bumili ng supot sa Palengke.');yes=false}
  if(yes){S.plastik--;$('bil').innerHTML='<g transform="translate(400,312)"><path d="M-22 0q-4-26 4-32h36q8 6 4 32z" fill="rgba(255,255,255,.85)" stroke="#cfd8de"/><path d="M-12-32q0-12 12-12t12 12" fill="none" stroke="#cfd8de" stroke-width="3"/></g>'}
  const ok=yes===cur.bag;
  if(ok){mood(6);say(PICK(RKB.ok),cur.p.n)}else{bonk();mood(-10);drawCust('mad');say(PICK(cur.bag?RKB.want:RKB.nowant),cur.p.n,true)}
  phase='bagwait';draw();setTimeout(askPay,1100)}
function askPay(){
  const tt=total();
  if(Math.random()<.25||cur.p.kid&&tt<=20)cur.paid=split(tt);
  else{const c=[20,50,100,200,500,1000].filter(b=>b>=tt);cur.paid=[c[Math.random()<.65?0:Math.min(1,c.length-1)]]}
  cur.fake=feat('peke')&&cur.p!==LOLA&&cur.paid.length===1&&cur.paid[0]>=50&&Math.random()<.12;
  phase='bayad';drawHand();$('hand').classList.remove('hide');drawCust();
  say(`Heto po ang bayad ko. ₱${tt} po lahat, 'di ba?`,cur.p.n);draw()}
function peke(){
  if(phase!=='bayad')return;
  if(cur.fake){cur.fake=false;S.fakeCaught=(S.fakeCaught||0)+1;rep(.2);addXP(10);drawHand();drawCust('sad');say(PICK(["Ay! Hindi ko alam na peke 'yan, pasensya na! Heto ang totoo.","Naku, napaglangan din pala ako sa palengke! Heto ang tunay.","Hala, nakakahiya! Heto, totoong pera na."]),cur.p.n);pop('Matalas ang mata!','40%','30%');checkBadges()}
  else{bonk();mood(-15);drawCust('mad');say(PICK(["Ano?! Totoong pera 'yan! Iniinsulto mo ba ako?","Hoy, galing 'yan sa bangko! Tingnan mo nang mabuti!"]),cur.p.n,true)}}
function takePay(){
  if(phase!=='bayad')return;
  if(cur.fake){today.fake=(today.fake||0)+cur.paid[0];addCash(cur.paid.slice(1))}else addCash(cur.paid);clink();$('arin').classList.remove('wig');void $('arin').getBBox();$('arin').classList.add('wig');
  today.earn+=total();misAdd('earn',total());cur.need=sum(cur.paid)-total();$('hand').classList.add('hide');drawCust();stats();
  if(cur.need===0){happy('Eksakto ang bayad ko! Salamat po!');return}
  phase='sukli';$('lid').classList.add('open');say(`'Yung sukli ko po?`,cur.p.n);draw()}
function giveSukli(){
  const g=sum(give);
  if(g<cur.need){bonk();today.bad++;rep(-.4);mood(-25);drawCust('mad');say(fill(rk('kulang'),{x:cur.need-g}),cur.p.n,true);return}
  cur.paid=give.slice();give=[];drawHand();$('hand').classList.remove('hide');drawBilao();$('cashp').classList.add('hidden');
  setTimeout(()=>{$('hand').classList.add('hide');
    if(g>cur.need){addCash(split(g-cur.need));stats();today.bad++;mood(-5);say(`Uy, sobra ng ₱${g-cur.need}! Ibabalik ko, ha. Ingat sa pagbilang!`,cur.p.n);leave(1700,1)}
    else happy('Tama ang sukli! Salamat po, ingat!')},650)}
function happy(t){
  S.hearts++;addXP(5);rep(.15);mood(30);let tip=0;
  if(S.up.radyo&&Math.random()<.4){tip=1+rnd(5);addCash(split(tip));today.earn+=tip}
  yay();say(t+(tip?` Heto, ₱${tip} na tip, ang ganda ng tugtog sa radyo mo!`:''),cur.p.n);pop('♥','37%','38%');stats();leave(1500,1)}
function wala(){
  const out=cur.order.some(o=>S.stock[o.id]<o.q||!shown(o.id));
  if(out){rep(-.2);bonk();mood(-40);drawCust('sad');say(rk('wala'),cur.p.n,true);leave(1600,0)}
  else{bonk();mood(-12);drawCust('mad');say('Ha? Ayan o, nakikita ko sa estante mo!',cur.p.n,true)}}
function buzz(to,src,d,t){S.buzz[to]={d,src,t}}
function settle(good,noCount){
  const n=cur.p.n,vh=cur.pat>75;
  const before=S.rel[n]||0;S.rel[n]=before+(good?(vh?2:1):-1);if(before<10&&S.rel[n]>=10)addAlbum(`Naging Kapamilya si ${n}`);
  if(good){today.ok++;addXP(10);if(cur.pat>60){today.happy++;addXP(5);misAdd('happy',1)}}
  RELS.forEach(([a,b,t])=>{if(a!==n&&b!==n)return;const o=a===n?b:a;
    if(t==='rival'){if(good&&vh)buzz(o,n,-1,t);if(!good)buzz(o,n,1,t)}
    else if(good&&vh)buzz(o,n,1,t);else if(!good)buzz(o,n,-1,t)})}
function leave(ms,good){settle(good);phase='leaving';today.n++;$('lid').classList.remove('open');stats();drawProds();save();draw();setTimeout(next,ms)}
function closeDay(){
  phase='closed';cur=null;line=[];drawLine();say('');$('shutter').classList.remove('up');sky();tone(180,.6,'sawtooth',.03);
  const sp=[];[['pandesal',.5,'napanis'],['ensaymada',.5,'napanis'],['yelo',1,'natunaw']].forEach(([id,f,w])=>{if(!avail(item(id))||S.day===1)return;const k=Math.ceil(S.stock[id]*f);if(k>0){S.stock[id]-=k;sp.push(`${k===S.stock[id]+k?'lahat ng ':''}${k} ${short(id)} ang ${w}`)}});
  const G=goals(),s1=today.ok>=G.serve,s2=s1&&today.bad===0,s3=s1&&today.happy>=G.happy,stars=s1+s2+s3;let msg='';S.best=S.best||{};S.best[S.day]=Math.max(S.best[S.day]||0,stars);const wasDay=S.day;
  addXP(20);let lvUp=0;
  if(S.day===CH_DAYS)S.xp=0;const lvUpOne=()=>{S.lvl++;lvUp=1;ITEMS.filter(i=>i.lv===S.lvl).forEach(i=>S.stock[i.id]+=i.st);autoPlace();addAlbum(`Umabot sa Level ${S.lvl} ang tindahan`)};
  if(S.day<CH_DAYS){while(S.lvl<LEVELS[S.day].lv)lvUpOne()}else while(S.xp>=needXP(S.lvl)){S.xp-=needXP(S.lvl);lvUpOne()}
  if(lvUp)msg=`<div class="ev">Level up! Level ${S.lvl} na ang tindahan mo.</div>${S.lvl<=STAGES.length?`<div class="letter">Apo, may padala ako sa'yo bukas! Basahin mo ang sulat ko pagbukas ng tindahan. — Lola Iska</div>`:''}`;
  else msg=wasDay<CH_DAYS?`<p style="margin-bottom:2px"><b>Kabanata 1</b> · ${chStars()} sa 36 na bituin</p><div class="xpbig"><i style="width:${wasDay/CH_DAYS*100}%"></i></div><p class="muted" style="margin-top:4px">Bukas: ${DAYNAME[wasDay]}</p>`:wasDay>CH_DAYS?`<p style="margin-bottom:2px"><b>Puntos ng tindahan</b></p><div class="xpbig"><i style="width:${Math.min(100,S.xp/needXP(S.lvl)*100)}%"></i></div>`:'';
  if(!s1)msg+='<p>Kulang pa ang napagsilbihan mong suki ngayon. Kaya mo \'yan bukas!</p>';
  if(today.bad===0&&today.ok>=5)S.cleanDay=1;if(S.day===1)addAlbum('Unang araw sa tindahan ni Lola');
  const mg=misFinish();EV='none';drawFx();
  const adNow=!S.noAds&&S.day%3===0&&S.day>3&&!!window.TNLAds;
  S.food=Math.max(0,(S.food==null?70:S.food)-20);
  S.day++;save();stats();drawProds();draw();checkBadges();
  const fin=wasDay===CH_DAYS,showSum=()=>modal(`<div class="mhead"><span class="kick">${wasDay<=CH_DAYS?`Araw ${wasDay} ng ${CH_DAYS}`:`Araw ${wasDay}`}</span><h2>Sarado na!</h2></div><div class="stars">${starSVG(stars)}</div>${fin?ENDING():''}<p>Napagsilbihan: <b>${today.ok}/${today.total}</b> · Masayang suki: <b>${today.happy}</b> · Mali: <b>${today.bad}</b><br>Benta: <b>₱${today.earn}</b> · Laman ng arinola: <b>₱${cashTotal()}</b></p>${msg}<p>Mamili sa palengke, ayusin ang paninda, o magpabarya bago magbukas ulit.</p>${sp.length?`<p>Hindi na mabebenta: ${sp.join(', ')}. Huwag sobrang dami ang bilhin!</p>`:''}${today.fake?`<p style="color:#c8432f"><b>May natanggap kang pekeng ₱${today.fake}!</b> Suriin ang kulay at mukha ng pera bago tanggapin.</p>`:''}${mg?`<p>Gantimpala sa mga hamon: <b>₱${mg}</b> na barya, nasa arinola na.</p>`:''}<div class="btns"><button class="go" id="mok">Sige!</button><button class="cr" data-sh="kal">Kalendaryo</button><button class="cr" id="mayos">Ayusin ang paninda</button></div>`);
  window.Diorama&&window.Diorama.show('night',1);
  setTimeout(()=>adNow?window.TNLAds.interstitial().catch(()=>{}).then(showSum):showSum(),1300)}
function spend(a){
  if(cashTotal()<a)return false;let paid=0;
  for(const d of DEN)while(paid<a&&S.cash[d]>0){S.cash[d]--;paid+=d}
  addCash(split(paid-a));return true}
function brk(d){if(!S.cash[d]||!BRK[d])return;S.cash[d]--;addCash(BRK[d]);clink();save()}


/* ================= EXTRAS: events, hamon, pasalubong, shop, ads, tutorial ================= */
const EVENTS={
 none:{n:'',t:''},
 ulan:{n:'Umuulan!',t:'Umuulan ngayon. Kaunti ang suki, pero mabenta ang kape, mami, at pandesal.',bias:['kape','noodles','pandesal'],dc:-2},
 brownout:{n:'Brownout!',t:'Brownout sa barangay! Siguradong hahanapin ang kandila at posporo.',bias:['kandila','posporo'],dc:0,lv:2},
 fiesta:{n:'Fiesta sa barangay!',t:'Fiesta ngayon! Maraming suki, at mabenta ang softdrinks, yelo, chichirya, at ensaymada.',bias:['softdrinks','yelo','chichirya','ensaymada'],dc:3,lv:2}};
let EV='none';
function pickEvent(){const r=Math.random();if(S.day<=CH_DAYS){EV=L().ev||'none';return}EV=S.day<2?'none':r<.15&&S.lvl>=2?'brownout':r<.33?'ulan':r<.43&&S.lvl>=2?'fiesta':'none'}
function drawFx(){
  let g='';const dark=(phase==='closed'||phase==='ayos'||(['order','bayad','sukli','kwento','plastik','reklamo','utang','chat','leaving','bagwait'].includes(phase)&&todOf()==='gabi'))&&EV!=='brownout'&&phase!=='title';
  if(dark)g+=S.lightOn!==false?'<rect x="-600" y="0" width="2000" height="400" fill="#1a1430" opacity=".1"/><ellipse cx="500" cy="120" rx="420" ry="200" fill="#fff3c4" opacity=".12"/>':'<rect x="-600" y="0" width="2000" height="400" fill="#0b0b1e" opacity=".48"/>';
  if(EV==='brownout'&&phase!=='closed'&&phase!=='ayos'&&phase!=='title')g+='<rect width="800" height="400" fill="#0b0b1e" opacity=".45"/><circle cx="560" cy="250" r="90" fill="url(#glow)" opacity=".6"/><g transform="translate(560,252)"><rect x="-4" y="-26" width="8" height="26" fill="#fbf7ec"/><path d="M0-26q-5-8 0-16q5 8 0 16z" fill="#f7b733"/></g>';
  if(EV==='ulan'&&phase!=='closed'&&phase!=='ayos'&&phase!=='title'){let l='';for(let i=0;i<40;i++){const x=200+((i*53)%400),y=(i*37)%212;l+=`<path d="M${x} ${40+y}l-4 12"/>`}
    g+=`<g clip-path="url(#wc)"><rect x="200" y="40" width="400" height="212" fill="#5a6a8a" opacity=".25"/><g stroke="#e8f2ff" stroke-width="1.6" opacity=".8">${l}<animateTransform attributeName="transform" type="translate" from="0 -40" to="-8 0" dur=".35s" repeatCount="indefinite"/></g></g>`}
  if(EV==='fiesta'&&phase!=='closed'&&phase!=='ayos'&&phase!=='title'&&!S.up.bander){const c=['#c8432f','#f2b632','#3f7d4e','#4f7fb0','#f49ac1'];g+='<path d="M204 46Q400 64 596 46" stroke="#5a3418" fill="none"/>';for(let i=0;i<19;i++){const x=208+i*20,y=47+Math.sin(i/18*Math.PI)*9;g+=`<path d="M${x} ${y}l9 13 9-13z" fill="${c[i%5]}"/>`}}
  $('fx').innerHTML=g}
const MT=[
 {k:'nomali',txt:()=>'Walang maling abot o sukli ngayong araw',goal:1,rw:100},
 {k:'happy',txt:g=>`${g} suking masaya ang umalis`,goal:()=>3+rnd(2),rw:120},
 {k:'earn',txt:g=>`Kumita ng ₱${g} ngayong araw`,goal:()=>[150,200,250][rnd(3)],rw:100},
 {k:'kwento',txt:g=>`Magandang sagot sa ${g} kwentuhan`,goal:()=>2,rw:80},
 {k:'sell',txt:(g,id)=>`Makabenta ng ${g} ${short(id)}`,goal:()=>4+rnd(3),rw:90}];
function genMissions(){const pool=MT.filter(m=>m.k!=='kwento'||feat('kwento')).sort(()=>Math.random()-.5).slice(0,3);
  S.mis=pool.map(m=>{const id=m.k==='sell'?(()=>{const d=ITEMS.filter(i=>avail(i)&&shown(i.id)&&i.p<=15);return d.length?d[rnd(d.length)].id:'kendi'})():null;const goal=typeof m.goal==='function'?m.goal():m.goal;return{k:m.k,id,goal,prog:0,rw:m.rw,txt:m.txt(goal,id)}})}
function misAdd(k,v,id){(S.mis||[]).forEach(m=>{if(m.k===k&&(!m.id||m.id===id))m.prog=Math.min(m.goal,m.prog+v)})}
function misFinish(){let got=0;(S.mis||[]).forEach(m=>{if(m.k==='nomali'&&today.bad===0&&today.ok>0)m.prog=1;if(m.prog>=m.goal&&!m.paid){m.paid=1;got+=m.rw;addXP(30)}});if(got)addCash(split(got).flatMap(d=>d>=100?BRK[d]||[d]:[d]));return got}
const misHtml=()=>(S.mis||[]).map(m=>`<div class="mis ${m.prog>=m.goal?'done':''}"><div><b>${m.txt}</b><div class="bar"><i style="width:${m.prog/m.goal*100}%"></i></div></div><span>₱${m.rw}</span></div>`).join('')||'<p>Lalabas ang mga hamon pagbukas ng tindahan.</p>';
const CLAIM=[20,50,70,100];
const coins=v=>{const o=[];for(const d of [20,10,5,1])while(v>=d){o.push(d);v-=d}return o};
function pasalubong(){
  const now=new Date(),key=now.toDateString(),yest=new Date(now-864e5).toDateString();
  if(S.giftDate===key)return false;
  const streak=S.giftDate===yest?(S.streak||0)+1:1,idx=Math.min(streak,4)-1;
  modal(`<h2>Pasalubong ni Lola</h2><p style="margin:0 0 8px">Bumalik araw-araw para lumaki ang pasalubong!</p><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px">${CLAIM.map((v,k)=>`<div style="text-align:center;padding:10px 4px;border-radius:10px;background:${k<idx?'#e3f1dd':k===idx?'#fff3c4':'#f1e4c8'};border:2px solid ${k===idx?'#e0a020':'transparent'}"><div style="font:800 18px Nunito">₱${v}</div><small>Araw ${k+1}${k===3?'+':''}</small><div style="font-size:12px;color:#3f7d4e">${k<idx?'Nakuha na':''}</div></div>`).join('')}</div><div class="btns"><button class="go" id="claim">Kunin ang ₱${CLAIM[idx]}</button></div>`);
  $('claim').onclick=()=>{S.giftDate=key;S.streak=streak;addCash(coins(CLAIM[idx]));clink();save();stats();$('modal').classList.remove('on');pop(`+₱${CLAIM[idx]}`,'40%','10%')};return true}

/* --- payments (native bridge window.TNLBilling from the Android wrapper, or Digital Goods API in a TWA) --- */
const canBuy=()=>!!window.TNLBilling||'getDigitalGoodsService' in window;
async function buy(sku,label,price){
  if(window.TNLBilling){try{return await window.TNLBilling.purchase(sku)}catch(e){return false}}
  if('getDigitalGoodsService' in window){try{const svc=await window.getDigitalGoodsService('https://play.google.com/billing');
    const req=new PaymentRequest([{supportedMethods:'https://play.google.com/billing',data:{sku}}],{total:{label:'Total',amount:{currency:'PHP',value:'0'}}});
    const res=await req.show();const tok=res.details&&res.details.purchaseToken;await res.complete('success');if(sku==='alkansya_5000'&&svc.consume&&tok)await svc.consume(tok);return true}catch(e){return false}}
  return false}
const ALK=[1000,1000,500,500,200,200,200,200,100,100,100,100,100,50,50,50,50,50,50,...Array(10).fill(20),...Array(10).fill(10),...Array(12).fill(5),...Array(40).fill(1)];
function tutText(){if(S.tut)return '';return {closed:S.day===1?'Pindutin ang "Buksan ang tindahan" para magsimula.':'Pwede mong i-drag ang paninda para ilipat ng puwesto. Mamili sa Palengke kapag paubos na.',
  order:'Basahin ang hinihingi. Tapikin ang paninda sa estante para ilagay sa bilao, tapos pindutin ang "Iabot".',bayad:'Tapikin ang kamay ng suki o ang "Tanggapin ang bayad".',
  sukli:'Tingnan ang "Isusukli". Tapikin ang pera sa kanan hanggang "Sakto na!", tapos "Iabot ang sukli". Kulang ang barya? "Magpabarya".',
  kwento:'Nakikipagkwentuhan ang suki. Piliin ang magandang sagot para gumanda ang samahan ninyo.',utang:'Kapag pinautang mo, isusulat ito sa Listahan sa counter.',plastik:'Ipaplastik ba? Pakinggan ang suki: kapag marami o mabigat, kadalasan gusto nila ng plastik.'}[phase]||''}

/* ================= SAVE SA GOOGLE ACCOUNT =================
   Sine-save ang laro sa sariling Google Drive ng player (nakatagong "app data" folder),
   gamit ang Gmail niya. Kailangan ng OAuth Client ID mula sa Google Cloud Console bago ilabas. */
const GOOGLE_CLIENT_ID='';
let gTok=null;
function gsi(){return new Promise((ok,no)=>{if(window.google&&google.accounts)return ok();const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)})}
async function gToken(){await gsi();return new Promise((ok,no)=>{const c=google.accounts.oauth2.initTokenClient({client_id:GOOGLE_CLIENT_ID,scope:'https://www.googleapis.com/auth/drive.appdata',callback:r=>r.access_token?ok(r.access_token):no(r)});c.requestAccessToken()})}
async function cloud(kind){
  const msg=t=>{const m=$('gMsg');if(m)m.textContent=t};
  if(!GOOGLE_CLIENT_ID){save();msg('Naka-save na ang laro sa phone na ito. Ang pag-save sa Google account ay gagana kapag nasa Play Store na ang laro.');return}
  try{msg('Kumokonekta sa Google…');gTok=gTok||await gToken();const H={Authorization:'Bearer '+gTok};
    const list=await (await fetch("https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name='tindahan-ni-lola.json'&fields=files(id)",{headers:H})).json();const id=list.files&&list.files[0]&&list.files[0].id;
    if(kind==='save'){const meta={name:'tindahan-ni-lola.json',parents:id?undefined:['appDataFolder']};const fd=new FormData();fd.append('metadata',new Blob([JSON.stringify(id?{}:meta)],{type:'application/json'}));fd.append('file',new Blob([JSON.stringify(S)],{type:'application/json'}));
      await fetch(`https://www.googleapis.com/upload/drive/v3/files${id?'/'+id:''}?uploadType=multipart`,{method:id?'PATCH':'POST',headers:H,body:fd});msg('Naka-save na sa Google account mo!')}
    else{if(!id){msg('Wala pang naka-save sa Google account na ito.');return}const o=await (await fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`,{headers:H})).json();if(!o||!o.cash)throw 0;S=o;save();stats();applyDeco();draw();msg('Nakuha na ang laro mo!')}}
  catch(e){msg('Hindi naka-konekta. Subukan ulit kapag may internet.')}}

/* ================= DEKORASYON ================= */
const DECO={
 pader:{n:'Dingding',o:[['mint','Mint',0,['#b9dac4','#93bea2','#86b296','#cbe6d4']],['mais','Dilaw na mais',300,['#f6e2a0','#e8c870','#d4b25a','#fff0c0']],['rosas','Rosas',300,['#f4c6c6','#e3a3a8','#d08c92','#fbe0e0']],['langit','Asul na langit',300,['#bcd9ee','#94bede','#7fa8c9','#dcebf6']],['narra','Kahoy na narra',500,['#c48a5a','#a86c3a','#8a5330','#d9a777']],['puti','Puting pintura',250,['#f6f3ec','#e2ddd0','#cfc8b8','#ffffff']],['lila','Lila',300,['#d6c6ea','#bba6d8','#a08ac4','#ebe2f6']],['sawali','Sawali',450,['#e2c690','#cfae6e','#b8955a','#efdcb0']],['dalandan','Dalandan',300,['#f8cfa0','#efb070','#d99450','#fde3c4']]]},
 grill:{n:'Grill',o:[['diamante','Berdeng diamante',0,['#2f6f73']],['puti','Puting diamante',300,['#f4f4f0']],['kwadrado','Kuwadrado',250,['#2f6f73']],['bulaklak','Itim na bulaklak',400,['#3a3a3a']],['pula','Pulang diamante',300,['#b0483a']],['ginto','Gintong kuwadrado',450,['#c9a030']],['asulb','Asul na bulaklak',450,['#3d6690']]]},
 mesa:{n:'Counter',o:[['narra','Narra',0,['#d9a066','#a86c3a','#9a6236','#e6b680']],['tiles','Puting tiles',400,['#f4f1ea','#d9d4c8','#b8b0a0','#ffffff']],['asul','Asul na pintura',350,['#7fa8c9','#4f7fb0','#3d6690','#a6c6e0']],['berde','Berdeng pintura',350,['#8fbf8f','#5a9a6a','#4a7a55','#b4dab4']],['pula','Pulang pintura',350,['#e08a7a','#c0503f','#9a3a2e','#f2b0a4']],['kawayan','Kawayan',400,['#e2cf8a','#c4a85a','#a88c44','#f0e2ae']],['marmol','Marmol',600,['#f0ece6','#d2ccc2','#b8b0a6','#ffffff']]]},
 estante:{n:'Estante',o:[['kahoy','Kahoy',0,['#c48a52','#94592e']],['puti','Puting pintura',250,['#f4f1ea','#cfc8b8']],['pula','Pulang pintura',250,['#e07a6a','#b0483a']],['kawayan','Kawayan',350,['#d9c27a','#b09a4a']],['asul','Asul',250,['#8fb4d8','#4f7fb0']],['dilaw','Dilaw',250,['#f2d06a','#c9a030']],['itim','Itim na kahoy',400,['#5a4a40','#2e241e']]]},
 bilao:{n:'Bilao',o:[['klasiko','Klasiko',0,['#ddb46c']],['makulay','Makulay na bilao',200,['#e8a0a0']],['dahon','May dahon ng saging',250,['#5aa36a']],['palanggana','Pulang palanggana',150,['#d8483a']],['asul','Asul na palanggana',150,['#4f7fb0']],['kahoy','Kahoy na tray',300,['#a86c3a']]]},
 arinola:{n:'Arinola',o:[['puti','Puting enamel',0,['#f7f7f2','#2f5d9a']],['pula','Pulang enamel',300,['#d8483a','#f7f7f2']],['floral','Floral na asul',350,['#f7f7f2','#2f5d9a']],['ginto','Gintong arinola',800,['#e9c25a','#b8892a']],['berde','Berdeng enamel',300,['#3f9a5a','#f7f7f2']],['itim','Itim na may tuldok',350,['#2e2e2e','#f7f7f2']],['pilak','Pilak',600,['#c9d1d8','#8a949c']]]},
 kalendaryo:{n:'Kalendaryo',o:[['pula','Klasikong pula',0,['#e8a0a0'],1],['bundok','Bulkan at palayan',150,['#7fb37f'],1],['dagat','Dagat at bangka',150,['#5aa8d0'],2],['bulaklak','Gumamela',200,['#f49ac1'],3],['niyog','Niyugan sa dapit-hapon',200,['#f2b632'],4],['jeep','Jeepney',250,['#c8432f'],5]]},
 karatula:{n:'Karatula',o:[['karton','Karton',0,['#e6c79a']],['pisara','Pisara',200,['#2f4a3a']],['kahoy','Pininturahang kahoy',250,['#a86c3a']],['puti','Puting karatula',150,['#fffaf0']]]}};
const decoOpt=c=>{const v=(S.deco&&S.deco[c])||DECO[c].o[0][0];return DECO[c].o.find(o=>o[0]===v)||DECO[c].o[0]};
function applyDeco(){
  const p=decoOpt('pader')[3];$('ws1').setAttribute('stop-color',p[0]);$('ws2').setAttribute('stop-color',p[1]);$('pl1').setAttribute('stroke',p[2]);$('pl2').setAttribute('stroke',p[3]);document.querySelectorAll('.wtop').forEach(e=>e.setAttribute('fill',p[2]));
  const g=decoOpt('grill'),gp=$('grill'),gc=g[3][0];
  gp.setAttribute('patternTransform',['kwadrado','bulaklak','ginto','asulb'].includes(g[0])?'translate(200 40)':'translate(200 40) rotate(45)');
  gp.innerHTML=g[0]==='bulaklak'||g[0]==='asulb'?`<path d="M0 0H28M0 0V28" fill="none" stroke="${gc}" stroke-width="2"/><circle cx="14" cy="14" r="5" fill="none" stroke="${gc}" stroke-width="1.8"/><path d="M14 9q3-5 0-9M14 19q-3 5 0 9M9 14q-5-3-9 0M19 14q5 3 9 0" fill="none" stroke="${gc}" stroke-width="1.5"/>`:`<path d="M0 0H28M0 0V28" fill="none" stroke="${gc}" stroke-width="2.6"/>`;
  const m=decoOpt('mesa')[3];$('app').style.background=`linear-gradient(${p[1]} 0 62.5%,${m[1]} 62.5%)`;$('cs1').setAttribute('stop-color',m[0]);$('cs2').setAttribute('stop-color',m[1]);$('seams').setAttribute('stroke',m[2]);$('ctrEdge').setAttribute('fill',m[3]);
  $('seams').setAttribute('stroke-dasharray',S.deco&&S.deco.mesa==='tiles'?'':'');
  const b=decoOpt('bilao')[0],ba=$('bilaoArt');
  const pc={palanggana:['#a8302a','#d8483a','#c03a2e'],asul:['#2f5d8a','#4f7fb0','#3d6a9a']}[b];
  ba.innerHTML=pc?`<ellipse cx="0" cy="10" rx="96" ry="30" fill="rgba(60,30,10,.25)"/><ellipse cx="0" cy="6" rx="92" ry="31" fill="${pc[0]}"/><ellipse cx="0" cy="0" rx="90" ry="29" fill="${pc[1]}"/><ellipse cx="0" cy="2" rx="76" ry="22" fill="${pc[2]}"/><ellipse cx="-20" cy="-8" rx="40" ry="8" fill="#fff" opacity=".25"/>`
   :b==='kahoy'?'<rect x="-96" y="-24" width="192" height="56" rx="14" fill="rgba(60,30,10,.25)"/><rect x="-92" y="-30" width="184" height="56" rx="14" fill="#8a5330"/><rect x="-84" y="-24" width="168" height="44" rx="10" fill="#b57843"/><path d="M-84-10H84M-84 6H84" stroke="#9a6236" stroke-width="1.5"/>'
   :`<ellipse cx="0" cy="10" rx="96" ry="30" fill="rgba(60,30,10,.25)"/><ellipse cx="0" cy="4" rx="92" ry="32" fill="#a9824a"/><ellipse cx="0" cy="0" rx="90" ry="30" fill="#ddb46c"/>${b==='dahon'?'<ellipse cx="0" cy="0" rx="74" ry="24" fill="#5aa36a"/><path d="M-74 0H74" stroke="#3f7d4e" stroke-width="2"/><path d="M-60-8l10 8-10 8M-30-14l10 14-10 14M0-16l10 16-10 16M30-14l10 14-10 14" stroke="#4a8a5a" fill="none"/>':''}${b==='makulay'?'<ellipse cx="0" cy="0" rx="80" ry="26" fill="none" stroke="#e85d75" stroke-width="5"/><ellipse cx="0" cy="0" rx="60" ry="19" fill="none" stroke="#3f7d4e" stroke-width="5"/><ellipse cx="0" cy="0" rx="40" ry="13" fill="none" stroke="#4f7fb0" stroke-width="5"/>':''}${b==='klasiko'?'<ellipse cx="0" cy="0" rx="70" ry="23" fill="none" stroke="#c49a55" stroke-width="2"/><ellipse cx="0" cy="0" rx="46" ry="15" fill="none" stroke="#c49a55" stroke-width="2"/>':''}<ellipse cx="0" cy="0" rx="90" ry="30" fill="url(#hl)" opacity=".4"/>`;
  const a=decoOpt('arinola'),[bd,rm]=a[3],fl=a[0]==='floral'?'<path d="M318 312q4-8 8 0q-4 8-8 0zM344 306q4-8 8 0q-4 8-8 0zM332 326q4-8 8 0q-4 8-8 0zM356 324q4-8 8 0q-4 8-8 0z" fill="#4f7fb0"/>':a[0]==='puti'?'<circle cx="330" cy="322" r="5" fill="#f49ac1"/><circle cx="340" cy="318" r="5" fill="#f2b632"/><circle cx="350" cy="322" r="5" fill="#f49ac1"/><circle cx="340" cy="324" r="3" fill="#3f7d4e"/>':a[0]==='itim'?'<circle cx="326" cy="314" r="3" fill="#fff"/><circle cx="344" cy="320" r="3" fill="#fff"/><circle cx="334" cy="330" r="3" fill="#fff"/><circle cx="356" cy="310" r="3" fill="#fff"/><circle cx="358" cy="328" r="3" fill="#fff"/>':a[0]==='pula'||a[0]==='berde'?'<path d="M322 320h36" stroke="#f7f7f2" stroke-width="3"/>':'<path d="M320 316l40 0" stroke="#fff3c4" stroke-width="3"/>';
  $('arin').innerHTML=`<g transform="translate(360,-22)"><ellipse cx="340" cy="350" rx="40" ry="7" fill="rgba(0,0,0,.18)"/><path d="M378 306q18 4 10 22" stroke="${rm}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M302 296h76l-7 44q-31 10-62 0z" fill="${bd}" stroke="${rm}" stroke-width="2"/><path d="M308 300h20l-4 38q-10-2-12-4z" fill="url(#hl)" opacity=".8"/>${fl}<g id="peek"></g><ellipse cx="340" cy="296" rx="40" ry="8" fill="none" stroke="${rm}" stroke-width="4"/></g><g id="lid"><ellipse cx="700" cy="270" rx="38" ry="7" fill="${bd}" stroke="${rm}" stroke-width="2"/><circle cx="700" cy="262" r="5" fill="${rm}"/></g>`;
  const cs=decoOpt('kalendaryo')[0];
  const pic={pula:`<rect x="42" y="30" width="60" height="30" fill="#e85d5d"/><text x="72" y="46" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" font-family="Nunito">2026</text><path d="M52 54h40" stroke="#fff3c4" stroke-width="2"/>`,
   bundok:`<rect x="42" y="30" width="60" height="30" fill="#bfe6f5"/><path d="M50 56l18-22 4 3 4-3 18 22z" fill="#7a8a9a"/><path d="M64 40l4-6 4 3 4-3-2 6q-5 2-10 0z" fill="#fff"/><path d="M42 54q15-4 30 0t30 0v6h-60z" fill="#7fb37f"/><path d="M42 57q15-3 30 0t30 0" stroke="#5a9a5a" fill="none"/>`,
   dagat:`<rect x="42" y="30" width="60" height="18" fill="#bfe6f5"/><circle cx="90" cy="38" r="5" fill="#ffd36a"/><rect x="42" y="46" width="60" height="14" fill="#4aa3c9"/><path d="M58 50h18l-3 4h-12z" fill="#c8432f"/><path d="M67 50v-9l6 8z" fill="#fff"/><path d="M50 58q4-2 8 0t8 0t8 0t8 0t8 0" stroke="#fff" fill="none" stroke-width=".8"/>`,
   bulaklak:`<rect x="42" y="30" width="60" height="30" fill="#e3f1dd"/>${[[56,44,'#e8484f'],[76,40,'#f2b632'],[90,48,'#e85d9a']].map(([x,y,c])=>`<g transform="translate(${x},${y})">${[0,72,144,216,288].map(a=>`<ellipse rx="3.4" ry="6" transform="rotate(${a}) translate(0,-5)" fill="${c}"/>`).join('')}<circle r="2" fill="#fff3a0"/></g>`).join('')}<path d="M56 50v10M76 46v14M90 54v6" stroke="#3f7d4e" stroke-width="1.5"/>`,
   niyog:`<rect x="42" y="30" width="60" height="30" fill="#f6a86a"/><circle cx="72" cy="48" r="9" fill="#ffd36a"/><rect x="42" y="50" width="60" height="10" fill="#c96a5a"/><path d="M56 60q2-14 6-20M88 60q-2-12-6-18" stroke="#3a2a1c" stroke-width="2"/><path d="M62 40q-10-2-13 4q8-2 13-3zM62 40q9-4 13 2q-7-2-13-1zM82 42q-9-4-12 2q7-2 12-1zM82 42q9-3 12 3q-7-3-12-2z" fill="#2f4a3a"/>`,
   jeep:`<rect x="42" y="30" width="60" height="30" fill="#fff3c4"/><rect x="50" y="40" width="44" height="14" rx="3" fill="#c8432f"/><rect x="54" y="36" width="34" height="6" rx="2" fill="#f2b632"/><rect x="54" y="43" width="8" height="5" fill="#bfe6f5"/><rect x="64" y="43" width="8" height="5" fill="#bfe6f5"/><rect x="74" y="43" width="8" height="5" fill="#bfe6f5"/><path d="M60 38l-4-4M84 38l4-4" stroke="#c9c9c9" stroke-width="1.5"/><circle cx="58" cy="55" r="3.5" fill="#2a2a2a"/><circle cx="86" cy="55" r="3.5" fill="#2a2a2a"/><path d="M50 50h44" stroke="#3f7d4e" stroke-width="1.5"/>`}[cs];
  let grid='';for(let r=0;r<4;r++)for(let c=0;c<7;c++)grid+=`<rect x="${45+c*8}" y="${73+r*7}" width="6" height="5" rx="1" fill="${c===0?'#f4b0a8':'#e8dcc4'}"/>`;
  $('cal').innerHTML=`<g transform="rotate(-2 70 70)"><rect x="38" y="24" width="68" height="86" rx="3" fill="rgba(0,0,0,.12)" transform="translate(2,2)"/><rect x="38" y="24" width="68" height="86" rx="3" fill="#fffaf0"/>${pic}<rect x="42" y="30" width="60" height="30" fill="none" stroke="#e8dcc4"/><text x="72" y="69" text-anchor="middle" font-size="7.5" font-weight="800" fill="#c8432f" font-family="Nunito">DISYEMBRE</text>${grid}<circle cx="72" cy="22" r="3" fill="none" stroke="#6a4a2a" stroke-width="1.5"/><path d="M60 24h24" stroke="#c9b48a" stroke-width="2"/></g>`;
  const ks=decoOpt('karatula')[0],kc={karton:['#e6c79a','#c9a46e','#c8432f','#3a2a1c'],pisara:['#2f4a3a','#8a5330','#ffd36a','#f4f1e6'],kahoy:['#a86c3a','#7a4526','#fff3c4','#fde7c2'],puti:['#fffaf0','#c9b48a','#c8432f','#3a2a1c']}[ks];
  $('sign').innerHTML=`<g transform="rotate(2 700 66)"><rect x="628" y="30" width="148" height="68" rx="4" fill="${kc[0]}" stroke="${kc[1]}" stroke-width="${ks==='pisara'||ks==='kahoy'?4:1}"/><rect x="634" y="36" width="136" height="56" rx="3" fill="none" stroke="${kc[1]}" stroke-dasharray="3 3" opacity=".7"/><text x="702" y="60" text-anchor="middle" font-family="Kalam,cursive" font-weight="700" font-size="16" textLength="124" lengthAdjust="spacingAndGlyphs" fill="${kc[2]}">BAWAL ANG UTANG</text><text x="702" y="83" text-anchor="middle" font-family="Kalam,cursive" font-size="13" textLength="96" lengthAdjust="spacingAndGlyphs" fill="${kc[3]}">bukas, pwede na</text></g>`;
  staticBits();drawProds()}
let decoCat='pader';
function decoSheet(){
  S.decoOwn=S.decoOwn||{};const D=DECO[decoCat],cur0=decoOpt(decoCat)[0];
  return `<h2>Dekorasyon</h2><p style="margin:0 0 8px">Pera sa arinola: <b>₱${cashTotal()}</b></p><div class="cats" style="flex-wrap:wrap">${Object.entries(DECO).map(([k,v])=>`<button data-dc="${k}" aria-pressed="${k===decoCat}">${v.n}</button>`).join('')}</div>`+
   D.o.map(([id,n,c,col,lv])=>{const own=!c||S.decoOwn[decoCat+':'+id];if((lv||1)>S.lvl)return `<div class="row" style="opacity:.5"><div style="flex:0 0 46px;height:34px;border-radius:6px;background:${col[0]};filter:grayscale(1)"></div><div><b>${n}</b><span>Sarado pa</span></div>${LOCK}</div>`;return `<div class="row"><div style="flex:0 0 46px;height:34px;border-radius:6px;border:2px solid #d8c9a8;background:${col.length>1?`linear-gradient(135deg,${col[0]} 50%,${col[1]} 50%)`:col[0]}"></div><div><b>${n}</b><span>${own?(cur0===id?'Gamit na ngayon':'Nabili na'):'₱'+c}</span></div>${cur0===id?'<b style="color:var(--green)">Gamit</b>':own?`<button class="cr" data-dset="${id}">Gamitin</button>`:`<button class="go" data-dset="${id}" ${cashTotal()<c?'disabled':''}>₱${c}</button>`}</div>`}).join('')}

/* ================= CAMERA (slide to the other wall) ================= */
let camX=0,camT=0,camAnim=0;
const camOK=()=>!['title','opening','sukli','bayad','leaving'].includes(phase);
const CAMW=600,camLim=()=>{const h=(VW-800)/2;return[-CAMW+h,CAMW-h]},clampCam=x=>{const[a,b]=camLim();return Math.max(a,Math.min(b,x))};
function camSet(t){camT=t;$('board').classList.toggle('cam1',t===1);$('board').classList.toggle('camL',t===-1);arrows()}
function camSnapT(){const[a,b]=camLim(),m=(b-a)/2;camSet(camX>b-m*.45?1:camX<a+m*.45?-1:0)}
function cam(to){to=Math.max(-1,Math.min(1,to));if(to&&!camOK())return;camSet(to);const from=camX,end=clampCam(to*CAMW),t0=performance.now(),dur=Math.min(650,300+Math.abs(end-from)*.5);cancelAnimationFrame(camAnim);
  const step=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);camX=from+(end-from)*e;setVB();if(k<1)camAnim=requestAnimationFrame(step)};camAnim=requestAnimationFrame(step)}
function arrows(){const ok=camOK()&&phase!=='title';$('toWall').classList.toggle('on',ok&&camT<1);$('toWin').classList.toggle('on',ok&&camT>-1);$('toWallL').textContent=camT===-1?'Bintana':'Iba pang estante';$('toWinL').textContent=camT===1?'Bintana':'Iba pang estante'}
let pan=null,panEnd=0;
document.addEventListener('pointerdown',e=>{if(!camOK()||!e.target.closest||!e.target.closest('#board')||e.target.closest('button,#bub,#cashp,#bodega,.modal,#shutter,[data-sec],[data-sw]'))return;
  if((phase==='closed'||phase==='ayos')&&e.target.closest('[data-spot]'))return;
  pan={x:e.clientX,y:e.clientY,c:camX,on:0,k:VW/$('board').getBoundingClientRect().width,v:0,lx:e.clientX,lt:performance.now()}},true);
document.addEventListener('pointermove',e=>{if(!pan)return;const dx=e.clientX-pan.x,dy=e.clientY-pan.y;
  if(!pan.on){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.2){pan.on=1;pan.x=e.clientX;cancelAnimationFrame(camAnim)}else return}
  const now=performance.now(),dt=Math.max(1,now-pan.lt);pan.v=.7*pan.v+.3*((e.clientX-pan.lx)/dt);pan.lx=e.clientX;pan.lt=now;
  const raw=pan.c-(e.clientX-pan.x)*pan.k,c=clampCam(raw);camX=c+(raw-c)*.25;setVB()});
const panUp=e=>{if(!pan)return;const p=pan;pan=null;if(!p.on)return;panEnd=performance.now();
  let v=-p.v*p.k*16;if(performance.now()-p.lt>90)v=0;
  const glide=()=>{const c=clampCam(camX);if(c!==camX){camX+=(c-camX)*.25;if(Math.abs(c-camX)<.5)camX=c}else{camX=clampCam(camX+v);v*=.92}setVB();
    if(Math.abs(v)>.3||clampCam(camX)!==camX)camAnim=requestAnimationFrame(glide);else camSnapT()};
  cancelAnimationFrame(camAnim);camAnim=requestAnimationFrame(glide)};
document.addEventListener('pointerup',panUp,true);document.addEventListener('pointercancel',panUp,true);
document.addEventListener('click',e=>{if(performance.now()-panEnd<250){e.stopPropagation();e.preventDefault();panEnd=0}},true);

/* ================= BIGASAN AT PRINTING (kaliwang counter) ================= */
function lockOver(x,y,w,h){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="rgba(60,50,40,.45)"/><g transform="translate(${x+w/2},${y+h/2})"><rect x="-34" y="-12" width="68" height="24" rx="12" fill="#2f4a3a"/><text y="5" text-anchor="middle" font-size="11" font-weight="800" font-family="Nunito" fill="#f4f1e6">Sarado pa</text></g>`}
function stations(){
  let g='<g transform="translate(0,-74)">';
  const rice=[['dinorado','#f4efe2',-360],['sinandomeng','#fbf8ee',-300],['malagkit','#ffffff',-240]];
  rice.forEach(([id,c,x])=>{const it=item(id),st=S.stock[id],on=avail(it);
    g+=`<g ${on?`data-a="${id}" class="prod" role="button" aria-label="${it.n}"`:''} style="cursor:pointer"><ellipse cx="${x}" cy="316" rx="30" ry="6" fill="rgba(40,20,5,.25)"/><path d="M${x-26} 262h52l-4 52h-44z" fill="#a86c3a"/><path d="M${x-26} 262h52l-4 52h-44z" fill="url(#gl)" opacity=".4"/><ellipse cx="${x}" cy="263" rx="26" ry="7" fill="#7a4526"/><ellipse cx="${x}" cy="${st?262:266}" rx="23" ry="${st?7:4}" fill="${c}"/>${st?`<path d="M${x-14} 260q14-10 28 0" fill="${c}"/>`:''}
      <path d="M${x+10} 256l14-10" stroke="#c9b48a" stroke-width="3"/><ellipse cx="${x+26}" cy="245" rx="6" ry="3" fill="#d8c9a8"/>
      <rect x="${x-24}" y="282" width="48" height="22" rx="3" fill="#fffdf4" stroke="#d8c9a8"/><text x="${x}" y="291" text-anchor="middle" font-size="7.2" font-weight="800" font-family="Nunito" fill="#3a2a1c">${it.n}</text><text x="${x}" y="301" text-anchor="middle" font-size="7" font-weight="800" font-family="Nunito" fill="#c8432f">₱${pr(id)}/kilo${st||!on?"":" · Ubos"}</text>${on?'':''}</g>`});
  if(!avail(item('dinorado')))g+=lockOver(-392,240,184,84);
  // printer
  const pOn=avail(item('xerox'));
  g+=`<g ${pOn?'id="printer" role="button" aria-label="Printer"':''} style="cursor:pointer">
   <ellipse cx="-110" cy="318" rx="64" ry="7" fill="rgba(40,20,5,.25)"/><rect x="-166" y="262" width="112" height="52" rx="8" fill="#e8e6e0"/><rect x="-166" y="262" width="112" height="16" rx="8" fill="#cfccc4"/><rect x="-150" y="250" width="80" height="14" rx="3" fill="#f4f2ec" stroke="#cfccc4"/><rect x="-140" y="244" width="60" height="8" fill="#fff" stroke="#ddd"/>
   <rect x="-150" y="292" width="80" height="6" rx="2" fill="#5a5a5a"/><rect x="-140" y="296" width="60" height="14" fill="#fff" stroke="#ddd"/><path d="M-134 301h40M-134 305h30" stroke="#aaa"/><text x="-110" y="274" text-anchor="middle" font-size="8" font-weight="900" font-family="Nunito" fill="#5a5a5a">XEROX · PRINT</text><circle cx="-70" cy="282" r="3" fill="${pOn?'#5ac85a':'#999'}"/><rect x="-160" y="278" width="20" height="6" rx="2" fill="#3a3a3a"/>
   <g transform="translate(-30,312)"><rect x="-14" y="-24" width="28" height="24" fill="#fff" stroke="#ccc"/><rect x="-14" y="-24" width="28" height="7" fill="#4f7fb0"/><text y="-8" text-anchor="middle" font-size="5.5" font-weight="800" font-family="Nunito" fill="#3a2a1c">BOND</text></g></g>`;
  if(!pOn)g+=lockOver(-176,240,176,84);
  return g+'</g>'}
function printSheet(){const t=counts(tray);return `<h2>Xerox at Print</h2><p style="margin:0 0 8px">Tapikin para mag-print ng isang kopya. Mapupunta ito sa bilao.</p>`+['xerox','printa4','printlong','b2b'].map(id=>{const it=item(id);return `<div class="row"><svg viewBox="-16 -44 32 48" width="26" height="40">${ICON[id](0)}</svg><div><b>${it.n}</b><span>₱${pr(id)} bawat kopya · papel: ${S.stock[id]} · nasa bilao: ${t[id]||0}</span></div><button class="go" data-pa="${id}" ${phase!=='order'||S.stock[id]-(t[id]||0)<=0?'disabled':''}>Print</button></div>`}).join('')}

/* ================= FIT SA SCREEN ================= */
let VW=800;
function setVB(){const x=Math.max(-600,Math.min(1400-VW,camX-(VW-800)/2));$('svg').setAttribute('viewBox',`${x} 0 ${VW} 400`)}
function fit(){const a=Math.max(1.6,Math.min(2.4,innerWidth/innerHeight));VW=400*a;const w=Math.min(innerWidth,innerHeight*a);const b=$('board');b.style.width=w+'px';b.style.height=w/a+'px';
  const t=document.querySelector('#title .tb');if(t){t.style.width=w+'px';t.style.height=w/a+'px'}document.documentElement.style.setProperty('--bw',w+'px');setVB()}
addEventListener('resize',fit);

/* ================= ROLL-UP SHUTTER (swipe pataas) ================= */
let roll=null;
document.addEventListener('pointerdown',e=>{if(phase!=='closed'||!e.target.closest||!e.target.closest('#shutter'))return;roll={y:e.clientY,h:$('board').getBoundingClientRect().height};$('shutter').classList.add('dragging');e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!roll)return;const dy=Math.max(0,(roll.y-e.clientY)*400/roll.h);roll.dy=dy;$('shutter').style.transform=`translateY(${-Math.min(dy,216)}px)`});
document.addEventListener('pointerup',()=>{if(!roll)return;const ok=(roll.dy||0)>70;roll=null;const sh=$('shutter');sh.classList.remove('dragging');sh.style.transform='';
  if(ok){sh.classList.add('up');tone(220,.4,'sawtooth',.03);setTimeout(letter,500)}});

/* ================= ARRANGING (ayusin ang paninda) ================= */
function bodega(){
  const b=$('bodega');if(phase!=='ayos'){b.classList.add('hidden');return}
  const list=ITEMS.filter(i=>avail(i)&&!shown(i.id));
  const selSpot=sel&&!sel.startsWith('b:')?sel:null;
  b.classList.remove('hidden');
  b.innerHTML=`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>Bodega</b><span style="font-weight:500;font-size:calc(var(--u)*1.35)">${moveMode?'I-drag ang asul na puwesto kung saan mo gusto: sa estante, sa sabitan, o sa counter.':selSpot?'Pumili ng ibang puwesto para magpalit, o ibalik sa bodega.':sel?'Tapikin ang puwestong may berdeng guhit.':'I-drag ang paninda para ilipat, o tapikin para pumili.'}</span>${selSpot&&S.disp[selSpot]&&!moveMode?'<button class="cr" id="tobod" style="padding:0 12px;min-height:32px">Ibalik sa bodega</button>':''}<button class="${moveMode?'go':'cr'}" id="mvMode" style="padding:0 12px;min-height:32px">${moveMode?'Tapos na sa paglipat':'Ilipat ang puwesto'}</button>${moveMode&&S.pos&&Object.keys(S.pos).length?'<button class="cr" id="mvReset" style="padding:0 12px;min-height:32px">Ibalik sa dati</button>':''}</div><div class="bl">`+
   (list.length?list.map(i=>`<button class="bi" data-bi="${i.id}" aria-pressed="${sel==='b:'+i.id}"><svg viewBox="-16 -44 32 48" width="26" height="36">${ICON[i.id](0)}</svg>${i.n}</button>`).join(''):'<span style="font-weight:500">Lahat ng paninda ay nakalabas na.</span>')+'</div>'}
function place(spId){
  const sp=SPOTS.find(s=>s.id===spId);if(!sp)return;
  if(sel&&sel.startsWith('b:')){const id=sel.slice(2);if(item(id).d!==sp.t){hint(sp.t==='h'?'Pang-sabitan lang ang puwestong ito.':sp.t==='j'?'Pang-garapon lang ang puwestong ito.':'Pang-estante lang ang puwestong ito.');return}
    S.disp[spId]=id;sel=null;tone(990,.06)}
  else if(sel&&sel!==spId){const a=SPOTS.find(s=>s.id===sel);if(a.t!==sp.t){hint('Hindi kasya doon. Magkaiba ang klase ng puwesto.');return}
    const t=S.disp[spId];S.disp[spId]=S.disp[sel];if(t)S.disp[sel]=t;else delete S.disp[sel];sel=null;tone(990,.06)}
  else sel=sel===spId?null:(S.disp[spId]?spId:null);
  save();drawProds();bodega()}
const svg=()=>$('svg');
function toSvg(e){const s=svg(),p=s.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(s.getScreenCTM().inverse())}
const spotAt=p=>SPOTS.filter(spotOn).find(s=>p.x>=s.x-4&&p.x<=s.x+s.w+4&&p.y>=s.y-4&&p.y<=s.y+s.h+8);
document.addEventListener('pointerdown',e=>{
  if(phase!=='ayos'&&phase!=='closed')return;const g=e.target.closest&&e.target.closest('[data-spot]');if(!g)return;
  if(moveMode&&phase!=='ayos')return;drag={from:g.dataset.spot,x:e.clientX,y:e.clientY,moved:0,mv:moveMode&&phase==='ayos'};e.preventDefault()});
document.addEventListener('pointermove',e=>{
  if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8)drag.moved=1;
  if(drag.mv){if(!drag.moved)return;edgeSlide(e);const p=toSvg(e),sp=SPOTS.find(s=>s.id===drag.from);$('ghost').innerHTML=`<rect x="${p.x-sp.w/2}" y="${p.y-sp.h/2}" width="${sp.w}" height="${sp.h}" rx="6" fill="rgba(79,127,176,.25)" stroke="#4f7fb0" stroke-width="2"/>`+(S.disp[drag.from]?at(p.x,p.y+sp.h/2-4,ICON[S.disp[drag.from]](0),1.2):'');return}
  const id=S.disp[drag.from];if(!drag.moved||!id)return;const p=toSvg(e);
  edgeSlide(e);
  $('ghost').innerHTML=at(p.x,p.y+14,ICON[id](0),1.6)});
document.addEventListener('pointerup',e=>{
  if(!drag)return;const d=drag;drag=null;$('ghost').innerHTML='';
  if(d.mv){if(d.moved)tryMove(d.from,toSvg(e));return}
  if(d.moved&&S.disp[d.from]){const t=spotAt(toSvg(e));if(t&&t.id!==d.from){sel=d.from;place(t.id)}}
  else if(phase==='ayos')place(d.from);
  else if(phase==='closed'&&S.disp[d.from])sheet('presyo:'+S.disp[d.from])});

/* ================= PANELS ================= */
function cashPanel(){
  const p=$('cashp');if(phase!=='sukli'){p.classList.add('hidden');return}
  p.classList.remove('hidden');
  const g=sum(give);p.innerHTML=`<div class="sk"><span>Isusukli:</span><span class="big">₱${cur.need}</span><span>Nasa bilao: <b>₱${g}</b></span><span>${g<cur.need?`Kulang pa: <b style="color:#c8432f">₱${cur.need-g}</b>`:g>cur.need?`Sobra: <b style="color:#c8432f">₱${g-cur.need}</b>`:'<b style="color:#3f7d4e">Sakto na!</b>'}</span></div><div style="font-size:calc(var(--u)*1.4);color:#7a6450">Total ₱${total()} · Bayad ₱${cur.need+total()}</div><div class="cash">`+
   [...DEN].reverse().map(d=>`<button class="mon" data-m="${d}" aria-label="₱${d}, ${S.cash[d]||0} piraso" ${!S.cash[d]?'disabled':''}>${pile(d,S.cash[d]||0)}</button>`).join('')+
   `<button class="mon brk" data-sh="pabarya">Magpabarya kay Aling Nena</button></div>`}
function draw(){
  let a='';hint('');
  if(phase==='closed'){a=`<button class="go" id="start">Buksan ang tindahan</button><button class="cr" id="ayos">Ayusin ang paninda</button><button class="cr" data-sh="palengke">Palengke</button><button class="cr" data-sh="upgrades">Upgrades</button><button class="cr" data-sh="deco">Dekorasyon</button>`;
    say(S.hearts?'Sarado pa ang tindahan. Mamili ng stock sa Palengke, tapikin ang paninda para baguhin ang presyo, i-drag para ilipat, o tapikin ang karatula sa ilalim ng estante para pangalanan ang section.':'Apo, handa ka na ba? Pindutin ang "Buksan" para mabasa ang sulat ko.',S.hearts?'Paalala':'Lola Iska');hint('')}
  else if(phase==='ayos'){a='<button class="go" id="ayosdone">Tapos na</button>';say('')}
  else if(phase==='order'){a='<button class="go" id="give">Iabot</button><button class="yl" id="wala">Wala po</button>'+(S.utang[cur.p.n]&&!cur.singiled?`<button class="rd" id="singil">Singilin (₱${S.utang[cur.p.n]})</button>`:'');hint(tray.length?'':'Tapikin ang paninda para ilagay sa bilao')}
  else if(phase==='kwento')a=cur.kw.a.map((x,i)=>`<button class="${i?'cr':'go'}" data-kw="${i}">${x[0]}</button>`).join('');
  else if(phase==='reklamo')a='<button class="go" id="rok">Sige po, may bawas</button><button class="cr" id="rno">Presyong palengke po</button>';
  else if(phase==='plastik')a=`<button class="go" id="bagY">Ilagay sa plastik</button><button class="cr" id="bagN">Hindi na</button>`;
  else if(phase==='utang')a='<button class="go" id="uyes">Sige, ililista ko</button><button class="cr" id="uno">Pasensya na po</button>';
  else if(phase==='bayad'){a='<button class="go" id="take">Tanggapin ang bayad</button>'+(feat('peke')?'<button class="rd" id="peke">Peke \'yan!</button>':'')}
  else if(phase==='sukli')a='<button class="go" id="gs">Iabot ang sukli</button><button class="cr" id="back">Ibalik</button>';
  if((camT||Math.abs(camX)>1)&&!camOK())cam(0);arrows();drawSecs();drawPet();$('hint').style.bottom=phase==='closed'?'29%':'';
  $('act').innerHTML=a;cashPanel();bodega();drawBilao();drawSpots();drawFx();
  const tt=tutText();if(tt){$('hint').textContent=tt;$('hint').classList.add('tut')}}
let palCat='almusal';
function sheet(k){
  const m=cashTotal();let h='';
  if(k==='palengke'){const cats=CAT.filter(([c])=>ITEMS.some(i=>i.cat===c));if(!cats.some(([c])=>c===palCat))palCat=cats[0][0];
    h=`<h2>Palengke</h2><p style="margin:0 0 8px">Pera sa arinola: <b>₱${m}</b></p><div class="row"><svg viewBox="-16 -44 32 48" width="28" height="42"><path d="M-11 0q-3-20 3-24h16q6 4 3 24z" fill="#fff" stroke="#cfd8de"/><path d="M-6-24q0-9 6-9t6 9" fill="none" stroke="#cfd8de" stroke-width="2.5"/></svg><div><b>Plastik na supot</b><span>100 piraso · natitira ${S.plastik}</span></div><button class="go" id="buyBag" ${m<30?'disabled':''}>₱30</button></div><div class="cats">${cats.map(([c,n])=>`<button data-pc="${c}" aria-pressed="${c===palCat}">${n}</button>`).join('')}</div>`+
    ITEMS.filter(i=>i.cat===palCat).map(it=>{if(!avail(it))return `<div class="row" style="opacity:.5"><svg viewBox="-16 -44 32 48" width="28" height="42" style="filter:grayscale(1)">${ICON[it.id](0)}</svg><div><b>${it.n}</b><span>Sarado pa</span></div>${LOCK}</div>`;const cost=bulk(it),sl=saleOf(it.id),full=Math.round(it.c*it.pack),each=cost/it.pack,tubo=pr(it.id)-each,f=v=>v%1?v.toFixed(2):v;return `<div class="row"${sl?' style="background:#fff3dc;border-radius:10px"':''}><svg viewBox="-16 -44 32 48" width="28" height="42">${ICON[it.id](0)}</svg><div><b>${it.n}</b>${sl?` <b style="background:#c8432f;color:#fff;border-radius:6px;padding:0 6px;font-size:.85em">SALE −${sl}%</b>`:''}${pr(it.id)<it.p?' <b style="color:#3f7d4e;font-size:.85em">· naka-sale ka</b>':pr(it.id)>it.p?' <b style="color:#e07a20;font-size:.85em">· mataas ang presyo mo</b>':''}<span>${it.pack} ${it.d==='b'?'kilo (isang sako)':it.d==='p'?'pahina ng papel':'piraso'} · puhunan ₱${f(each)}/isa · benta mo ₱${pr(it.id)} · tubo <b style="color:${tubo>0?'#3f7d4e':'#c8432f'}">₱${f(tubo)}</b>/isa · stock ${S.stock[it.id]}${shown(it.id)?'':' · nasa bodega'}</span></div><div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end"><button class="go" data-b="${it.id}" ${m<cost?'disabled':''}>${sl?`<s style="opacity:.6;font-weight:500">₱${full}</s> `:''}₱${cost}</button><button class="cr" data-sh="presyo:${it.id}" style="min-height:30px;padding:0 10px;font-size:.85em">Presyo</button></div></div>`}).join('')}
  if(k==='upgrades')h='<h2>Upgrades</h2>'+UPS.map(u=>`<div class="row"><div><b>${u.n}</b><span>${u.d}</span></div>${S.up[u.id]?'<b style="color:var(--green)">Meron na</b>':`<button class="go" data-u="${u.id}" ${m<u.cost?'disabled':''}>₱${u.cost}</button>`}</div>`).join('');
  if(k==='suki')h='<h2>Mga suki</h2><div class="btns" style="margin:0 0 10px"><button class="cr" data-sh="album">Album ng alaala at mga parangal</button></div><p style="margin:0 0 8px">Ang samahan mo sa bawat suki, at kung sino ang magkakaibigan at magkaribal.</p>'+PEOPLE.map(p=>{const met=p.n in S.rel;const r=S.rel[p.n]||0;const links=RELS.filter(x=>x[0]===p.n||x[1]===p.n).map(x=>`${x[3]} ni ${x[0]===p.n?x[1]:x[0]}`).join(' · ');const bz=S.buzz[p.n];
    return met?`<div class="row"><div><b>${p.n}</b> <span class="hearts" style="display:inline">${tierOf(r)}</span><span>${links}${bz?` · ${bz.d>0?'May magandang balita tungkol sa\'yo':'May narinig na chismis tungkol sa\'yo'}`:''}</span></div></div>`:`<div class="row"><div><b>???</b><span>Hindi pa dumadalaw</span></div></div>`}).join('');
  if(k==='utang'){const e=Object.entries(S.utang);h=`<h2>Listahan ng utang</h2>`+(e.length?e.map(([n,v])=>`<div class="row"><div><b>${n}</b><span>Utang: ₱${v} · ${tierOf(S.rel[n]||0)}</span></div><button class="cr" data-forgive="${n}">Patawarin</button></div>`).join('')+`<p>Kabuuang utang: <b>₱${sum(e.map(x=>x[1]))}</b>.</p><div class="letter">Paano maningil: kapag dumalaw ang may utang, may lalabas na pulang button na <b>"Singilin"</b>. Mas malamang magbayad ang malapit sa'yo (Suki o Kapamilya). Kapag pinatawad mo ang utang, gaganda ang samahan ninyo pero hindi mo na makukuha ang pera.</div>`:'<div class="letter">Wala pang nakalista. Kapag may nangutang, isusulat dito.</div>')}
  if(k==='pabarya'||k==='arinola'){const bills=[...DEN].filter(d=>BRK[d]);h=`<h2>Magpabarya kay Aling Nena</h2><p style="margin:0 0 6px">Arinola: <b>₱${m}</b>. Piliin ang ipapabarya. Makikita mo muna ang ibibigay ni Aling Nena.${phase==='sukli'?' <b style="color:#c8432f">Naghihintay ang suki habang nagpapabarya ka!</b>':''}</p>`+
    bills.map(d=>`<div class="row" style="${S.cash[d]?'':'opacity:.45'}"><div style="flex:0 0 72px">${pile(d,S.cash[d]?1:0).replace('<svg ','<svg style="width:72px;height:42px" ')}</div><div><b>₱${d} →</b><span style="display:flex;gap:2px;flex-wrap:wrap">${BRK[d].map(x=>pile(x,1).replace('<svg ','<svg style="width:30px;height:26px" ')).join('')}</span></div><button class="go" data-k="${d}" ${S.cash[d]?'':'disabled'}>Ipabarya</button></div>`).join('')}
  if(k==='shop'){const ad=S.adDay===S.day;h=`<h2>Tindahan ng extra</h2>
    <div class="row"><div><b>Alisin ang ads</b><span>Wala nang patalastas pagkasara ng tindahan. Isang beses lang bibilhin.</span></div>${S.noAds?'<b style="color:var(--green)">Nabili na</b>':`<button class="go" id="buyNoAds" ${canBuy()?'':'disabled'}>₱199</button>`}</div>
    <div class="row"><div><b>Alkansya ni Lola</b><span>Dagdag na ₱5,000 sa arinola, may kasamang barya.</span></div><button class="go" id="buyAlk" ${canBuy()?'':'disabled'}>₱299</button></div>
    ${S.noAds||!window.TNLAds?'':`<div class="row"><div><b>Manood ng ad</b><span>Libreng ₱200 na barya. Isang beses bawat araw.</span></div><button class="cr" id="watchAd" ${ad?'disabled':''}>${ad?'Bukas ulit':'Panoorin'}</button></div>`}
    ${canBuy()?'':'<p class="muted">Mabibili ang mga ito sa Play Store na bersyon ng laro.</p>'}`}
  if(k==='album'){S.badges=S.badges||{};h=`<h2>Album ng alaala</h2><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px">${(S.album||[]).map((a,i)=>`<div style="background:#fff;padding:8px 8px 10px;box-shadow:0 3px 8px rgba(0,0,0,.2);transform:rotate(${(i%3-1)*2}deg)"><div style="height:70px;background:linear-gradient(${['#9fd3e6,#fde7c2','#ffd59a,#f3936c','#b9dac4,#93bea2'][i%3]});border-radius:2px"></div><div style="font:700 14px/1.2 Kalam,cursive;margin-top:6px">${esc(a.t)}</div><small style="color:#7a6450">Araw ${a.d}</small></div>`).join('')||'<p>Wala pang alaala. Maglaro lang, at mapupuno ito!</p>'}</div><h2 style="margin-top:16px">Mga parangal</h2>${BADGES.map(([id,n,dsc])=>`<div class="mis ${S.badges[id]?'done':''}"><div><b>${S.badges[id]?MEDAL:LOCK} ${n}</b><br><span style="font-size:13px;color:#7a6450">${dsc}</span></div></div>`).join('')}`}
  if(k==='pusa'){const f=S.food==null?70:S.food;S.catOwn=S.catOwn||{wala:1,laso:1};
    h=`<h2>Si Mingming</h2><p style="margin:0 0 6px">Ang pusa ni Lola. Kapag busog siya, tinataboy niya ang langaw at natutuwa ang mga suki. Bumababa ang busog niya bawat araw.</p>
    <b>Busog</b><div class="xpbig" style="margin:4px 0 10px"><i style="width:${f}%;background:${f<20?'#c8432f':f<50?'#e0a020':'#3f7d4e'}"></i></div>
    <b>Pakainin</b><div class="opt">${FOOD.map(([id,n,c,v])=>`<button data-feed="${id}" ${cashTotal()<c||f>=100?'disabled':''}>${n} · ₱${c}</button>`).join('')}</div>
    <div class="cats" style="flex-wrap:wrap;margin-top:6px">${PCAT.map(([c,n])=>`<button data-pcat="${c}" aria-pressed="${petCat===c}">${n}</button>`).join('')}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px">${petGrid()}</div>`}
  if(k.startsWith('presyo:')){const it=item(k.slice(7)),p=pr(it.id),cost=it.c,lvl=p>it.p*1.12?['Mahal','#c8432f','Magrereklamo ang ilang suki, pero mas malaki ang kita.']:p>it.p?['Medyo mahal','#e07a20','Karamihan ng suki ay okay pa rito.']:p<it.p?['Mura','#3f7d4e','Matutuwa ang suki, pero maliit ang kita.']:['Tama lang','#a8683a','Karaniwang presyo sa barangay.'];const f=v=>v%1?v.toFixed(2):v;
    h=`<h2>${it.n}</h2><div style="display:flex;gap:14px;align-items:center"><svg viewBox="-16 -44 32 48" width="56" height="84">${ICON[it.id](0)}</svg><div><div>Puhunan bawat isa: <b>₱${f(cost)}</b></div><div>Karaniwang presyo: <b>₱${it.p}</b></div><div>Stock: <b>${S.stock[it.id]}</b></div></div></div>
    <div style="display:flex;align-items:center;justify-content:center;gap:14px;margin:14px 0 6px"><button class="cr" data-pm="${it.id}" style="min-width:56px;font-size:24px" ${p<=prMin(it)?'disabled':''}>−</button><div style="text-align:center"><div style="font:800 34px Nunito">₱${p}</div><b style="color:${lvl[1]}">${lvl[0]}</b></div><button class="cr" data-pp="${it.id}" style="min-width:56px;font-size:24px" ${p>=prMax(it)?'disabled':''}>+</button></div>
    <p style="text-align:center;margin:0">Kita bawat isa: <b>₱${f(p-cost)}</b><br><span style="color:#7a6450">${lvl[2]}</span></p><div class="btns"><button class="cr" data-pq="${it.id}" data-f=".9" style="background:#fde3dc">I-sale (−10%)</button><button class="cr" data-pq="${it.id}" data-f="1.1">Itaas (+10%)</button>${p!==it.p?`<button class="cr" data-pr0="${it.id}">Karaniwang presyo</button>`:''}${phase==='closed'?'<button class="cr" data-sh="palengke">Palengke</button>':''}</div>`}
  if(k==='kal')h=kalSheet();
  if(k==='deco')h=decoSheet();
  if(k==='hamon')h=`<h2>Mga hamon ngayong araw</h2>${misHtml()}`;
  modal(h+`<div class="btns"><button class="go" id="mclose">Sige</button></div>`)}

setInterval(()=>{
  if(!cur||!['order','bayad','sukli','kwento','reklamo','utang','plastik'].includes(phase))return;
  const before=moodOf(cur.pat);cur.pat-=cur.rate*(phase==='sukli'?.12:phase==='kwento'||phase==='utang'?.08:.2);
  if(moodOf(cur.pat)!==before)drawCust();
  if(cur.pat<=0){
    if(phase!=='bayad'&&phase!=='sukli'){drawCust('sad');rep(-.4);bonk();say(rk('tagal'),cur.p.n,true);leave(1600,0)}
    else{cur.pat=30;today.bad++;drawCust('mad');rep(-.2);bonk();say(rk('bilis'),cur.p.n,true)}}
  const pb=$('pat');pb.style.width=Math.max(0,cur.pat)+'%';pb.style.setProperty('--c',cur.pat<30?'#c8432f':cur.pat<55?'#e0a020':'#3f7d4e')},200);

/* ===== Si Apo: the player minds Lola's store; this look is used for the 3D apo behind the counter ===== */
const APO_ST=[['short','Maikli'],['spiky','Tayo-tayo'],['pony','Nakatali'],['bob','Bob'],['pigtail','Dalawang tali'],['curly','Kulot'],['cap','May cap']];
const APO_H=['#1a120c','#3a2216','#6a3a1e','#a8714a'],APO_B=['#3f7d4e','#c8432f','#4f7fb0','#f2b632','#8a6ad0','#f49ac1','#2f3640'],APO_S=['#eab08a','#d9956a','#c98a5e','#a8714a','#8a5a3a'];
const apoDef=()=>({n:'Apo',st:'short',h:'#1a120c',b:'#3f7d4e',s:'#c98a5e'});
let apoDraft=null,apoNext=null;
function apoSheet(next){
  if(next)apoNext=next;apoDraft=apoDraft||Object.assign(apoDef(),S.apo||{});const a=apoDraft;
  const sw=(k,arr)=>arr.map(c=>`<button class="sw" data-ap="${k}:${c}" aria-pressed="${a[k]===c}" style="background:${c}" aria-label="Kulay ${c}"></button>`).join('');
  modal(`<div class="mhead"><span class="kick">Ikaw si Apo</span><h2>Ikaw ang bantay ng tindahan</h2></div><p style="margin:0 0 8px">Tindahan ito ni Lola Iska, pero ikaw, ang apo niya, ang magbabantay. Ano ang pangalan mo?</p>
  <input id="apoN" maxlength="14" value="${a.n.replace(/"/g,'')}" autocomplete="off" aria-label="Pangalan mo">
  <b>Buhok</b><div class="opt">${APO_ST.map(([k,t])=>`<button data-ap="st:${k}" aria-pressed="${a.st===k}">${t}</button>`).join('')}</div>
  <div class="sws"><span>Kulay ng buhok</span>${sw('h',APO_H)}</div><div class="sws"><span>Damit</span>${sw('b',APO_B)}</div><div class="sws"><span>Balat</span>${sw('s',APO_S)}</div>
  <div class="btns"><button class="go" id="apoOk">Ako na ang bahala, La!</button></div>`)}
function apoSave(){const a=apoDraft||apoDef();const v=$('apoN')?$('apoN').value.trim().replace(/[<>&"]/g,''):'';a.n=(v||'Apo').slice(0,14);S.apo=a;apoDraft=null;save();$('modal').classList.remove('on');const n=apoNext;apoNext=null;if(n)n()}
/* ===== Labas: step outside and look around the street (needs the 3D view) ===== */
let labasFrom=null;
function labas(){
  if(!window.Diorama||!window.Diorama.labas)return;if(phase!=='title'&&phase!=='closed'){hint('Isara muna ang tindahan bago lumabas.');return}
  labasFrom=phase;ac();$('title').classList.add('hidden');$('hud').style.display='none';$('labasUI').classList.remove('hidden');window.Diorama.labas('tindahan');
  document.querySelectorAll('#labasUI [data-lk]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lk==='tindahan'))}
function labasBack(){$('labasUI').classList.add('hidden');if(labasFrom==='title'){showTitle();return}window.Diorama.hide();$('hud').style.display='';stats()}
function showTitle(){
  phase='title';cam(0);$('title').classList.remove('hidden');$('hud').style.display='none';$('act').innerHTML='';say('');hint('');$('cashp').classList.add('hidden');$('bodega').classList.add('hidden');
  $('shutter').classList.add('up');cur={p:LOLA,pat:100};drawCust('happy');$('cust').classList.remove('out');today.total=0;sky();drawSpots();
  $('tGo').textContent=S.hearts||S.day>1?'Ituloy':'Simulan';$('tSub').textContent=S.hearts||S.day>1?(S.day<=CH_DAYS?`Kabanata 1 · Araw ${S.day} ng ${CH_DAYS} · ${chStars()} bituin`:`Malayang laro · Araw ${S.day}`):'Kabanata 1 · Ang sari-sari store sa kanto';window.Diorama&&window.Diorama.show('day')}
function toGame(){ac();window.Diorama&&window.Diorama.enter();$('title').classList.add('hidden');$('hud').style.display='';cur=null;$('cust').classList.add('out');$('shutter').classList.remove('up');phase='closed';stats();drawProds();sky();draw();setTimeout(pasalubong,1500)}
function full(){try{const d=document.documentElement;(d.requestFullscreen||d.webkitRequestFullscreen).call(d).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}}
document.addEventListener('click',e=>{
  const t=e.target.closest('button,[data-a],[data-r],[data-g],[data-sec],[data-sw],#fan,#printer,#pet,#hand,#arin,#book');if(!t)return;const d=t.dataset;
  if(d.ap){const [k,v]=d.ap.split(':');if($('apoN'))apoDraft.n=$('apoN').value;apoDraft[k]=v;tone(660,.05);apoSheet();return}
  if(d.lk){window.Diorama.look(d.lk);document.querySelectorAll('#labasUI [data-lk]').forEach(b=>b.setAttribute('aria-pressed',b===t));return}
  if(d.s){const [k,v]=d.s.split(':');SET[k]=+v;ac();syncSet();if(k==='pasko'&&phase==='title'&&window.Diorama)window.Diorama.show('day');settings();return}
  switch(t.id){
   case 'tGo':if(!S.apo){apoSheet(toGame);return}toGame();return;
   case 'apoEdit':apoSheet(settings);return;
   case 'apoOk':apoSave();return;
   case 'tLabas':case 'hLabas':labas();return;
   case 'labasBack':labasBack();return;
   case 'tNew':modal(`<div class="mhead"><span class="kick">Bagong laro</span><h2>Magsimula ulit?</h2></div><p>Mabubura ang tindahan mo: pera, paninda, suki, at mga bituin. Hindi na ito maibabalik.</p><div class="btns"><button class="rd" id="tNewOk">Burahin at magsimula</button><button class="cr" id="mclose">Huwag na</button></div>`);return;
   case 'tNewOk':S=fresh();autoPlace();save();$('modal').classList.remove('on');apoSheet(toGame);return;
   case 'tFull':full();return;
   case 'tMus':case 'hMus':SET.mus=SET.mus?0:1;ac();syncSet();return;
   case 'tSet':case 'hSet':settings();return;
   case 'mclose':$('modal').classList.remove('on');stats();drawProds();cashPanel();return;
   case 'home':if(phase==='closed')showTitle();else hint('Tapusin muna ang araw bago bumalik sa menu.');return;
   case 'mayos':$('modal').classList.remove('on');phase='ayos';sel=null;say('');draw();return;
   case 'mok':$('modal').classList.remove('on');draw();return;
   case 'start':letter();return;
   case 'mopen':openDay();return;
   case 'ayos':phase='ayos';sel=null;say('');draw();return;
   case 'mvMode':moveMode=!moveMode;sel=null;drawSpots();bodega();return;
   case 'mvReset':S.pos={};applyPos();save();drawProds();drawSecs();bodega();tone(660,.08);return;
   case 'ayosdone':moveMode=false;phase='closed';sel=null;$('bodega').classList.add('hidden');draw();drawProds();return;
   case 'tobod':delete S.disp[sel];sel=null;save();drawProds();bodega();return;
   case 'give':handOver();return;
   case 'wala':wala();return;
   case 'rok':reklamo(1);return;case 'rno':reklamo(0);return;
   case 'buyBag':if(spend(30)){S.plastik+=100;clink();save();stats();sheet('palengke')}return;
   case 'secSave':{setTimeout(checkBadges,100);const v=$('secIn').value.trim().slice(0,18);const id=$('modal').dataset.sec;if(v)S.sec[id]=v;else delete S.sec[id];save();$('modal').classList.remove('on');drawSecs();return}
   case 'secDel':delete S.sec[$('modal').dataset.sec];save();$('modal').classList.remove('on');drawSecs();return;
   case 'gSave':cloud('save');return;
   case 'gLoad':cloud('load');return;
   case 'toWall':cam(camT+1);return;case 'toWin':cam(camT-1);return;
   case 'singil':singil();return;
   case 'bagY':bagChoice(true);return;case 'bagN':bagChoice(false);return;
   case 'uyes':utang(1);return;case 'uno':utang(0);return;
   case 'take':case 'hand':takePay();return;
   case 'peke':peke();return;
   case 'gs':giveSukli();return;
   case 'back':addCash(give);give=[];stats();draw();return;
   case 'buyNoAds':buy('remove_ads','Alisin ang ads','₱199').then(ok=>{if(ok){S.noAds=1;save();yay();sheet('shop')}});return;
   case 'buyAlk':buy('alkansya_5000','Alkansya ni Lola','₱299').then(ok=>{if(ok){addCash(ALK);save();stats();clink();pop('+₱5,000','40%','10%');sheet('shop')}});return;
   case 'watchAd':$('modal').classList.remove('on');window.TNLAds&&window.TNLAds.rewarded().then(ok=>{if(!ok)return;S.adDay=S.day;addCash([50,50,20,20,20,10,10,10,5,5]);save();stats();clink();pop('+₱200','40%','10%')}).catch(()=>{});return;
   case 'arin':if(phase==='closed')sheet('pabarya');return;
   case 'book':if(phase!=='title'&&phase!=='ayos')sheet('utang');return;
   case 'pet':meow();pop('♥ Miyaw!','8%','74%');
    if(phase==='closed'||phase==='ayos')sheet('pusa');else if(cur&&!cur.catted&&['order','bayad','sukli','kwento','plastik'].includes(phase)){cur.catted=1;mood(8);say(petBonus()?'Ay, ang cute ng pusa mo! Ang taba-taba!':'Ang cute ng pusa mo, pero mukhang gutom siya…',cur.p.n)}return}
  if(t.id==='printer'){modal(printSheet()+'<div class="btns"><button class="go" id="mclose">Tapos na</button></div>');return}
  if(d.pa){if(phase==='order'){tray.push(d.pa);tone(1200,.05);drawBilao()}modal(printSheet()+'<div class="btns"><button class="go" id="mclose">Tapos na</button></div>');return}
  if(d.sw||t.id==='fan'){const k=d.sw||'fan';if(k==='light'){S.lightOn=S.lightOn===false;tone(S.lightOn?900:500,.06)}else{S.fanOn=S.fanOn===false;tone(S.fanOn?700:300,.08)}save();drawProds();drawFx();return}
  if(d.sec){if(phase==='closed'||phase==='ayos')secSheet(d.sec);return}
  if(d.secname){$('secIn').value=d.secname;document.querySelectorAll('[data-secname]').forEach(b=>b.setAttribute('aria-pressed',b===t));return}
  if(d.pm||d.pp){const it=item(d.pm||d.pp);if(!S.price)S.price={};const v=pr(it.id)+(d.pp?1:-1);if(v>=prMin(it)&&v<=prMax(it)){if(v===it.p)delete S.price[it.id];else S.price[it.id]=v;save();drawProds()}sheet('presyo:'+it.id);return}
  if(d.pq){const it=item(d.pq);if(!S.price)S.price={};const v=Math.max(prMin(it),Math.min(prMax(it),d.f<1?Math.min(pr(it.id)-1,Math.floor(it.p*.9)):Math.max(pr(it.id)+1,Math.ceil(it.p*1.1))));if(v===it.p)delete S.price[it.id];else S.price[it.id]=v;save();drawProds();sheet('presyo:'+it.id);return}
  if(d.pr0){if(S.price)delete S.price[d.pr0];save();drawProds();sheet('presyo:'+d.pr0);return}
  if(d.pcat){petCat=d.pcat;sheet('pusa');return}
  if(d.pv){const W=curWear(),slot=PCAT.find(x=>x[0]===petCat)[2];if(d.pv==='none'){if(W[slot]&&pv(W[slot])[1]===petCat)W[slot]='';save();drawPet();sheet('pusa');return}
    const v=pv(d.pv);if(v[4]>S.lvl)return;if(!S.petOwn[v[0]]){if(!spend(v[3])){pop('Kulang ang pera','40%','20%');return}S.petOwn[v[0]]=1;clink()}W[slot]=v[0];meow();save();stats();drawPet();sheet('pusa');return}
  if(d.feed){const [id,n,c,v]=FOOD.find(x=>x[0]===d.feed);if(spend(c)){S.food=Math.min(100,(S.food==null?70:S.food)+v);meow();pop('♥ Nyam!','8%','72%');save();stats();drawPet();sheet('pusa')}return}
  if(d.dc){decoCat=d.dc;sheet('deco');return}
  if(d.dset){S.decoOwn=S.decoOwn||{};S.deco=S.deco||{};const o=DECO[decoCat].o.find(x=>x[0]===d.dset);const key=decoCat+':'+o[0];if(o[2]&&!S.decoOwn[key]){if(!spend(o[2]))return;S.decoOwn[key]=1;clink()}S.deco[decoCat]=o[0];save();stats();applyDeco();sheet('deco');return}
  if(d.sh)sheet(d.sh);
  else if(d.pc){palCat=d.pc;sheet('palengke')}
  else if(d.bi){sel=sel==='b:'+d.bi?null:'b:'+d.bi;bodega();drawSpots()}
  else if(d.kw)kwento(+d.kw);
  else if(d.a){if(phase==='closed'&&item(d.a).d==='b'){sheet('presyo:'+d.a);return}if(phase!=='order')return;const left=S.stock[d.a]-tray.filter(x=>x===d.a).length;if(left>0){tray.push(d.a);tone(990,.05);hint('');drawBilao()}else{bonk();pop('Ubos na!','40%','40%')}}
  else if(d.r){tray.splice(+d.r,1);drawBilao()}
  else if(d.g){S.cash[give[+d.g]]++;give.splice(+d.g,1);stats();draw()}
  else if(d.m){const v=+d.m;if(phase!=='sukli'||!S.cash[v])return;S.cash[v]--;give.push(v);clink();stats();draw()}
  else if(d.forgive){const n=d.forgive;delete S.utang[n];S.forgiven=(S.forgiven||0)+1;setTimeout(checkBadges,100);S.rel[n]=(S.rel[n]||0)+3;S.hearts++;yay();save();sheet('utang')}
  else if(d.k){brk(+d.k);if(phase==='sukli'&&cur)mood(-6);stats();sheet('pabarya');if(phase==='sukli')cashPanel()}
  else if(d.b){const it=item(d.b);if(spend(bulk(it))){S.stock[it.id]+=it.pack;clink();save();stats();drawProds();sheet('palengke')}}
  else if(d.u){const u=UPS.find(x=>x.id===d.u);if(spend(u.cost)){S.up[u.id]=1;autoPlace();yay();save();stats();drawProds();sheet('upgrades')}}
});
$('secs').insertAdjacentHTML('afterend','<g id="gear"></g>');addEventListener('tnl-owned',e=>{if(e.detail==='remove_ads'&&!S.noAds){S.noAds=1;save()}});
document.body.classList.toggle('pasko',!!SET.pasko);
window.TNL={get apo(){return S.apo},get pasko(){return !!SET.pasko},person,petSVG:()=>CATG+petSVG(curWear(),S.food==null?70:S.food),LOLA,PEOPLE,get S(){return S},get phase(){return phase},get cur(){return cur},get today(){return today},get give(){return give},deco:c=>decoOpt(c)[3],face};
fit();staticBits();applyDeco();syncSet();stats();drawProds();showTitle();
}
