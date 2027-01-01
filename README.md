<div align="center">

<img src="build/icon-192.png" width="96" alt="MIZAN belgisi">

# MIZAN

**مِيزَان · BALANCE YOUR LIFE**

*Faith. Life. Balance.*

Musulmon talaba qiz uchun kundalik yordamchi: kun rejasi, namoz vaqtlari eslatmasi, duo va zikr bitta ilovada.
Android (bosh ekran vidjetlari bilan) va Windows uchun.

[**Yuklab olish**](../../releases/latest) · Muallif: Mirodil Qosimov

</div>

---

## Nomi haqida

**MIZAN** (o‘zbekcha talaffuzi: *Mizon*) arabcha «tarozi, mezon, muvozanat» degani. Ilovaning asosiy g‘oyasi ham shu: ibodat, kundalik hayot va shaxsiy rivojlanish o‘rtasidagi muvozanat.

## Ko‘rinishi

<p align="center">
  <img src="docs/screens/bugun.jpg" width="240" alt="Bugun">
  <img src="docs/screens/namoz.jpg" width="240" alt="Namoz vaqtlari">
  <img src="docs/screens/zikr.jpg" width="240" alt="Duo va zikr">
</p>

<p align="center">
  <img src="docs/screens/vidjet_namoz.png" width="360" alt="Namoz vaqtlari vidjeti">
  <img src="docs/screens/vidjet_duo.png" width="360" alt="Duo va zikr vidjeti">
</p>

<p align="center"><img src="docs/screens/windows.jpg" width="760" alt="Windows versiyasi"></p>

## Imkoniyatlar

- 🕌 **Namoz vaqtlari:** O‘zbekistonning 27 ta shahri, ro‘yxatda yo‘q joy uchun koordinata bilan. Vaqt kirganda va undan oldin (daqiqasini o‘zingiz tanlaysiz) eslatadi.
- 📿 **Tasbeh:** bosib sanash, namozdan keyingi 33·33·34 tartibi, kunlik jami hisob.
- 🤲 **Duolar:** 17 ta duo va har kuni yangi «Kun duosi».
- ✍️ **Bir gapda reja:** «ertaga soat 9 da matematika darsi, kechqurun Qur’on o‘qish» deb yozasiz, ilova ishlarga ajratib joylaydi.
- 📚 **Talaba uchun:** dars jadvali, imtihongacha qolgan kunlar, haftalik ko‘rinish.
- 📖 **Kunlik maqsadlar:** o‘qilgan Qur’on sahifalari va ichilgan suv.
- 🎨 **Uch mavzu:** Gul, Tong va Tun.
- 📱 **Android vidjetlari:** «Namoz vaqtlari» (keyingi namoz va qolgan vaqt) va «Duo va zikr» (kun duosi va tasbeh).
- 🔒 **Internetsiz ishlaydi:** hisob ochish shart emas, ma’lumotlar faqat qurilmaning o‘zida saqlanadi. Ilovada reklama, kuzatuv va API kalitlari yo‘q.

## O‘rnatish

Fayllar [Releases](../../releases/latest) bo‘limida.

**Android** (`MIZAN.apk`): faylni telefonda oching va «Noma’lum manbalardan o‘rnatish»ga ruxsat bering. Vidjet qo‘shish uchun bosh ekranning bo‘sh joyini bosib turing, «Vidjetlar» ichidan MIZAN’ni tanlang.

**Windows** (`MIZAN-Setup-….exe`): o‘rnatuvchini ishga tushiring. Ilova hozircha pullik kod imzolash sertifikatisiz chiqadi, shuning uchun «Windows himoyasi» oynasi chiqsa, «Batafsil» va «Baribir ishga tushirish»ni bosing. O‘rnatmasdan ishlatish uchun `MIZAN-Windows-….zip` ni ochib, `MIZAN.exe` ni ishga tushiring.

## Namoz vaqtlari qanday hisoblanadi

Bomdod va Xufton uchun quyosh ufqdan 15,5° pastda, Asr Hanafiy mazhabi bo‘yicha, Shom quyosh botgandan 4 daqiqa keyin. Toshkent va Andijon uchun natija rasmiy jadval bilan daqiqasigacha solishtirilgan. Har bir namoz vaqtini ilovada qo‘lda bir necha daqiqaga surish mumkin.

## Manba koddan yig‘ish

Ilova oddiy HTML, CSS va JavaScript’da yozilgan (`www/`).

- **Android:** [Capacitor](https://capacitorjs.com) 7. `npm ci`, `npx cap sync android`, so‘ng `android/` papkasida `./gradlew assembleDebug`.
- **Windows:** [Electron](https://www.electronjs.org). `desktop/` papkasida `npm ci`, `www` ni `desktop/www` ga nusxalab, `npx electron-builder --win`.
- Har bir o‘zgarishda ikkala versiya GitHub Actions’da avtomatik yig‘iladi (`.github/workflows/build.yml`) va Releases’ga qo‘yiladi. Android imzo kaliti kodda emas, repozitoriyning `MIZAN_KEYSTORE` sirida saqlanadi.

Shriftlar: Manrope, Fraunces, Amiri (SIL Open Font License).

## Ogohlantirish

MIZAN bepul ilova bo‘lib, «qanday bo‘lsa, shundayligicha» taqdim etiladi. U uchun hech qanday kafolat berilmaydi.

Namoz vaqtlari hisoblash yo‘li bilan chiqadi va mahalliy jadvaldan farq qilishi mumkin. Muhim holatlarda masjid yoki rasmiy taqvim bilan solishtiring. Duo va zikr matnlari ma’lumot uchun berilgan, ularni ustoz yoki ishonchli manba bilan tekshirib oling.

Ilovani o‘rnatish va undan foydalanishni boshlash orqali siz undan o‘z mas’uliyatingiz ostida foydalanishga rozilik bildirasiz. Muallif ilovadan foydalanish natijasida yuzaga kelgan har qanday xato, kechikish yoki zarar uchun javobgar emas.

---

<div align="center">© 2027 Mirodil Qosimov · MIZAN — Faith. Life. Balance.</div>
