/** Interface words. Turkish capitals are written by hand where needed. */
import type { Lang } from '../contracts';

const en = {
  title: 'CARAVAN', tagline: 'From Trabzon to Chang\'an, one market at a time.',
  play: 'Set off on a free journey', daily: 'Caravan of the day', resumeRun: 'Continue your journey', dailyDone: 'Today\'s journey is over: {n}', lastRun: 'Your last journey: {n}', yesterday: 'Yesterday\'s caravan', dailyRunning: 'Continue today\'s caravan',
  practice: 'Travel today\'s road again (practice)', how: 'How to play', back: 'Back', best: 'Best journey: {n}', dailyNote: 'One road a day, the same for everyone.',
  soundOn: 'Sound on', soundOff: 'Sound off', motionOn: 'Motion on', motionOff: 'Motion reduced', langSwitch: 'Türkçe',
  how1: 'Every town sells two goods cheaply and pays well for others. Buy where it is made, sell where it is wanted, further east.',
  how2: 'Choose your road: the desert is quick and thirsty, the valley slow and kind, the pass may be snowed in. Heat and snow can cost extra, so carry a margin. Every town charges for lodging.',
  how3: 'Reach Chang\'an within 120 days, as rich as you can. Without camels you go on foot while the food lasts. With neither, or when hope runs out, the caravan breaks up.',
  keys: 'Keys: 1–3 choose, arrows move, Enter confirms, Esc pauses, M mutes.',
  pause: 'Pause', paused: 'The caravan waits', resume: 'Carry on', menu: 'Main menu', saved: 'Your journey is kept.',
  gold: 'Silver', day: 'Day', food: 'Supplies', camels: 'Camels', morale: 'Spirits', guard: 'Guards', loads: 'Load {n}/{m}',
  market: 'Bazaar', caravanTab: 'Caravan', notebook: 'Notebook', setOut: 'Set out', toMarket: 'Back to town',
  cheap: 'cheap', dear: 'dear', fair: 'fair', buy: 'Buy', sell: 'Sell', buyAt: 'buy {n}', sellAt: 'sell {n}', avg: 'paid {n}', before: '{town} {n}', onFoot: 'No camels left: you walk, and your people carry 3 loads. Buy a camel to ride on.', heat: 'Heat may cost up to {n} more supplies.', delay: 'Delays of up to {n} days are possible.', lodging: 'Lodging and fodder on arrival: {n} silver.', noRoom: 'no room in the packs', rumourHigh: 'rumour',
  supplies: 'Food and water', suppliesHint: 'One sack feeds the caravan for a day. {n} silver each.', fill: 'Fill up to {n}',
  camel: 'Camels', camelHint: 'Each carries 4 loads. Buy {a}, sell {b}.', guards: 'Guards', guardHint: 'Hire {a}, wage {b} at each town. They stand between you and raiders.',
  rest: 'Rest a day', restHint: '{n} silver, one day. Spirits rise.', rested: 'You have rested here.',
  hire: 'Take along for {n}', forHire: 'Looking for work', company: 'Travelling with you', noCompany: 'No companions yet.', full: 'Your company is complete.',
  rumours: 'What travellers say', noRumours: 'No rumours yet.', rumour: '“In {town} they pay double for {good}.”', heard: 'heard in {town}', known: 'Markets ahead', makes: 'Sells', wants: 'Wants',
  map: 'The road so far',
  whichRoad: 'Which road?', desert: 'Desert track', valley: 'River valley', pass: 'Mountain pass', days: '{n} day|{n} days', needs: 'needs {n} supplies', snow: 'snow likely', go: 'Take this road', goHungry: 'Go hungry anyway', lacking: 'Short by {n}: your people will go hungry.', topUp: 'Buy {n} for {m}',
  finish: 'End the journey here', finale: 'Chang\'an! Sell what you like, then close your books.',
  onRoad: 'On the road to {town}', hurry: 'Arrive', dayN: 'Day {n}',
  continue: 'Carry on', sure: 'certain', likely: 'good odds', even: 'even odds', risky: 'risky', needGuard: 'needs a guard', cannot: 'you cannot pay this',
  sacks: '{n} supply|{n} supplies', silverN: '{n} silver', daysN: '{n} day|{n} days', camelN: '{n} camel|{n} camels', moraleN: '{n} spirits', guardN: '{n} guard|{n} guards', taleN: '+{n} tale|+{n} tales', loadsN: '{n} load|{n} loads', goodN: '{n} {good}', nothing: 'Nothing changes.',
  arrived: 'The caravan reaches Chang\'an', season: 'The season closed on the road', thirst: 'Thirst broke the caravan', camelsEnd: 'No camel left and nothing to eat', moraleEnd: 'Your people turned for home',
  inTown: 'It ended at {town} on day {n}.', score: 'Worth of the journey', sGold: 'Silver', sGoods: 'Goods and camels', sDays: 'Days to spare', sTales: 'Tales to tell', sShare: 'Kept after the break-up', towns: '{n} town|{n} towns',
  record: 'Your best journey yet!', bestTrade: 'Your finest bargain: {n} loads of {good} sold in {town}, {p} silver to the good.', noTrade: 'You made no bargain worth boasting of.',
  moments: 'What you will tell', quiet: 'A quiet road, and nothing wrong with that.', again: 'A new journey', submit: 'Save score', submitted: 'Sent', practiceNote: 'Practice run: not for the score table.',
  tipMarket: 'Here {good} is cheap and {town} wants it. Press + to load some, then set out.', tipRoad: 'Look at the supplies each road needs before you leave.', tipEvent: 'Choices cost what is written on them. Chance favours a guarded, cheerful caravan.', tipSell: 'Sell where the price says “dear”. The paid price is shown beside what you carry.',
  unsupported: 'This browser cannot draw the game.', crashed: 'Something went wrong. Reload the page: your journey is kept.',
};
type Dict = typeof en;

const tr: Dict = {
  title: 'KERVAN', tagline: 'Trabzon\'dan Çang\'an\'a, pazar pazar.',
  play: 'Serbest yolculuğa çık', daily: 'Günün kervanı', resumeRun: 'Yolculuğuna devam et', dailyDone: 'Günün yolculuğu bitti: {n}', lastRun: 'Son yolculuğun: {n}', yesterday: 'Dünün kervanı', dailyRunning: 'Günün kervanına devam et',
  practice: 'Günün yolunu bir daha yürü (alıştırma)', how: 'Nasıl oynanır', back: 'Geri', best: 'En iyi yolculuk: {n}', dailyNote: 'Her gün tek bir yol, herkese aynı.',
  soundOn: 'Ses açık', soundOff: 'Ses kapalı', motionOn: 'Hareket açık', motionOff: 'Hareket azaltıldı', langSwitch: 'English',
  how1: 'Her şehir iki malı ucuza satar, bazılarına da iyi para verir. Yapıldığı yerde al, daha doğuda arandığı yerde sat.',
  how2: 'Yolunu seç: çöl kısa ama susuzdur, vadi uzun ama rahattır, geçit karla kapanabilir. Sıcak ve kar fazladan erzak yedirir; payını bırak. Her şehirde konaklama ücreti ödersin.',
  how3: '120 gün içinde Çang\'an\'a olabildiğince zengin var. Deven kalmazsa erzak yettikçe yaya gidersin. İkisi de biterse ya da umut tükenirse kervan dağılır.',
  keys: 'Tuşlar: 1–3 seçim, oklar gezinme, Enter onay, Esc duraklat, M sessiz.',
  pause: 'Duraklat', paused: 'Kervan bekliyor', resume: 'Devam et', menu: 'Ana menü', saved: 'Yolculuğun saklanıyor.',
  gold: 'Akçe', day: 'Gün', food: 'Erzak', camels: 'Deve', morale: 'Moral', guard: 'Muhafız', loads: 'Yük {n}/{m}',
  market: 'Pazar', caravanTab: 'Kervan', notebook: 'Defter', setOut: 'Yola çık', toMarket: 'Şehre dön',
  cheap: 'ucuz', dear: 'pahalı', fair: 'olağan', buy: 'Al', sell: 'Sat', buyAt: 'alış {n}', sellAt: 'satış {n}', avg: 'maliyet {n}', before: '{town} {n}', onFoot: 'Deve kalmadı: yaya gidiyorsun, adamların 3 yük taşıyabilir. Deve alırsan yola onunla devam edersin.', heat: 'Sıcak bastırırsa {n} erzak daha gidebilir.', delay: 'Yol {n} güne kadar uzayabilir.', lodging: 'Varışta konaklama ve yem: {n} akçe.', noRoom: 'yüklerde yer yok', rumourHigh: 'söylenti',
  supplies: 'Erzak ve su', suppliesHint: 'Bir çıkın kervana bir gün yeter. Tanesi {n} akçe.', fill: '{n} yap',
  camel: 'Develer', camelHint: 'Her biri 4 yük taşır. Alış {a}, satış {b}.', guards: 'Muhafızlar', guardHint: 'Tutmak {a}, her şehirde ücret {b}. Eşkıyayla aranda onlar durur.',
  rest: 'Bir gün dinlen', restHint: '{n} akçe, bir gün. Moral yükselir.', rested: 'Burada dinlendin.',
  hire: '{n} akçeye yanına al', forHire: 'İş arıyor', company: 'Yol arkadaşların', noCompany: 'Henüz yol arkadaşın yok.', full: 'Yanında yer kalmadı.',
  rumours: 'Yolcular ne diyor', noRumours: 'Henüz söylenti yok.', rumour: '“{town} şehrinde {good} iki katı ediyormuş.”', heard: '{town} şehrinde duyuldu', known: 'İlerideki pazarlar', makes: 'Satar', wants: 'Arar',
  map: 'Gelinen yol',
  whichRoad: 'Hangi yoldan?', desert: 'Çöl yolu', valley: 'Irmak vadisi', pass: 'Dağ geçidi', days: '{n} gün', needs: '{n} erzak ister', snow: 'kar beklenir', go: 'Bu yoldan git', goHungry: 'Yine de aç yola çık', lacking: '{n} erzak eksik: yolda aç kalırsınız.', topUp: '{n} erzak al ({m} akçe)',
  finish: 'Yolculuğu burada bitir', finale: 'Çang\'an! Dilediğini sat, sonra defteri kapat.',
  onRoad: '{town} yolunda', hurry: 'Hemen var', dayN: '{n}. gün',
  continue: 'Devam', sure: 'kesin', likely: 'şansın yüksek', even: 'yarı yarıya', risky: 'riskli', needGuard: 'muhafız gerekir', cannot: 'buna gücün yetmiyor',
  sacks: '{n} erzak', silverN: '{n} akçe', daysN: '{n} gün', camelN: '{n} deve', moraleN: '{n} moral', guardN: '{n} muhafız', taleN: '+{n} hikâye', loadsN: '{n} yük', goodN: '{n} {good}', nothing: 'Değişen bir şey yok.',
  arrived: 'Kervan Çang\'an\'a vardı', season: 'Mevsim yolda kapandı', thirst: 'Susuzluk kervanı dağıttı', camelsEnd: 'Ne deve kaldı ne erzak', moraleEnd: 'Adamların geri döndü',
  inTown: 'Yolculuk {town} önünde, {n}. günde bitti.', score: 'Yolculuğun değeri', sGold: 'Akçe', sGoods: 'Mal ve develer', sDays: 'Artan günler', sTales: 'Anlatacak hikâyeler', sShare: 'Dağılıştan sonra kalan', towns: '{n} şehir',
  record: 'Şimdiye kadarki en iyi yolculuğun!', bestTrade: 'En kârlı alışverişin: {town} pazarında {n} yük {good} sattın, {p} akçe kâr ettin.', noTrade: 'Övünecek bir alışverişin olmadı.',
  moments: 'Anlatacakların', quiet: 'Sakin bir yoldu; bunda da bir kusur yok.', again: 'Yeni yolculuk', submit: 'Skoru kaydet', submitted: 'Gönderildi', practiceNote: 'Alıştırma: skor tablosuna yazılmaz.',
  tipMarket: 'Burada {good} ucuz, {town} ise onu arıyor. + ile yükle, sonra yola çık.', tipRoad: 'Ayrılmadan önce her yolun kaç erzak istediğine bak.', tipEvent: 'Her seçimin bedeli üstünde yazar. Şans, muhafızlı ve neşeli kervanı kayırır.', tipSell: 'Fiyatı “pahalı” görünen yerde sat. Taşıdığın malın maliyeti yanında yazar.',
  unsupported: 'Bu tarayıcı oyunu çizemiyor.', crashed: 'Bir şeyler ters gitti. Sayfayı yenile: yolculuğun saklı.',
};

export const UI: Record<Lang, Dict> = { en, tr };
export type Key = keyof Dict;

export const TOWN_NAMES: Record<Lang, readonly string[]> = {
  en: ['Trabzon', 'Erzurum', 'Tiflis', 'Tabriz', 'Hamadan', 'Rey', 'Nishapur', 'Merv', 'Herat', 'Bukhara', 'Samarkand', 'Kashgar', 'Yarkand', 'Turfan', 'Hotan', 'Dunhuang', 'Chang\'an'],
  tr: ['Trabzon', 'Erzurum', 'Tiflis', 'Tebriz', 'Hemedan', 'Rey', 'Nişabur', 'Merv', 'Herat', 'Buhara', 'Semerkant', 'Kaşgar', 'Yarkent', 'Turfan', 'Hotan', 'Dunhuang', 'Çang\'an'],
};
export const TOWN_LINES: Record<Lang, readonly string[]> = {
  en: ['Ships, rain and the smell of tar: the road begins.', 'Twin minarets under snowy shoulders.', 'Wooden balconies lean over a green river.', 'A blue gateway and a bazaar without end.', 'A stone lion guards the terraced gardens.',
    'Potters\' smoke around a tall brick tower.', 'Turquoise from the hills, roses by the pool.', 'A great dome rises out of the oasis.', 'Five slender towers watch the valley.', 'One minaret so tall that travellers steer by it.',
    'Domes ribbed like melons, bluer than the sky.', 'Every tongue of the road meets in this market.', 'Poplars, pomegranates and cool water channels.', 'Red hills that seem to burn, and green vine shade.', 'White jade in the river, silk on every frame.',
    'Painted caves, singing sand, a lake like a new moon.', 'The great gate of the east, at last.'],
  tr: ['Gemiler, yağmur ve katran kokusu: yol buradan başlar.', 'Karlı omuzların altında çifte minare.', 'Yeşil bir ırmağa sarkan ahşap balkonlar.', 'Mavi bir taçkapı, ucu görünmeyen bir çarşı.', 'Taş aslan, setli bahçeleri bekler.',
    'Yüksek tuğla kulenin çevresinde çömlekçi dumanı.', 'Dağından firuze, havuz başında gül.', 'Vahadan göğe yükselen koca bir kubbe.', 'Vadiyi gözleyen beş ince minare.', 'Öyle uzun bir minare ki yolcular ona bakıp yön bulur.',
    'Kavun gibi dilimli, gökten mavi kubbeler.', 'Yolun bütün dilleri bu pazarda buluşur.', 'Kavaklar, narlar, serin arklar.', 'Yanar gibi kızıl dağlar, serin asma gölgesi.', 'Irmağında ak yeşim, her tezgâhında ipek.',
    'Boyalı mağaralar, türkü söyleyen kum, hilal gibi bir göl.', 'Doğunun büyük kapısı, nihayet.'],
};
export const GOOD_NAMES: Record<Lang, readonly string[]> = {
  en: ['Silk', 'Spice', 'Tea', 'Porcelain', 'Glass', 'Carpets', 'Harness', 'Lapis'],
  tr: ['İpek', 'Baharat', 'Çay', 'Porselen', 'Cam', 'Halı', 'Koşum', 'Lacivert taşı'],
};
/** Lower-case forms for the middle of a sentence. */
export const GOOD_LOWER: Record<Lang, readonly string[]> = {
  en: ['silk', 'spice', 'tea', 'porcelain', 'glass', 'carpets', 'harness', 'lapis'],
  tr: ['ipek', 'baharat', 'çay', 'porselen', 'cam', 'halı', 'koşum takımı', 'lacivert taşı'],
};
export const COMPANION_TEXT: Record<Lang, readonly (readonly [string, string])[]> = {
  en: [['Interpreter', 'Better selling prices; smoother talk at gates and inns.'], ['Falconer', 'Hunts on the way: every road needs 3 fewer supplies.'], ['Healer', 'Saves the sick and the lame; rest does more good.'], ['Storyteller', 'Spirits rise at every town; settles quarrels.'], ['Scout', 'Better odds in storms, snow and ambushes.']],
  tr: [['Tercüman', 'Daha iyi satış fiyatı; kapılarda ve hanlarda tatlı dil.'], ['Doğancı', 'Yolda avlanır: her yol 3 erzak daha az ister.'], ['Hekim', 'Hastayı, topalı kurtarır; dinlenmek daha iyi gelir.'], ['Meddah', 'Her şehirde moral yükselir; kavgaları yatıştırır.'], ['Kılavuz', 'Fırtınada, karda ve pusuda şansın artar.']],
};
