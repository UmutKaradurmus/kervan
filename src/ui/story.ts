/** Every sentence of the road, both languages side by side. The rules are in core/events.ts. */

/** [what you can do, how it went well, how it went badly] */
export type Option = readonly [label: string, ok: string, no?: string];
export type Tale = readonly [title: string, body: string, options: readonly Option[]];

export const STORY: Readonly<Record<string, { en: Tale; tr: Tale }>> = {
  hurtMerchant: {
    en: ['A man by the roadside', 'A merchant sits against a stone, his leg bound in a torn sash. His mules are gone, and so are his friends.', [
      ['Tend him and carry him to the next village', 'He gives his name, Davud, and grips your hand. "I have a long memory," he says.'],
      ['Leave him water and ride on', 'Your drivers say little for the rest of the day.'],
    ]],
    tr: ['Yol kenarında bir adam', 'Bir tüccar sırtını taşa vermiş oturuyor; bacağını yırtık kuşağıyla sarmış. Katırları da yoldaşları da gitmiş.', [
      ['Yarasını sar, en yakın köye götür', 'Adının Davud olduğunu söyleyip elini sıkıyor: "Ben iyiliği unutmam."'],
      ['Yanına su bırakıp yoluna devam et', 'Deveciler akşama kadar pek konuşmuyor.'],
    ]],
  },
  merchantReturns: {
    en: ['An old debt', '"You!" A well-dressed merchant hurries across the caravanserai. It is Davud, walking without a limp and clearly doing well.', [
      ['Accept a purse for your trouble', '"It is less than a leg is worth," he says, and will not take it back.'],
      ['Ask for a good camel instead', 'He leads out his finest, saddled and fed.'],
    ]],
    tr: ['Eski bir borç', '"Sen!" İyi giyimli bir tüccar kervansarayın avlusunu koşar adım geçiyor. Davud bu; topallamıyor, işleri de belli ki yolunda.', [
      ['Uzattığı keseyi kabul et', '"Bir bacağın değeri bundan fazladır," diyor ve keseyi geri almıyor.'],
      ['Onun yerine iyi bir deve iste', 'En güzel devesini semeri ve yemiyle getiriyor.'],
    ]],
  },
  letter: {
    en: ['A letter for grandmother', 'A boy runs beside your lead camel holding a folded letter. His grandmother lives "far to the east, by a blue door".', [
      ['Tuck it into your sash', 'He waves until you are a speck on the road.'],
      ['Tell him you cannot promise', 'He nods and waits for the next caravan.'],
    ]],
    tr: ['Nineye mektup', 'Bir çocuk öndeki devenin yanında koşuyor, elinde katlanmış bir mektup. Ninesi "uzak doğuda, mavi kapılı evde" oturuyormuş.', [
      ['Mektubu kuşağına yerleştir', 'Sen yolda bir nokta olana kadar el sallıyor.'],
      ['Söz veremeyeceğini söyle', 'Başını sallayıp bir sonraki kervanı beklemeye koyuluyor.'],
    ]],
  },
  letterHome: {
    en: ['The blue door', 'At the edge of a village you pass a door painted a bright, stubborn blue. The letter is still in your sash.', [
      ['Stop and knock', 'The old woman reads it twice, then fills your sacks with dried fruit and presses her savings on you for the road.'],
      ['There is no time', 'You tell yourself someone else will carry it. You are carrying it still.'],
    ]],
    tr: ['Mavi kapı', 'Bir köyün ucunda, inadına parlak maviye boyanmış bir kapının önünden geçiyorsun. Mektup hâlâ kuşağında.', [
      ['Dur ve kapıyı çal', 'Yaşlı kadın mektubu iki kez okuyor; sonra çuvallarını kuru meyveyle dolduruyor, yol harçlığını da eline sıkıştırıyor.'],
      ['Vakit yok, yürü', 'Başkası götürür diyorsun içinden. Mektup hâlâ sende.'],
    ]],
  },
  dog: {
    en: ['A follower with four feet', 'A lean yellow dog has trotted behind the last camel since morning, pretending not to look at your bread.', [
      ['Share your supper with it', 'It eats, circles twice and lies down by the packs as though it has always been there.'],
      ['Shoo it away', 'It sits in the road and watches you go.'],
    ]],
    tr: ['Dört ayaklı yolcu', 'Sıska, sarı bir köpek sabahtan beri son devenin peşinde; ekmeğine bakmıyormuş gibi yapıyor.', [
      ['Akşam ekmeğini onunla paylaş', 'Yiyor, iki tur dönüyor ve sanki hep oradaymış gibi yüklerin yanına kıvrılıyor.'],
      ['Kov gitsin', 'Yolun ortasına oturup arkandan bakıyor.'],
    ]],
  },
  dogBarks: {
    en: ['Barking in the dark', 'Deep in the night the yellow dog stands stiff and barks at the empty hillside.', [
      ['Trust the dog: wake everyone', 'Torches flare and shadows scatter, dropping a purse as they run. The dog gets the first breakfast.'],
      ['Hush it and go back to sleep', 'Nothing comes of it. Perhaps it was a fox.', 'By morning two loads and a purse have walked away.'],
    ]],
    tr: ['Karanlıkta havlama', 'Gecenin bir yarısı sarı köpek dimdik durmuş, bomboş yamaca havlıyor.', [
      ['Köpeğe güven, herkesi uyandır', 'Meşaleler yanıyor, gölgeler kaçışırken bir kese düşürüyor. İlk kahvaltı köpeğin.'],
      ['Sustur ve uykuna dön', 'Bir şey çıkmıyor. Tilkiymiş belki.', 'Sabaha iki yük ile bir kese yürüyüp gitmiş.'],
    ]],
  },
  youngRider: {
    en: ['The rider in the gully', 'A young horseman lies dazed below the road. His saddlecloth bears the mark the hill raiders wear.', [
      ['Bind his head and share your water', 'When he can ride, he touches his forehead to you and disappears into the hills.'],
      ['Leave him to his own people', 'You walk on, looking over your shoulder.'],
    ]],
    tr: ['Dere yatağındaki atlı', 'Genç bir süvari yolun aşağısında sersemlemiş yatıyor. Eyer örtüsünde dağ akıncılarının damgası var.', [
      ['Başını sar, suyunu paylaş', 'Ata binecek hale gelince elini alnına götürüp tepelerde kayboluyor.'],
      ['Kendi adamlarına bırak', 'Omzunun üstünden bakarak yürüyorsun.'],
    ]],
  },
  riderFather: {
    en: ['Horsemen on the ridge', 'Thirty riders come down the slope. Their grey-bearded chief studies you, then smiles. His son has told him about you.', [
      ['Accept an escort', 'One of his best archers joins your company and will not hear of wages beyond the usual.'],
      ['Accept a gift of silver', 'He drops a heavy pouch into your lap and wheels away.'],
    ]],
    tr: ['Sırttaki atlılar', 'Otuz atlı yamaçtan iniyor. Ak sakallı reisleri seni uzun uzun süzüp gülümsüyor: oğlu anlatmış.', [
      ['Muhafız teklifini kabul et', 'En iyi okçularından biri kervanına katılıyor; herkes kadar ücret yeter diyor.'],
      ['Gümüş armağanını al', 'Kucağına ağır bir kese bırakıp atını döndürüyor.'],
    ]],
  },
  astronomer: {
    en: ['The man who reads the sky', 'An old astronomer with a brass astrolabe asks to walk with you for a few nights. He eats little, he says.', [
      ['Make room by the fire', 'Night after night he names the stars for your drivers and draws a small chart on your saddle leather.'],
      ['Wish him well', 'He bows and returns to his instruments.'],
    ]],
    tr: ['Göğü okuyan adam', 'Pirinç usturlaplı yaşlı bir müneccim birkaç gece sizinle yürümek istiyor. Az yediğini de ekliyor.', [
      ['Ateşin başında yer aç', 'Geceler boyu devecilere yıldızların adını öğretiyor, semerinin derisine küçük bir harita çiziyor.'],
      ['Yolu açık olsun de', 'Selam verip aletlerinin başına dönüyor.'],
    ]],
  },
  starRoad: {
    en: ['The line on the saddle', 'The astronomer\'s scratches show a star that rises over a track no map of yours has.', [
      ['March by night and follow the star', 'You come down ahead of every caravan that left with you.', 'Clouds hide the star and you lose a day finding the road again.'],
      ['Keep to the road you know', 'The stars are pretty tonight, and the road is certain.'],
    ]],
    tr: ['Semerdeki çizgi', 'Müneccimin çizikleri, hiçbir haritanda olmayan bir patikanın üstünden doğan yıldızı gösteriyor.', [
      ['Gece yürü, yıldızı izle', 'Seninle yola çıkan bütün kervanlardan önce düzlüğe iniyorsun.', 'Bulutlar yıldızı örtüyor; yolu yeniden bulmak bir gününü alıyor.'],
      ['Bildiğin yoldan şaşma', 'Yıldızlar bu gece güzel, yol da belli.'],
    ]],
  },
  musician: {
    en: ['A broken string', 'An oud player sits by a milestone with a snapped string and empty pockets. He wants to reach the great bazaars.', [
      ['Lend him the price of the journey', '"I will pay it back in a way you can hear," he promises.'],
      ['Buy him a string and ask for a song', 'He plays until the camels stop chewing to listen.'],
      ['Walk on', 'The road is full of hard luck stories.'],
    ]],
    tr: ['Kopuk tel', 'Bir udî mil taşının dibinde oturuyor: teli kopmuş, cebi boş. Büyük çarşılara varmak istiyor.', [
      ['Yol parasını borç ver', '"Borcumu kulağınla duyacağın gibi öderim," diye söz veriyor.'],
      ['Bir tel al, karşılığında bir ezgi iste', 'O çalarken develer geviş getirmeyi bırakıp dinliyor.'],
      ['Yürü geç', 'Yol, talihsizlik hikâyesiyle dolu.'],
    ]],
  },
  musicianReturns: {
    en: ['Music in the courtyard', 'A crowd fills the caravanserai. In the middle sits your oud player, now famous, and he has seen you come in.', [
      ['Sit down and listen', 'He sings of a generous caravan master, then empties the collection bowl into your hands.'],
      ['Invite him to your own fire tonight', 'He plays for your people alone until the stars fade. Nobody will admit to weeping.'],
    ]],
    tr: ['Avluda ezgi', 'Kervansaray avlusu tıklım tıklım. Ortada senin udî oturuyor; artık ünlü olmuş, içeri girdiğini de gördü.', [
      ['Otur ve dinle', 'Eli açık bir kervanbaşını anlatan bir türkü söylüyor, sonra toplanan paraları avucuna boşaltıyor.'],
      ['Bu akşam kendi ateşinin başına çağır', 'Yıldızlar solana kadar yalnız senin adamlarına çalıyor. Ağladığını kimse kabul etmiyor.'],
    ]],
  },
  falconChick: {
    en: ['Fallen from the cliff', 'A falcon chick, all beak and fluff, complains from a ledge beside the path.', [
      ['Feed it and give it a basket', 'It bites you, then eats from your fingers. A good sign.'],
      ['Leave nature to itself', 'Its mother is surely near.'],
    ]],
    tr: ['Kayadan düşen yavru', 'Patikanın yanındaki çıkıntıda gagasıyla tüyünden ibaret bir şahin yavrusu söyleniyor.', [
      ['Besle, bir sepete yerleştir', 'Önce ısırıyor, sonra parmağından yiyor. İyiye işaret.'],
      ['Tabiatın işine karışma', 'Annesi yakındadır elbet.'],
    ]],
  },
  falconGrown: {
    en: ['First hunt', 'The falcon has grown sleek and restless. This morning she sits on your glove watching the partridges.', [
      ['Let her hunt', 'She fills the cooking pots for days, and always comes back.'],
      ['Sell her to a passing falconer', 'A fine price. The camp is quiet that evening.'],
    ]],
    tr: ['İlk av', 'Şahin serpildi, yerinde duramıyor. Bu sabah eldivenine konmuş, keklikleri izliyor.', [
      ['Bırak avlansın', 'Günlerce yetecek av getiriyor, her seferinde de geri dönüyor.'],
      ['Geçen bir doğancıya sat', 'İyi para. O akşam konak sessiz geçiyor.'],
    ]],
  },
  bandits: {
    en: ['Raiders at the narrows', 'Masked riders block the way where the rocks close in. Their leader holds out an open hand.', [
      ['Pay the toll', 'He weighs the coins, nods, and lets you through.'],
      ['Stand your ground', 'Your people hold firm; the raiders flee and leave a saddlebag behind.', 'It goes badly. They take coin and bales, and leave you bruised.'],
      ['Turn and run for the side valley', 'You lose them among the rocks, at the cost of a day.', 'A camel stumbles and you have to leave it to them.'],
    ]],
    tr: ['Boğazda eşkıya', 'Kayaların sıkıştığı yerde yüzü örtülü atlılar yolu kesmiş. Başları avucunu açıp bekliyor.', [
      ['Haracı öde', 'Akçeleri tartıp başını sallıyor, yol açılıyor.'],
      ['Karşı koy', 'Adamların sıkı duruyor; eşkıya bir heybe bırakıp kaçıyor.', 'İş kötü gidiyor. Akçeni ve denklerini alıyorlar, geriye bere içinde bir kervan kalıyor.'],
      ['Yan vadiye sapıp kaç', 'Kayaların arasında izini kaybettiriyorsun; bir günün gidiyor.', 'Develerden biri tökezliyor, onu geride bırakmak zorundasın.'],
    ]],
  },
  nightThieves: {
    en: ['Footsteps round the camp', 'Someone has been circling the camp since dusk, just beyond the light.', [
      ['Sit up all night yourself', 'Dawn comes, and nothing is missing but your sleep.'],
      ['Post your guards', 'One shout from your guard and the footsteps are gone for good.'],
      ['Sleep and trust to luck', 'A quiet night after all.', 'You wake to slashed cords and lighter packs.'],
    ]],
    tr: ['Konağın çevresinde ayak sesleri', 'Akşamdan beri biri, ateşin ışığının hemen dışında konağın çevresinde dolanıyor.', [
      ['Sabaha kadar kendin bekle', 'Gün doğuyor; uykundan başka eksik yok.'],
      ['Muhafızlarını nöbete dik', 'Muhafızın bir kez bağırıyor, ayak sesleri bir daha duyulmuyor.'],
      ['Şansına güvenip uyu', 'Sakin bir gece geçiyor.', 'Uyandığında ipler kesilmiş, yükler hafiflemiş.'],
    ]],
  },
  wolves: {
    en: ['Eyes in the snowlight', 'A pack has followed you down from the pass and the camels will not settle.', [
      ['Build up the fire and beat the drums', 'The wolves think better of it.', 'In the confusion one camel breaks loose and is lost.'],
      ['Throw them your dried meat', 'They take it and leave you be.'],
    ]],
    tr: ['Kar ışığında gözler', 'Bir kurt sürüsü geçitten beri peşinde; develer yerinde durmuyor.', [
      ['Ateşi harla, defleri çal', 'Kurtlar vazgeçiyor.', 'Kargaşada bir deve ipini koparıp kayboluyor.'],
      ['Kurutulmuş etleri önlerine at', 'Alıp seni rahat bırakıyorlar.'],
    ]],
  },
  sandstorm: {
    en: ['The brown wall', 'The eastern sky turns the colour of old brick, and it is coming towards you.', [
      ['Couch the camels and wait it out', 'Two days under felt and you are all still there.'],
      ['Push on with your scarves tied', 'You walk out of the far side of it, grinning through the grit.', 'You lose your bearings, a camel and much of your water.'],
      ['Make for the ruined tower', 'Its walls hold. You sing to pass the night.', 'The wall gives way in the night and buries part of the load.'],
    ]],
    tr: ['Kahverengi duvar', 'Doğu göğü eski tuğla rengine döndü; üstüne üstüne geliyor.', [
      ['Develeri çökert, dinmesini bekle', 'Keçenin altında iki gün; herkes yerli yerinde.'],
      ['Yüzünü sarıp yürü', 'Fırtınanın öbür yanından dişlerinde kumla gülerek çıkıyorsun.', 'Yönünü şaşırıyorsun; bir deven ve suyunun çoğu gidiyor.'],
      ['Yıkık kuleye sığın', 'Duvarlar dayanıyor. Geceyi türkü söyleyerek geçiriyorsunuz.', 'Duvar gece çöküyor, yükün bir kısmı altında kalıyor.'],
    ]],
  },
  mirage: {
    en: ['Water on the horizon', 'A silver lake shimmers south of the track, with palms. No one has mentioned a lake.', [
      ['Go and fill the skins', 'It is real: a hidden spring, sweet and cold.', 'The lake walks away from you all afternoon.'],
      ['Keep to the track', 'The lake fades. Your drivers look back at it for a long time.'],
    ]],
    tr: ['Ufukta su', 'Patikanın güneyinde gümüş bir göl parlıyor, hurmaları da var. Burada göl olduğunu kimse söylemedi.', [
      ['Git, tulumları doldur', 'Gerçekmiş: gizli bir pınar, tatlı ve buz gibi.', 'Göl öğleden sonra boyunca senden kaçıyor.'],
      ['Yoldan ayrılma', 'Göl siliniyor. Deveciler uzun süre arkaya bakıyor.'],
    ]],
  },
  snow: {
    en: ['Snow on the pass', 'Fat flakes fill the saddle of the mountain and the path is already a guess.', [
      ['Camp until it clears', 'Three white days, then a sky like new tile.'],
      ['Break through before it deepens', 'You cross while the drifts are still knee high.', 'The drifts close in. One camel does not come out.'],
      ['Hire a man who knows the sheep tracks', 'He leads you round by a ledge you would never have seen.'],
    ]],
    tr: ['Geçitte kar', 'Dağın beline lapa lapa kar yağıyor; patikayı artık ancak tahmin edebiliyorsun.', [
      ['Hava açana kadar konakla', 'Üç beyaz gün, ardından yeni sırlanmış çini gibi bir gök.'],
      ['Kar derinleşmeden aş', 'Kürtünler henüz diz boyuyken öte yana geçiyorsun.', 'Kar bastırıyor. Develerden biri geride kalıyor.'],
      ['Koyun yollarını bilen birini tut', 'Hiç göremeyeceğin bir kaya sekisinden dolaştırıyor.'],
    ]],
  },
  rockfall: {
    en: ['The mountain has moved', 'A tumble of rock and earth lies across the path, still settling.', [
      ['Clear a way by hand', 'Backs ache and tempers shorten, but the camels squeeze through.'],
      ['Go back and take the long way', 'Three days lost, and not a scratch on anyone.'],
    ]],
    tr: ['Dağ yerinden oynamış', 'Yolun üstünde hâlâ oturmakta olan bir taş toprak yığını var.', [
      ['Elle geçit aç', 'Beller ağrıyor, sinirler geriliyor ama develer sığıp geçiyor.'],
      ['Geri dön, uzun yolu tut', 'Üç gün gidiyor, kimsenin burnu bile kanamıyor.'],
    ]],
  },
  flood: {
    en: ['The river is up', 'Snowmelt has turned the ford into a brown, hurrying river.', [
      ['Wait for the water to fall', 'You mend harness on the bank for three days.'],
      ['Hire the raftsmen', 'Skins and poles, much shouting, and you are across.'],
      ['Ford it anyway', 'The camels grumble and wade. All dry enough.', 'The current snatches bales off their backs.'],
    ]],
    tr: ['Irmak kabarmış', 'Eriyen kar geçit yerini bulanık, telaşlı bir ırmağa çevirmiş.', [
      ['Suyun çekilmesini bekle', 'Üç gün kıyıda koşum onarıyorsun.'],
      ['Salcıları tut', 'Tulumlu sallar, sırıklar, bol bağırış; karşıdasın.'],
      ['Yine de geç', 'Develer söylene söylene suyu aşıyor. Yükler kuru sayılır.', 'Akıntı denkleri sırtlarından söküp götürüyor.'],
    ]],
  },
  oldBridge: {
    en: ['An old bridge', 'One brick arch spans the gorge. The keeper says it has stood for three hundred years, which is what worries you.', [
      ['Pay the keeper to lead them over singly', 'Slow and safe.'],
      ['Cross all together', 'The old arch holds, and your drivers cheer.', 'A parapet gives way and takes some of the load with it.'],
    ]],
    tr: ['Eski köprü', 'Vadinin üstünde tek gözlü bir tuğla kemer. Bekçisi üç yüz yıllık olduğunu söylüyor; seni kaygılandıran da bu.', [
      ['Bekçiye para ver, develeri tek tek geçirsin', 'Ağır ağır, sağ salim.'],
      ['Hep birden geçin', 'Koca kemer dayanıyor, deveciler nara atıyor.', 'Korkuluk çöküyor, yükün bir kısmı da onunla gidiyor.'],
    ]],
  },
  sickness: {
    en: ['Fever in the camp', 'Three of your people shiver under their cloaks and cannot keep bread down.', [
      ['Rest until they are well', 'Three days of broth and patience. All three get up again.'],
      ['Load them on camels and keep going', 'The fever breaks on the road.', 'They grow worse, and the others grow frightened.'],
    ]],
    tr: ['Konakta ateşli hastalık', 'Üç yoldaşın abalarının altında titriyor, ekmeği bile midesinde tutamıyor.', [
      ['İyileşene kadar konakla', 'Üç gün çorba ve sabır. Üçü de ayağa kalkıyor.'],
      ['Develere bindirip yola devam et', 'Ateş yolda düşüyor.', 'Hastalar ağırlaşıyor, ötekileri de korku sarıyor.'],
    ]],
  },
  lameCamel: {
    en: ['A camel goes lame', 'Old Saffron, your steadiest animal, will not put weight on her near foreleg.', [
      ['Rest two days', 'She decides she is well again and complains as usual.'],
      ['Bind the foot and go on', 'The poultice does its work.', 'She lies down on the road and will not rise.'],
      ['Sell her to a farmer', 'He promises her an easy life by his mill.'],
    ]],
    tr: ['Aksayan deve', 'En uysal deven Safran sağ ön ayağının üstüne basmıyor.', [
      ['İki gün dinlendir', 'İyileştiğine karar verip her zamanki gibi söylenmeye başlıyor.'],
      ['Ayağını sar, yola devam', 'Yakı işe yarıyor.', 'Yolun ortasına çöküyor, bir daha kalkmıyor.'],
      ['Bir çiftçiye sat', 'Değirmeninin yanında rahat ettireceğine söz veriyor.'],
    ]],
  },
  toll: {
    en: ['The customs post', 'An official with a long ledger finds your bales very interesting and the law very complicated.', [
      ['Pay what he asks', 'The ledger closes with a satisfied thump.'],
      ['Argue the tariff', 'You quote his own rules back at him. He waves you through, a little impressed.', 'He finds a second rule, and a third. It costs you coin and a day.'],
      ['Wait for his superior', 'Three days of tea on a bench, and no fee at all.'],
    ]],
    tr: ['Gümrük kapısı', 'Elinde upuzun bir defterle bir memur, denklerini pek ilginç, kanunu da pek karışık buluyor.', [
      ['İstediğini öde', 'Defter memnun bir gümlemeyle kapanıyor.'],
      ['Tarifeye itiraz et', 'Kendi kuralını ona okuyorsun. Biraz da etkilenmiş halde yol veriyor.', 'Bir kural daha buluyor, sonra bir tane daha. Hem akçen hem bir günün gidiyor.'],
      ['Amirini bekle', 'Sedirde üç gün çay; harç da yok.'],
    ]],
  },
  pilgrims: {
    en: ['Pilgrims with empty jars', 'A band of pilgrims on foot asks whether you can spare a little water and bread.', [
      ['Give freely', 'They bless the camels one by one. Your people walk taller.'],
      ['Sell at a fair price', 'They pay without complaint. Someone in your company mutters.'],
      ['You have none to spare', 'They wish you a safe road all the same.'],
    ]],
    tr: ['Testileri boş yolcular', 'Yaya bir ziyaretçi kafilesi, biraz su ve ekmek ayırıp ayıramayacağını soruyor.', [
      ['Gönülden ver', 'Develeri tek tek dualıyorlar. Adamlarının sırtı dikleşiyor.'],
      ['Makul bir fiyata sat', 'Ses etmeden ödüyorlar. Kervandan biri homurdanıyor.'],
      ['Ayıracak bir şeyin yok', 'Yine de yolun açık olsun diyorlar.'],
    ]],
  },
  potter: {
    en: ['A wheel off the cart', 'A potter stands among straw and crates, his cart tipped in the ditch, miraculously with little broken.', [
      ['Help him fit the wheel', 'He will not let you leave without two crates of his best porcelain.'],
      ['Buy his wares where they lie', 'Three crates, cheaply, and he walks home light.'],
      ['Ride past', 'He is still looking for the linchpin.'],
    ]],
    tr: ['Tekeri çıkan araba', 'Bir çömlekçi saman ve sandıkların ortasında dikiliyor; arabası hendeğe devrilmiş ama mucize eseri pek az şey kırılmış.', [
      ['Tekeri takmasına yardım et', 'En iyi porselenlerinden iki sandık vermeden seni bırakmıyor.'],
      ['Mallarını oracıkta satın al', 'Ucuza üç sandık; o da evine yüksüz dönüyor.'],
      ['Geçip git', 'Hâlâ dingil çivisini arıyor.'],
    ]],
  },
  silkOffer: {
    en: ['Silk, very cheap', 'A trader in a hurry offers three bales of silk for far less than they should cost.', [
      ['Buy them', 'You unroll them in the sun: the real thing, every fold.', 'Below the top layer it is dyed cotton.'],
      ['Decline politely', 'He shrugs and looks for someone else.'],
    ]],
    tr: ['Kelepir ipek', 'Acelesi olan bir satıcı üç denk ipeği değerinin çok altında öneriyor.', [
      ['Satın al', 'Güneşte açıp bakıyorsun: her katı halis ipek.', 'Üst katın altı boyalı pamuk çıkıyor.'],
      ['Kibarca geri çevir', 'Omuz silkip başka müşteri arıyor.'],
    ]],
  },
  rival: {
    en: ['Another caravan', 'A rival caravan master draws alongside. "Only one of us reaches the next market first," she says, smiling.', [
      ['Race her', 'You are in the bazaar a day early and sell to eager buyers.', 'You wear out your people and arrive second.'],
      ['Travel together', 'Slower, but the evenings are full of news and laughter.'],
      ['Let her go ahead', 'Her dust hangs in the air for hours.'],
    ]],
    tr: ['Rakip kervan', 'Başka bir kervanbaşı yanına yanaşıyor. "Bir sonraki çarşıya önce ikimizden biri varacak," diyor gülerek.', [
      ['Yarışa gir', 'Çarşıya bir gün erken iniyorsun; alıcılar hevesli.', 'Adamların tükeniyor, üstelik ikinci geliyorsun.'],
      ['Birlikte yürüyün', 'Daha yavaş, ama akşamlar haber ve kahkaha dolu.'],
      ['Bırak önden gitsin', 'Tozu saatlerce havada asılı kalıyor.'],
    ]],
  },
  lostChild: {
    en: ['A small traveller', 'A little girl is sitting on a milestone with a lamb. Her family\'s tents are somewhere over the hills.', [
      ['Find her family', 'Two days of asking. Her mother weeps, her father presses silver on you.'],
      ['Pay a shepherd to take her home', 'He is a kind man. Still, you keep wondering.'],
    ]],
    tr: ['Küçük yolcu', 'Küçük bir kız, kuzusuyla mil taşının üstünde oturuyor. Ailesinin çadırları tepelerin ardında bir yerde.', [
      ['Ailesini ara', 'İki gün sora sora. Annesi ağlıyor, babası avucuna gümüş sıkıştırıyor.'],
      ['Bir çobana para ver, evine götürsün', 'İyi bir adam. Yine de aklın kızda kalıyor.'],
    ]],
  },
  envoy: {
    en: ['Under a yellow banner', 'An envoy bound for a neighbouring court asks you to travel his way for a while: bandits respect numbers.', [
      ['Escort him', 'At parting he pays in good silver and writes your name in his report.'],
      ['Excuse yourself', 'He understands. Merchants have their own calendar.'],
    ]],
    tr: ['Sarı sancağın altında', 'Komşu bir saraya giden bir elçi, bir süre onun yolundan yürümeni rica ediyor: eşkıya kalabalıktan çekinirmiş.', [
      ['Elçiye eşlik et', 'Ayrılırken halis gümüş veriyor, adını da raporuna yazıyor.'],
      ['Affını iste', 'Anlayışla karşılıyor. Tüccarın takvimi başkadır.'],
    ]],
  },
  riddle: {
    en: ['The riddle of the innkeeper', '"What travels all day, never leaves home and feeds a family?" There is silver for whoever answers.', [
      ['Try your answer', '"A mill wheel!" The courtyard roars and the silver is yours.', 'Your answer is very clever and quite wrong. You pay for the round of tea.'],
      ['Smile and drink your tea', 'Someone else will have to be clever tonight.'],
    ]],
    tr: ['Hancının bilmecesi', '"Bütün gün döner durur, evinden çıkmaz, bir haneyi doyurur. Nedir?" Bilene gümüş var.', [
      ['Cevabını söyle', '"Değirmen taşı!" Avlu gürlüyor, gümüş senin.', 'Cevabın pek zekice ve büsbütün yanlış. Çaylar senden.'],
      ['Gülümse, çayını iç', 'Bu akşam da başkası zeki olsun.'],
    ]],
  },
  moths: {
    en: ['Moths in the carpets', 'A driver shakes out a carpet and something small and pale flutters up.', [
      ['Unroll and air every one', 'A day of beating carpets. They are sound.'],
      ['Leave them rolled', 'It was only the one moth.', 'By the next town two carpets are lace.'],
    ]],
    tr: ['Halılarda güve', 'Bir deveci halıyı silkince küçük, soluk bir şey havalanıyor.', [
      ['Hepsini açıp havalandır', 'Bir gün halı dövmek. Hepsi sağlam.'],
      ['Dürülü kalsın', 'Tek güveymiş.', 'Sonraki şehre varana kadar iki halı dantele dönmüş.'],
    ]],
  },
  crackedGlass: {
    en: ['A worrying clink', 'The straw around the glassware has worked loose and every step chimes.', [
      ['Repack it, using the barley sacks as padding', 'The chiming stops. The camels eat a little less well.'],
      ['Walk gently and hope', 'Every piece survives.', 'You unpack mostly beautiful splinters.'],
    ]],
    tr: ['Can sıkıcı bir şıngırtı', 'Camların arasındaki saman gevşemiş; her adımda bir çıngırtı.', [
      ['Arpa çuvallarını dolgu yapıp yeniden sar', 'Şıngırtı kesiliyor. Develerin yemi biraz azalıyor.'],
      ['Yavaş yürü, umut et', 'Tek parça kırılmamış.', 'Açtığında güzelim cam kırıklarıyla karşılaşıyorsun.'],
    ]],
  },
  dampSpice: {
    en: ['Damp sacks', 'Rain has found its way into the spice sacks and they are beginning to smell rather too strongly.', [
      ['Spread it all out to dry', 'For a day the camp smells like a feast.'],
      ['Tie them up and press on', 'The sun does the drying for you.', 'Two sacks turn to mould.'],
    ]],
    tr: ['Islanan çuvallar', 'Yağmur baharat çuvallarına sızmış; koku gereğinden fazla keskinleşmeye başladı.', [
      ['Hepsini serip kurut', 'Konak bir gün boyunca ziyafet gibi kokuyor.'],
      ['Ağızlarını bağla, yürü', 'Güneş işi kendiliğinden hallediyor.', 'İki çuval küfleniyor.'],
    ]],
  },
  quarrel: {
    en: ['Hot words', 'Two drivers are shouting over whose turn it was to fetch water, and others are choosing sides.', [
      ['Sit them down and judge it', 'You find a ruling that lets both keep their pride.', 'Your ruling pleases nobody.'],
      ['Open the good provisions', 'It is hard to stay angry with a mouthful of dried apricots.'],
      ['Let them sort it out', 'They do, loudly, and the camp stays sour.'],
    ]],
    tr: ['Ateşli sözler', 'İki deveci su sırası yüzünden birbirine giriyor; ötekiler de taraf tutmaya başladı.', [
      ['Karşına oturtup hakemlik et', 'İkisinin de gururunu koruyan bir karar buluyorsun.', 'Kararın kimseye yaranmıyor.'],
      ['İyi yiyecekleri ortaya çıkar', 'Ağzında kuru kayısıyla insan uzun süre kızgın kalamıyor.'],
      ['Kendi aralarında çözsünler', 'Çözüyorlar, bağıra çağıra; konağın tadı kaçıyor.'],
    ]],
  },
  campTale: {
    en: ['Around the fire', 'The night is clear and nobody is ready to sleep. They look to you for a story.', [
      ['Tell the one about the king and the gardener', 'You stretch it out with sweet bread until the embers are grey.'],
      ['Send everyone to bed', 'An early night never hurt a caravan.'],
    ]],
    tr: ['Ateşin başında', 'Gece berrak, kimsenin uyuyası yok. Gözler senden bir hikâye bekliyor.', [
      ['Padişahla bahçıvanı anlat', 'Tatlı ekmek eşliğinde, köz külleninceye kadar uzatıyorsun.'],
      ['Herkesi yatmaya gönder', 'Erken uykudan kervana zarar gelmez.'],
    ]],
  },
  eclipse: {
    en: ['The moon goes dark', 'A shadow creeps over the full moon and turns it copper. The drivers begin to murmur.', [
      ['Explain it as best you can', 'Soon they are all watching in wonder, not fear.', 'Your explanation frightens them more than the moon did.'],
      ['Stop and watch until it returns', 'The moon comes back. You will all remember that night.'],
    ]],
    tr: ['Ay tutuluyor', 'Dolunayın üstüne bir gölge yürüyor, ay bakır rengine dönüyor. Deveciler fısıldaşmaya başladı.', [
      ['Dilin döndüğünce anlat', 'Az sonra hepsi korkuyla değil hayranlıkla seyrediyor.', 'Anlattıkların onları aydan çok korkutuyor.'],
      ['Durup ay geri gelene kadar izle', 'Ay yerine dönüyor. O geceyi kimse unutmayacak.'],
    ]],
  },
  cranes: {
    en: ['Cranes over the blossom', 'The almond trees are out and a great ribbon of cranes is passing overhead, going your way.', [
      ['Halt and watch', 'Nothing is gained but a day nobody would give back.'],
      ['Keep the pace', 'You watch them over your shoulder until they are gone.'],
    ]],
    tr: ['Çiçeklerin üstünde turnalar', 'Bademler çiçek açmış; tepeden, senin gittiğin yöne doğru uzun bir turna katarı geçiyor.', [
      ['Dur, seyret', 'Kazandığın bir şey yok; ama kimsenin geri vermek istemeyeceği bir gün.'],
      ['Adımını bozma', 'Gözden yitene kadar omzunun üstünden bakıyorsun.'],
    ]],
  },
  camelCalf: {
    en: ['One more in the caravan', 'At first light a new calf is trying to stand, all knees.', [
      ['Wait a day and celebrate', 'Sweet rice for everyone while the little one learns its legs.'],
      ['Sell mother\'s milk and calf to the village', 'A sensible bargain. The drivers think you hard.'],
    ]],
    tr: ['Kervana bir can daha', 'Şafakta yeni doğmuş bir köşek, dizlerinin üstünde ayağa kalkmaya çalışıyor.', [
      ['Bir gün bekleyip kutla', 'Köşek ayaklarını tanırken herkese zerde.'],
      ['Köşeği köylüye sat', 'Akıllıca bir pazarlık. Deveciler seni katı buluyor.'],
    ]],
  },
  well: {
    en: ['A well in the waste', 'A ring of stones, a frayed rope and, a long way down, something that glints.', [
      ['Draw and drink', 'Cold, clear, a little salty. You fill every skin.', 'The water is bad. Half the camp is ill.'],
      ['Buy from the keeper\'s cistern', 'He measures it out honestly.'],
      ['Ride on', 'You keep what you have.'],
    ]],
    tr: ['Çölde bir kuyu', 'Bir halka taş, lif lif olmuş bir ip ve çok aşağıda parlayan bir şey.', [
      ['Çek ve iç', 'Soğuk, berrak, azıcık acı. Bütün tulumlar doluyor.', 'Su bozukmuş. Konağın yarısı hasta.'],
      ['Kuyucunun sarnıcından satın al', 'Dürüstçe ölçüp veriyor.'],
      ['Geçip git', 'Elindekiyle yetiniyorsun.'],
    ]],
  },
  oasis: {
    en: ['Green in the yellow', 'Poplars, melon beds and the sound of running water: a village that sees few strangers.', [
      ['Rest in the shade for a day', 'Melons, clean water and sleep. Nobody wants to leave.'],
      ['Trade them a little food for their silver', 'They have coin and are tired of their own cooking.'],
      ['Fill one skin and go', 'The poplars sink behind the dunes.'],
    ]],
    tr: ['Sarının ortasında yeşil', 'Kavaklar, kavun tarlaları, akan su sesi: yabancı yüzü az gören bir köy.', [
      ['Gölgede bir gün dinlen', 'Kavun, temiz su, uyku. Kimse kalkmak istemiyor.'],
      ['Biraz erzak verip gümüş al', 'Akçeleri var, kendi yemeklerinden de bıkmışlar.'],
      ['Bir tulum doldurup yürü', 'Kavaklar kum tepelerinin ardında kayboluyor.'],
    ]],
  },
  ruin: {
    en: ['Tiles in the sand', 'The broken arch of a forgotten palace stands off the road, still wearing a few turquoise tiles.', [
      ['Search the cellars', 'Behind a fallen beam, a jar of old silver coins.', 'Dust, bats and one very offended snake.'],
      ['Leave it in peace', 'Whoever built it can keep it.'],
    ]],
    tr: ['Kumda çiniler', 'Yolun ilerisinde unutulmuş bir sarayın kırık kemeri; üstünde hâlâ birkaç firuze çini.', [
      ['Mahzenleri ara', 'Devrik bir kirişin ardında bir küp eski gümüş.', 'Toz, yarasa ve pek gücenmiş bir yılan.'],
      ['Huzurunu bozma', 'Yaptıranın olsun.'],
    ]],
  },
  shepherd: {
    en: ['A shepherd\'s welcome', 'A shepherd hails you from among his flock. He has cheese, curds and nobody to talk to.', [
      ['Buy his cheese', 'Good hard cheese that will keep for weeks.'],
      ['Stay the evening and swap news', 'He plays his pipe and will not take money for the milk.'],
      ['Wave and walk on', 'His dogs see you politely to the edge of the pasture.'],
    ]],
    tr: ['Çobanın ağırlaması', 'Bir çoban sürünün ortasından sesleniyor. Peyniri var, yoğurdu var, konuşacak kimsesi yok.', [
      ['Peynir satın al', 'Haftalarca bozulmayacak sıkı bir peynir.'],
      ['Akşamı orada geçir, haberleş', 'Kaval çalıyor, sütün parasını da almıyor.'],
      ['El sallayıp yürü', 'Köpekleri seni otlağın sınırına kadar nazikçe geçiriyor.'],
    ]],
  },
  hermit: {
    en: ['Smoke from a cave', 'A mountain hermit tends a tiny garden at a height where nothing should grow.', [
      ['Leave him bread and sit a while', 'He says little. Your people come away calm.'],
      ['Ask him for a shorter way down', 'He points with his stick, and he is right.', 'His short cut was last open when he was young.'],
    ]],
    tr: ['Mağaradan duman', 'Hiçbir şeyin bitmemesi gereken bir yükseklikte, bir münzevi avuç içi kadar bahçesine bakıyor.', [
      ['Ekmek bırak, yanında biraz otur', 'Az konuşuyor. Adamların yanından dingin ayrılıyor.'],
      ['Aşağıya kısa bir yol sor', 'Asasıyla gösteriyor; haklı da.', 'Kestirmesi en son o gençken açıkmış.'],
    ]],
  },
  harvest: {
    en: ['Harvest dancing', 'Drums in the village, trays of grapes, and a headman who will not let travellers pass hungry.', [
      ['Bring a gift and join the feast', 'You dance badly and are loved for it.'],
      ['Sell them provisions for the feast', 'They need all they can get, and pay well.'],
      ['Skirt round the village', 'The drums follow you a long way.'],
    ]],
    tr: ['Bağ bozumu', 'Köyde davul, sinilerde üzüm, bir de yolcuyu aç geçirmeyen bir muhtar.', [
      ['Bir armağan götür, şenliğe katıl', 'Fena oynuyorsun; tam da bu yüzden seviliyorsun.'],
      ['Şenlik için erzak sat', 'Ne bulsalar alacaklar, parası da iyi.'],
      ['Köyün kıyısından geç', 'Davul sesi uzun süre peşinden geliyor.'],
    ]],
  },
  horseRace: {
    en: ['Race day', 'The whole valley has come to see horses run, and a man is taking wagers from under an enormous turban.', [
      ['Back the dappled mare', 'She comes from nowhere in the last furlong!', 'She stops to eat a thistle.'],
      ['Just watch', 'Good horses, good noise, a happy afternoon.'],
    ]],
    tr: ['At yarışı', 'Bütün vadi at koşusuna toplanmış; koca sarıklı bir adam da bahis topluyor.', [
      ['Kır kısrağa oyna', 'Son düzlükte yerden bitiyor sanki!', 'Yolda durup deve dikeni yiyor.'],
      ['Sadece seyret', 'İyi atlar, bol gürültü, neşeli bir ikindi.'],
    ]],
  },
  hawking: {
    en: ['Partridges', 'A covey bursts from the scrub and settles just ahead. Supper, if someone can get close.', [
      ['Spend the morning hunting', 'Enough birds for several suppers.', 'A morning gone and one very thin bird.'],
      ['Leave them be', 'Barley bread again.'],
    ]],
    tr: ['Keklikler', 'Çalılıktan bir keklik sürüsü havalanıp az ileriye konuyor. Yaklaşabilen olursa akşam yemeği.', [
      ['Sabahı ava ayır', 'Birkaç akşam yetecek kadar kuş.', 'Sabah gitti, elde sıska bir kuş.'],
      ['Bırak uçsunlar', 'Yine arpa ekmeği.'],
    ]],
  },
  jadeRiver: {
    en: ['The green stones', 'Here the villagers wade the river feeling for jade with their feet. They say anyone may try.', [
      ['Spend a day in the water', 'Your toes find a stone as green as a young leaf.', 'Many pebbles, all of them ordinary.'],
      ['Admire and pass', 'Your feet stay dry.'],
    ]],
    tr: ['Yeşil taşlar', 'Burada köylüler ırmağa girip yeşim taşını ayaklarıyla yoklayarak arıyor. İsteyen deneyebilirmiş.', [
      ['Bir gününü suda geçir', 'Parmakların taze yaprak yeşili bir taşa değiyor.', 'Bir sürü çakıl, hepsi de sıradan.'],
      ['Seyredip geç', 'Ayakların kuru kalıyor.'],
    ]],
  },
  frontier: {
    en: ['The frontier gate', 'The last fortress before Chang\'an. The captain inspects every caravan, and the queue is long.', [
      ['Present lapis as a gift', 'He receives it with both hands, returns silver as custom asks, and escorts you to the front.'],
      ['Wait your turn', 'Two days among a hundred camels.'],
      ['Explain your business', 'He likes your manner and stamps your pass.', 'Something is lost in translation: a fine, and three days of waiting.'],
    ]],
    tr: ['Sınır kapısı', 'Chang\'an\'dan önceki son kale. Muhafız komutanı her kervanı tek tek yokluyor, sıra uzun.', [
      ['Lacivert taşı armağan et', 'İki eliyle alıyor, töre gereği karşılığında gümüş veriyor ve seni sıranın başına geçiriyor.'],
      ['Sıranı bekle', 'Yüz devenin arasında iki gün.'],
      ['İşini anlat', 'Tavrını beğenip geçiş belgeni mühürlüyor.', 'Sözler yanlış anlaşılıyor: bir ceza ve üç gün bekleme.'],
    ]],
  },
};
