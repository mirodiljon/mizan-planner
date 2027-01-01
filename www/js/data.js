/* MIZAN: doimiy ma'lumotlar (shaharlar, zikrlar, duolar, oy nomlari). */
(function (global) {
  'use strict';

  var CITIES = [
    ['Toshkent', 41.2995, 69.2401], ['Andijon', 40.7821, 72.3442], ['Asaka', 40.6415, 72.2387],
    ['Shahrixon', 40.7135, 72.0574], ['Xonobod', 40.8037, 73.0013], ['Namangan', 40.9983, 71.6726],
    ['Chust', 41.0034, 71.2373], ['Farg\u2018ona', 40.3864, 71.7864], ['Marg\u2018ilon', 40.4718, 71.7246],
    ['Qo\u2018qon', 40.5286, 70.9425], ['Samarqand', 39.6542, 66.9597], ['Buxoro', 39.7747, 64.4286],
    ['Navoiy', 40.0844, 65.3792], ['Zarafshon', 41.5747, 64.1931], ['Qarshi', 38.8606, 65.7891],
    ['Shahrisabz', 39.0578, 66.8342], ['Termiz', 37.2242, 67.2783], ['Denov', 38.2672, 67.8986],
    ['Jizzax', 40.1158, 67.8422], ['Guliston', 40.4897, 68.7842], ['Nurafshon', 41.0400, 69.3570],
    ['Chirchiq', 41.4689, 69.5822], ['Angren', 41.0167, 70.1436], ['Olmaliq', 40.8447, 69.5983],
    ['Nukus', 42.4531, 59.6103], ['Urganch', 41.5500, 60.6333], ['Xiva', 41.3783, 60.3639]
  ].map(function (c) { return { name: c[0], lat: c[1], lng: c[2], tz: 5 }; });

  var PRAYERS = [
    { key: 'fajr', name: 'Bomdod', short: 'Bomdod', fard: true },
    { key: 'sunrise', name: 'Quyosh', short: 'Quyosh', fard: false },
    { key: 'dhuhr', name: 'Peshin', short: 'Peshin', fard: true },
    { key: 'asr', name: 'Asr', short: 'Asr', fard: true },
    { key: 'maghrib', name: 'Shom', short: 'Shom', fard: true },
    { key: 'isha', name: 'Xufton', short: 'Xufton', fard: true }
  ];

  /* Tasbeh uchun zikrlar */
  var DHIKR = [
    { id: 'subhan', ar: 'سُبْحَانَ ٱللَّٰهِ', tr: 'Subhanalloh', uz: 'Alloh barcha nuqsonlardan pokdir', n: 33 },
    { id: 'hamd', ar: 'ٱلْحَمْدُ لِلَّٰهِ', tr: 'Alhamdulillah', uz: 'Allohga hamd bo\u2018lsin', n: 33 },
    { id: 'akbar', ar: 'ٱللَّٰهُ أَكْبَرُ', tr: 'Allohu akbar', uz: 'Alloh eng buyukdir', n: 34 },
    { id: 'tahlil', ar: 'لَا إِلَٰهَ إِلَّا ٱللَّٰهُ', tr: 'La ilaha illalloh', uz: 'Allohdan o\u2018zga iloh yo\u2018q', n: 100 },
    { id: 'istigfar', ar: 'أَسْتَغْفِرُ ٱللَّٰهَ', tr: 'Astag\u2018firulloh', uz: 'Allohdan mag\u2018firat so\u2018rayman', n: 100 },
    { id: 'bihamdihi', ar: 'سُبْحَانَ ٱللَّٰهِ وَبِحَمْدِهِ', tr: 'Subhanallohi va bihamdihi', uz: 'Allohni hamdi bilan poklab yod etaman', n: 100 },
    { id: 'salovat', ar: 'ٱللَّٰهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', tr: 'Allohumma solli \u2018ala Muhammad', uz: 'Allohim, Muhammad alayhissalomga salovot yo\u2018lla', n: 100 },
    { id: 'havqala', ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ', tr: 'La havla va la quvvata illa billah', uz: 'Kuch ham, quvvat ham faqat Alloh bilandir', n: 33 }
  ];
  /* Namozdan keyingi tasbeh ketma-ketligi: 33 + 33 + 34 */
  var AFTER_PRAYER = ['subhan', 'hamd', 'akbar'];

  /* Duolar. Manba har bir duoning tagida ko'rsatilgan. */
  var DUAS = [
    { cat: 'O\u2018qish', title: 'Ilm so\u2018rash', ar: 'رَبِّ زِدْنِي عِلْمًا',
      tr: 'Robbi zidniy \u2018ilma', uz: 'Robbim, ilmimni ziyoda qil.', src: 'Toha surasi, 114-oyat' },
    { cat: 'O\u2018qish', title: 'Dars oldidan', ar: 'رَبِّ ٱشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِيٓ أَمْرِي ۝ وَٱحْلُلْ عُقْدَةً مِّن لِّسَانِي ۝ يَفْقَهُوا۟ قَوْلِي',
      tr: 'Robbishroh liy sodriy, va yassir liy amriy, vahlul \u2018uqdatan min lisaniy, yafqohu qavliy', uz: 'Robbim, ko\u2018ksimni keng qil, ishimni oson qil, tilimdagi tugunni yech, so\u2018zimni tushunsinlar.', src: 'Toha surasi, 25\u201328-oyatlar' },
    { cat: 'O\u2018qish', title: 'Imtihon va qiyin ish', ar: 'ٱللَّٰهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ ٱلْحَزْنَ إِذَا شِئْتَ سَهْلًا',
      tr: 'Allohumma la sahla illa ma ja\u2018altahu sahla, va anta taj\u2018alul hazna iza shi\u2018ta sahla', uz: 'Allohim, Sen oson qilgan narsagina osondir. Sen xohlasang, qiyinni ham oson qilasan.', src: 'Ibn Hibbon rivoyati' },
    { cat: 'Tong va oqshom', title: 'Uyg\u2018onganda', ar: 'ٱلْحَمْدُ لِلَّٰهِ ٱلَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ ٱلنُّشُورُ',
      tr: 'Alhamdu lillahillaziy ahyana ba\u2018da ma amatana va ilayhin nushur', uz: 'Bizni uyqudan so\u2018ng uyg\u2018otgan Allohga hamd bo\u2018lsin. Qaytish Uning huzuriga.', src: 'Imom Buxoriy rivoyati' },
    { cat: 'Tong va oqshom', title: 'Himoya duosi (3 marta)', ar: 'بِسْمِ ٱللَّٰهِ ٱلَّذِي لَا يَضُرُّ مَعَ ٱسْمِهِ شَيْءٌ فِي ٱلْأَرْضِ وَلَا فِي ٱلسَّمَاءِ وَهُوَ ٱلسَّمِيعُ ٱلْعَلِيمُ',
      tr: 'Bismillahillaziy la yazurru ma\u2018asmihi shay\u2018un fil arzi va la fis sama\u2018i va huvas sami\u2018ul \u2018aliym', uz: 'Ismi zikr qilinganda yerdagi va osmondagi hech narsa zarar bera olmaydigan Allohning ismi bilan. U eshituvchi va biluvchidir.', src: 'Abu Dovud va Termiziy rivoyati' },
    { cat: 'Tong va oqshom', title: 'Uxlashdan oldin', ar: 'بِٱسْمِكَ ٱللَّٰهُمَّ أَمُوتُ وَأَحْيَا',
      tr: 'Bismika Allohumma amutu va ahya', uz: 'Allohim, Sening isming bilan uxlayman va uyg\u2018onaman.', src: 'Imom Buxoriy rivoyati' },
    { cat: 'Tong va oqshom', title: 'Sayyidul istig\u2018for', ar: 'ٱللَّٰهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا ٱسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَٱغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ ٱلذُّنُوبَ إِلَّا أَنْتَ',
      tr: 'Allohumma anta Robbiy, la ilaha illa anta, xolaqtaniy va ana \u2018abduk, va ana \u2018ala \u2018ahdika va va\u2018dika mastato\u2018tu, a\u2018uzu bika min sharri ma sona\u2018tu, abu\u2018u laka bini\u2018matika \u2018alayya, va abu\u2018u bizanbiy, fag\u2018firliy, fainnahu la yag\u2018firuz zunuba illa anta',
      uz: 'Allohim, Sen mening Robbimsan, Sendan o\u2018zga iloh yo\u2018q. Meni Sen yaratding, men Sening bandangman. Kuchim yetgancha Senga bergan ahdimdaman. Qilgan yomonligimning yomonligidan Senga panoh so\u2018rayman. Menga bergan ne\u2019matingni ham, gunohimni ham tan olaman. Meni kechir, gunohlarni Sendan boshqa hech kim kechirmaydi.', src: 'Imom Buxoriy rivoyati' },
    { cat: 'Uy va yo\u2018l', title: 'Uydan chiqayotganda', ar: 'بِسْمِ ٱللَّٰهِ، تَوَكَّلْتُ عَلَى ٱللَّٰهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ',
      tr: 'Bismillah, tavakkaltu \u2018alalloh, la havla va la quvvata illa billah', uz: 'Allohning ismi bilan, Allohga tavakkal qildim. Kuch ham, quvvat ham faqat Alloh bilandir.', src: 'Abu Dovud va Termiziy rivoyati' },
    { cat: 'Uy va yo\u2018l', title: 'Uyga kirganda', ar: 'بِسْمِ ٱللَّٰهِ وَلَجْنَا، وَبِسْمِ ٱللَّٰهِ خَرَجْنَا، وَعَلَى ٱللَّٰهِ رَبِّنَا تَوَكَّلْنَا',
      tr: 'Bismillahi valajna, va bismillahi xorojna, va \u2018alallohi Robbina tavakkalna', uz: 'Allohning ismi bilan kirdik, Allohning ismi bilan chiqdik va Robbimiz Allohga tavakkal qildik.', src: 'Abu Dovud rivoyati' },
    { cat: 'Ovqat', title: 'Ovqatdan oldin', ar: 'بِسْمِ ٱللَّٰهِ',
      tr: 'Bismillah', uz: 'Allohning ismi bilan. Aytish esdan chiqsa: \u201cBismillahi avvalahu va oxirahu\u201d.', src: 'Abu Dovud va Termiziy rivoyati' },
    { cat: 'Ovqat', title: 'Ovqatdan keyin', ar: 'ٱلْحَمْدُ لِلَّٰهِ ٱلَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ',
      tr: 'Alhamdu lillahillaziy at\u2018amana va saqona va ja\u2018alana muslimiyn', uz: 'Bizni yedirgan, ichirgan va musulmon qilgan Allohga hamd bo\u2018lsin.', src: 'Abu Dovud va Termiziy rivoyati' },
    { cat: 'Qalb xotirjamligi', title: 'Tashvish va dangasalikdan', ar: 'ٱللَّٰهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ ٱلْهَمِّ وَٱلْحَزَنِ، وَٱلْعَجْزِ وَٱلْكَسَلِ، وَٱلْبُخْلِ وَٱلْجُبْنِ، وَضَلَعِ ٱلدَّيْنِ وَغَلَبَةِ ٱلرِّجَالِ',
      tr: 'Allohumma inniy a\u2018uzu bika minal hammi val hazan, val \u2018ajzi val kasal, val buxli val jubn, va zola\u2018id dayni va g\u2018alabatir rijal', uz: 'Allohim, g\u2018am-tashvishdan, ojizlik va dangasalikdan, baxillik va qo\u2018rqoqlikdan, qarz og\u2018irligi va odamlar zulmidan Senga panoh so\u2018rayman.', src: 'Imom Buxoriy rivoyati' },
    { cat: 'Qalb xotirjamligi', title: 'Alloh kifoya', ar: 'حَسْبِيَ ٱللَّٰهُ لَآ إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ ٱلْعَرْشِ ٱلْعَظِيمِ',
      tr: 'Hasbiyallohu la ilaha illa huv, \u2018alayhi tavakkaltu va huva Robbul \u2018arshil \u2018aziym', uz: 'Menga Alloh kifoya, Undan o\u2018zga iloh yo\u2018q. Unga tavakkal qildim, U ulug\u2018 Arshning Robbidir.', src: 'Tavba surasi, 129-oyat' },
    { cat: 'Qur\u2019ondan', title: 'Ikki dunyo yaxshiligi', ar: 'رَبَّنَآ ءَاتِنَا فِي ٱلدُّنْيَا حَسَنَةً وَفِي ٱلْءَاخِرَةِ حَسَنَةً وَقِنَا عَذَابَ ٱلنَّارِ',
      tr: 'Robbana atina fid dunya hasanatan va fil axiroti hasanatan va qina \u2018azaban nar', uz: 'Robbimiz, bizga bu dunyoda ham, oxiratda ham yaxshilik ber va bizni do\u2018zax azobidan saqla.', src: 'Baqara surasi, 201-oyat' },
    { cat: 'Qur\u2019ondan', title: 'Qalb barqarorligi', ar: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ ٱلْوَهَّابُ',
      tr: 'Robbana la tuzig\u2018 qulubana ba\u2018da iz hadaytana va hab lana min ladunka rohmah, innaka antal vahhab', uz: 'Robbimiz, bizni hidoyat qilganingdan keyin qalblarimizni og\u2018dirma va bizga O\u2018z huzuringdan rahmat ato et. Albatta, Sen ko\u2018p ato etuvchisan.', src: 'Oli Imron surasi, 8-oyat' },
    { cat: 'Qur\u2019ondan', title: 'Ota-ona uchun', ar: 'رَّبِّ ٱرْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
      tr: 'Robbirhamhuma kama robbayaniy sog\u2018iyro', uz: 'Robbim, ular meni kichikligimda tarbiyalaganidek, Sen ham ularga rahm qil.', src: 'Isro surasi, 24-oyat' },
    { cat: 'Namozdan keyin', title: 'Oyatal Kursiy', ar: 'ٱللَّٰهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَيُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِي ٱلسَّمَٰوَٰتِ وَمَا فِي ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِي يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِيُّ ٱلْعَظِيمُ',
      tr: 'Allohu la ilaha illa huval hayyul qoyyum. La ta\u2019xuzuhu sinatun va la navm. Lahu ma fis samavati va ma fil arz. Man zallaziy yashfa\u2018u \u2018indahu illa bi iznih. Ya\u2018lamu ma bayna aydiyhim va ma xolfahum, va la yuhiytuna bishay\u2019im min \u2018ilmihi illa bima sha\u2019. Vasi\u2018a kursiyyuhus samavati val arz, va la ya\u2019uduhu hifzuhuma, va huval \u2018aliyyul \u2018aziym.',
      uz: 'Alloh, Undan o\u2018zga iloh yo\u2018q. U tirik va hamma narsani tutib turuvchidir. Uni mudroq ham, uyqu ham tutmaydi. Osmonlar va yerdagi narsalar Unikidir. Uning izni bo\u2018lmasa, huzurida kim shafoat qila oladi? U ularning oldidagi va ortidagi narsalarni biladi. Ular Uning ilmidan faqat U xohlaganichalik narsani biladi. Uning Kursiysi osmonlar va yerni qamrab olgan, ularni saqlash Uni charchatmaydi. U oliy va buyukdir.', src: 'Baqara surasi, 255-oyat' }
  ];

  var HIJRI_MONTHS = ['Muharram', 'Safar', 'Rabiul-avval', 'Rabiul-oxir', 'Jumodul-ulo', 'Jumodul-oxir', 'Rajab', 'Sha\u2019bon', 'Ramazon', 'Shavvol', 'Zulqa\u2019da', 'Zulhijja'];
  var MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  var WEEKDAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  var WD_SHORT = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];

  var CATEGORIES = {
    oqish: { name: 'O\u2018qish', color: '#8C8CFF' },
    ibodat: { name: 'Ibodat', color: '#3FC2A8' },
    oila: { name: 'Oila', color: '#FFB067' },
    salomatlik: { name: 'Salomatlik', color: '#FF7FA8' },
    ozim: { name: 'O\u2018zim', color: '#C49BFF' },
    boshqa: { name: 'Boshqa', color: '#B7AEB9' }
  };

  global.KunimData = {
    CITIES: CITIES, PRAYERS: PRAYERS, DHIKR: DHIKR, AFTER_PRAYER: AFTER_PRAYER, DUAS: DUAS,
    HIJRI_MONTHS: HIJRI_MONTHS, MONTHS: MONTHS, WEEKDAYS: WEEKDAYS, WD_SHORT: WD_SHORT, CATEGORIES: CATEGORIES
  };
})(typeof window !== 'undefined' ? window : globalThis);
