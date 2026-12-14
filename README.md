# Porodični unos

Jednostavna, self-hosted web aplikacija za prikupljanje porodičnih i genealoških podataka od članova porodice, sa ciljem da se provjereni podaci kasnije ručno unesu u **Gramps**.

**Trenutna verzija: v2.16.3** (izvor verzije je `version` u `package.json`)

## Šta aplikacija radi

Aplikacija omogućava dva načina unosa:

- **Unos porodice** — roditelji, djeca osnovne porodice, partneri/supružnici djece i njihova djeca.
- **Unos pojedinca** — podaci o jednoj osobi, roditeljima, partneru/supružniku i djeci.

Podaci se čuvaju u SQLite bazi, a dokumenti i fotografije u persistent data direktoriju.

## Glavne mogućnosti

- Javni porodični obrazac bez korisničkih naloga.
- Zajednička pristupna šifra za javni ulaz.
- Poseban Nextcloud ulaz preko `/porodica`.
- Privatni link za svaki poslani odgovor.
- Naknadno uređivanje istog zapisa preko privatnog linka.
- Privatni link ne traži ponovno unošenje zajedničke porodične šifre.
- Autosave nacrta u browseru za nove neposlane forme.
- Do 10 priloga po odgovoru.
- Podržani PDF, JPEG, PNG, WebP, HEIC i HEIF fajlovi.
- Admin panel sa statusima, arhivom, brisanjem, CSV i TXT izvozom.
- Pretraga po naslovu porodice / pojedinca i pošiljaocu.
- Posebne kolone **Prvi unos** i **Zadnja izmjena**.
- Istorija dorada sa prikazom šta je promijenjeno.
- Evidencija ko je izvršio doradu na osnovu polja **Podatke šalje / doradu vrši**.

## Podaci i persistent storage

Aplikacija u containeru koristi:

```text
/app/data
```

Preporučeni bind mount na ZimaOS-u:

```text
/DATA/AppData/porodicni-unos/data:/app/data
```

U tom direktoriju se čuvaju SQLite baza i uploadovani prilozi.

> Zamjena Docker image-a ili restart containera ne brišu podatke dok god se koristi isti persistent volume.

## Environment varijable

Primjer:

```env
PORT=8787
DATA_DIR=/app/data

ADMIN_USER=admin
ADMIN_PASSWORD=promijeni-me
ADMIN_SESSION_SECRET=dugacak-nasumican-secret
ADMIN_SESSION_HOURS=12
ADMIN_REMEMBER_DAYS=30

FORM_ACCESS_PASSWORD=porodicna-sifra
FORM_ACCESS_DAYS=7
FORM_COOKIE_SECRET=drugi-dugacak-secret

MAX_UPLOAD_MB=15
SUBMIT_RATE_LIMIT=5
TZ=Europe/Vienna

NEXTCLOUD_ACCESS_TOKEN=opcioni-dugacak-token
```

## Nextcloud pristup


> **Napomena:** Primjeri URL-ova u ovom README-u su namjerno generički. Zamijeni `your-domain.example` svojim domenom prilikom instalacije.


Za Link Editor u Nextcloudu koristi svoj javni domen, na primjer:

```text
https://your-domain.example/porodica
```

Isti link se može postaviti u više različitih Nextcloud foldera. Korisnik koji dobije pristup takvom folderu može klikom direktno otvoriti obrazac.

Obični ulaz:

```text
https://your-domain.example
```

i dalje koristi zajedničku porodičnu šifru.

## Privatni linkovi i dorade

Nakon slanja obrasca korisnik dobija privatni `/receipt/...` link.

Taj link:

- otvara konkretni poslani zapis;
- omogućava naknadno uređivanje istog zapisa;
- ne traži ponovno unošenje zajedničke porodične šifre;
- ponaša se kao pristupni ključ za taj konkretni zapis.

Kod naknadne dorade prethodna verzija podataka čuva se u SQLite tabeli `submission_history`.

Admin može vidjeti:

- da je zapis **DORAĐEN**;
- vrijeme prve prijave;
- vrijeme zadnje izmjene;
- ko je izvršio zadnju doradu;
- šta je dodano, izmijenjeno ili obrisano.

## Admin panel

Admin panel je dostupan na:

```text
/admin
```

Mogućnosti uključuju:

- aktivne, arhivirane i sve odgovore;
- pretragu;
- status novo / obrađeno;
- arhiviranje i vraćanje iz arhive;
- pojedinačno i masovno brisanje;
- CSV pregled;
- TXT izvoz pojedinačnog odgovora;
- kopiranje privatnog linka;
- otvaranje odgovora kao korisnik;
- pregled istorije dorada.


## Licenca

Ovaj projekat je objavljen pod **MIT licencom**.

To znači da ga drugi mogu slobodno:

- koristiti privatno ili javno;
- instalirati na svom serveru;
- mijenjati i prilagođavati svojim potrebama;
- napraviti vlastiti fork;
- distribuirati dalje;
- koristiti i u drugim projektima.

Jedini glavni uslov je da se originalna MIT licenca i copyright napomena zadrže uz kopiju projekta.

Softver se daje **bez garancije** — svako ga koristi na vlastitu odgovornost.

Puni tekst licence nalazi se u fajlu [`LICENSE`](LICENSE).

## Docker / GHCR

Aplikacija se gradi kroz GitHub Actions i objavljuje kao:

```text
ghcr.io/YOUR_GITHUB_USERNAME/porodicni-unos:latest
```

ZimaOS zatim koristi taj image za pokretanje aplikacije.

## Napomena o sigurnosti

Aplikacija je namijenjena porodičnoj, kontrolisanoj upotrebi.

Privatni receipt linkovi i `/porodica` link funkcionišu kao bearer-linkovi: osoba koja zna odgovarajući URL može ga koristiti. Zato ih treba dijeliti samo osobama kojima je pristup namijenjen.

---

# Istorija verzija

Najnovije izmjene su prikazane prve.

## v2.16.3 — 14. 12. 2026

- Nova ikonica u stilu ostalih aplikacija: bijela porodica sa zelenim dugmetom „+“ na tamnoplavoj pozadini, bez rubova. Ista je u `dejanrepic-lab/app-icons` (ZimaOS, Homarr). Adrese ikona imaju `?v=3`; na telefonu obriši staru ikonicu s početnog ekrana i dodaj je ponovo.

## v2.16.2 — 13. 12. 2026

### Zaštita preglednika i keširanje
- Svi odgovori dobijaju zajednička zaštitna zaglavlja (X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP; HSTS preko HTTPS-a). Stranica porodičnog linka i dalje šalje „no-referrer“.
- CSS i JS čiji URL nosi hash sadržaja (`?v=…`) šalju se kao „immutable“, pa ih telefon ne traži ponovo dok se fajl ne promijeni. Obrazac preuzet iz Moje garaže i Portfolio Trackera.
- Izgled i ponašanje se ne mijenjaju.

## v2.16.1 — 18. 11. 2026

### Popravka pretrage porodica
- Izbor se više ne „lijepi“: porodica se sama izabere samo dok je jedini rezultat; kad pretraga ponovo da više rezultata, ništa nije izabrano dok ne izabereš sam (ranije je ostajala prethodno izabrana porodica i link se lako mogao napraviti za pogrešnu).
- Lista se zaista sužava i na telefonu: porodice koje ne odgovaraju uklanjaju se iz liste, umjesto da budu samo sakrivene (iPhone i Android ih u svom izborniku ipak prikazuju).
- Polje pretrage ne nudi automatsko popunjavanje preglednika; prvi red liste kaže koliko porodica odgovara pretrazi.

## v2.16.0 — 18. 11. 2026

### Pretraga porodica pri pravljenju i osvježavanju linka
- „Pripremi porodični link“ i „Novi uvoz za postojeći link“ imaju polje **„Pronađi porodicu“**: lista se sužava dok kucaš, po imenu ili prezimenu oba partnera ili po Gramps ID-u (npr. I0143). Pretraga ne gleda kvačice ni velika slova („dajic“ nalazi „Đajić“), više riječi mora se sve poklopiti, a kad ostane jedna porodica, ona se sama izabere.
- Porodice su poredane abecedno. Bez JavaScripta ostaje obična lista.

## v2.15.0 — 18. 11. 2026

### Rođeno prezime je glavno prezime
- Svuda (obični obrazac, porodični link, djeca, supružnici) glavno polje je **„Prezime (rođeno)“**, isto kao u Grampsu. Umjesto „Djevojačko prezime“ postoji **„Prezime po udaji / kasnije“**, sklonjeno u „Više podataka“.
- Stari unosi se ne gube: osoba sa upisanim djevojačkim prezimenom pri otvaranju dobija djevojačko kao rođeno prezime, a dotadašnje prezime kao prezime po udaji. Promjena se upisuje tek pri čuvanju i vidi se u pregledu i u admin pregledu izmjena. Admin, TXT i istorija stare unose prikazuju njihovim izvornim nazivima.
- Naslov porodice koristi rođeno prezime majke.
- Uvoz iz Grampsa preuzima prezime po udaji iz alternativnog imena tipa „Married Name“.
- Zajednička pravila su u `public/surnames.js` (preglednik i server).

## v2.14.0 — 18. 11. 2026

Sve stavke ispod, do „UI osvježenje (mobilni + desktop)“, dio su ove verzije: brži i jasniji porodični link za rođake, novi izgled linka, admina i običnog obrasca, stabilan redoslijed partnera i ispravan uvoz iz Grampsa, bez captche na porodičnom linku, zapamćena admin prijava, čitljive arhive, admin kao aplikacija (PWA) i ispravne ikone.

### Admin kao aplikacija (PWA) i ispravne ikone na telefonu
- Admin se može instalirati kao posebna aplikacija „Porodični unos · Admin“ (Chrome/Android: „Instaliraj aplikaciju“; iPhone: Podijeli → „Dodaj na početni ekran“). Otvara se direktno na `/admin`, u svom prozoru; zapamćena prijava važi i tamo. Javni obrazac ostaje svoja aplikacija koja počinje na `/`.
- Admin ima mali service worker koji ništa ne kešira (podaci su uvijek svježi); bez mreže prikazuje jasnu poruku umjesto prazne stranice.
- Ikone na početnom ekranu su preko cijele površine, bez prozirnih uglova i vlastitog okvira (iPhone je prozirne dijelove bojio u crno): obične ikone i iPhone ikona su ista slika kao `porodicni-unos.svg` u `dejanrepic-lab/app-icons` (ZimaOS, Homarr), a Android dobija posebnu „maskable“ ikonu s logom u sigurnoj zoni da ga krug ili kapljica ne odsijeku. Adrese ikona imaju `?v=3` da telefon povuče nove slike. Ako je stara ikona već na početnom ekranu, ukloni je i dodaj ponovo.
- PWA oznake su sada direktno u stranicama. Uklonjena je skripta `scripts/prepare-pwa.js`, koja ih je pri izgradnji Docker image-a ubacivala na pogrešno mjesto (admin nikad nije dobio manifest) i mijenjala tekst podnožja obrasca.

### Jasniji natpis u podnožju obrasca
- Podnožje javnog obrasca više ne prikazuje staru razvojnu bilješku („v2.12.1 – usklađeni dinamički nazivi…“), nego: „Porodični unos – podaci se čuvaju privatno i koriste se samo za porodično stablo.“

### Obični obrazac u novom izgledu i kraći na telefonu
- Javni obrazac (`/`) ima isti izgled kao porodični link: plavo zaglavlje sa tri kratka koraka, izbor „Unos porodice / Unos pojedinca“ u zaglavlju, uredne kartice i dugme „Pregled unosa“ kao donja traka preko cijele širine na telefonu.
- Kod svake osobe se odmah vide samo ime, prezime, datum i mjesto rođenja (kod majke i djevojačko prezime, jer ulazi u naslov porodice). Nadimak, djevojačko prezime i podaci o smrti su u „Više podataka“; supružnik djeteta i napomena porodice otvaraju se na dodir. Sve što već ima podatke (nacrt, uređivanje poslanog unosa) otvara se samo. Obrazac je na telefonu oko četvrtinu kraći.
- Podaci koji se šalju su isti kao ranije; polja su samo premještena.
- Stranica sa zajedničkom šifrom ima isti izgled kao admin prijava, a pogrešna šifra prikazuje poruku na istoj stranici. Ispravljena je greška kod šifri sa slovima poput č/š.
- Obrazac se sada servira sa verzijama fajlova po sadržaju, pa nakon nadogradnje nema starih keširanih stilova i skripti.
- Porodični link ne učitava ove dodatke; on ima svoj pregled.

### Čitljive arhive porodičnih linkova i njihovo brisanje
- „Opcije i arhive“ na stranici linka sada nude **„Pogledaj arhivu“** umjesto sirovog JSON fajla. Prikaz pokazuje šta je link imao prije zamjene iz Grampsa: ko je dopunjavao (broj čuvanja i zadnje vrijeme), ko je završio dopunu, nove i izmijenjene osobe (staro → novo), nove porodice, dodanu djecu, izmjene porodica i uklonjene veze.
- JSON i dalje može da se preuzme (dugme „Preuzmi JSON“).
- Arhiva se može **obrisati** uz obaveznu potvrdu. Briše se samo ta arhiva; link, njegovi sadašnji podaci i ostale arhive ostaju.

### Admin: zapamćena prijava, zajednički meni i preglednija lista linkova
- Prijava ima opciju **„Zapamti me na ovom uređaju“** (uključena po defaultu): admin ostaje prijavljen `ADMIN_REMEMBER_DAYS` dana (podrazumijevano 30) od zadnjeg korištenja; sesija se sama produžava dok se admin koristi. Bez te opcije prijava traje `ADMIN_SESSION_HOURS` sati kao ranije.
- Promjena `ADMIN_PASSWORD` automatski poništava sve zapamćene prijave. Nakon ove nadogradnje potrebno je jednom se ponovo prijaviti.
- Stranica za prijavu ima uredan izgled; pogrešna lozinka prikazuje poruku na istoj stranici i zadržava korisničko ime. Ispravljena je i greška kod lozinki sa slovima poput č/š (ranije je mogla srušiti zahtjev).
- Sve admin stranice imaju zajednički meni: Odgovori · Porodični linkovi · Korisnički prikaz · Odjavi se.
- Lista porodičnih linkova: brojači (čeka pregled / u toku / ukupno), linkovi koji čekaju pregled su prvi i istaknuti, status i stanje linka kao oznake u boji, izmjene kao kratke oznake (samo one koje postoje), pretraga kad ima više od tri linka, a „Obriši link“ je odvojen od glavne akcije.
- Kod: prijava je izdvojena u `lib/admin-session.js`, a meni i stranica za prijavu u `lib/admin-chrome.js`.

### Bez Cloudflare provjere na porodičnom linku i jasne admin potvrde
- Porodični link više ne učitava Cloudflare Turnstile („potvrdi da si čovjek“). Link je zaštićen privatnom adresom i CSRF-om, a njegovo čuvanje Turnstile nikad nije provjeravalo, pa je checkbox u pregledu samo zbunjivao. Javni obrazac i dalje koristi Turnstile kao i ranije.
- Potvrdni checkboxovi u administraciji porodičnih linkova (npr. „Prenio/la sam potrebne dopune u Gramps…“ pri zamjeni iz Grampsa) stoje u istom redu sa svojim tekstom, u istaknutom okviru. Ranije ih je opšte pravilo za polja razvlačilo na punu širinu, pa su izgledali kao prazna kućica bez teksta.

### „Šta nedostaje“ kaže na koga se odnosi
- Svaka stavka u listi „Šta nedostaje“ ima oznaku uloge (prva osoba, partner, roditelj, dijete), npr. „Milivoje Spasojević · dijete — dodaj mjesto rođenja“, da se praznina djeteta ne pomiješa s roditeljima prikazanim iznad liste.
- Uvodni tekst liste navodi da se odnosi na sve osobe u porodici, i na djecu.

### Stabilan redoslijed partnera i tačna mjesta iz Grampsa
- Porodica uvijek prikazuje partnere istim redom kao u Grampsu (otac, pa majka), bez obzira preko koga je link otvoren. Ranije je osoba na koju se kliknulo postajala „Prva osoba“, a čuvanje je taj obrnuti redoslijed trajno upisivalo u kopiju (i kod porodica djece).
- Kopije sačuvane sa obrnutim redoslijedom vraćaju se na redoslijed iz Grampsa pri sljedećem otvaranju i čuvanju. Podaci se ne brišu i ne prepisuju unaprijed.
- „Drugi partner / druga veza“ stoji uz osobu čiji je link otvoren.
- Uvoz iz Grampsa uzima rođenje i smrt koje su u Grampsu označene kao glavne (`birth_ref_index` / `death_ref_index`) i samo događaje u kojima je osoba glavni učesnik. Ranije je mogao uzeti prvi događaj „Birth“ s liste, uključujući tuđe rođenje u kojem osoba samo učestvuje, pa su datum ili mjesto mogli nedostajati ili biti pogrešni.
- Postojeći linkovi zadržavaju ranije uvezene podatke dok ih admin ne osvježi iz Grampsa.

### Novi izgled porodičnog linka (mobilni prvo)
- Plavo zaglavlje sa imenom porodice, statusom dopune kao oznakom u boji i tri kratka numerisana koraka; na telefonu je polje za ime vidljivo već na prvom ekranu.
- Kartice osoba imaju krug s inicijalima, podatke kao male oznake (rođenje, mjesto, partner, djeca) i narandžastu oznaku „Nedostaje: …“; izmijenjene a nesačuvane osobe imaju narandžasti rub.
- Dugmad imaju ikone („Dopuni osobu“, „Porodica“), dodavanje djeteta je isprekidano polje, a „Šta nedostaje“ je istaknuto toplom bojom.
- Traka za čuvanje je na telefonu donja ploča preko cijele širine; „Pregledaj i sačuvaj“ je plavo kad ima izmjena, a „Završi dopunu“ zeleno tek kad su izmjene sačuvane.
- Pregled prije čuvanja jasnije razlikuje „Bilo“ (precrtano) i „Sada“ (zeleno); potvrde se prikazuju iznad trake za čuvanje.
- Mapa cijele grane koristi isto zaglavlje i kartice.
- Samo izgled i tekstovi: podaci, server i rute nisu mijenjani.

### Jasniji porodični link za rođake
- Na vrhu linka stoje tri kratka koraka: upiši svoje ime → „Dopuni osobu“ kod osobe koju poznaješ → „Pregledaj i sačuvaj“, pa „Završi dopunu“.
- Polje za ime saradnika je prvo na stranici („1. Tvoje ime“), a ne na dnu gdje se tražilo tek pri čuvanju. Poruka kad ime nedostaje je na našem jeziku.
- Umjesto tehničke napomene o „kopiji podataka“ piše da izmjene ne ulaze odmah u stablo, nego ih prvo pregleda administrator.
- Traka za čuvanje kaže šta je sljedeći korak („Još nema izmjena…“, „Sve izmjene su sačuvane. Kad završiš, dodirni „Završi dopunu“.“), dugme se uvijek zove „Pregledaj i sačuvaj“, a onemogućena dugmad su jasno siva.
- Podaci, server i postojeći linkovi nisu mijenjani.

### Brži unos u editoru porodičnog linka
- „Dopuni osobu“ otvara prvo polje koje nedostaje (npr. mjesto rođenja), a ne već popunjeno ime, pa se uvezeni podaci ne mogu slučajno dopisati.
- Enter / „Dalje“ na tastaturi telefona prelazi na sljedeće polje iste osobe, a nakon zadnjeg na „Gotovo“. Ranije je Enter slao cijeli obrazac i skakao na dno stranice.
- Novo dijete se može upisati samo kucanjem i Enterom. U napomenama (višeredna polja) Enter i dalje pravi novi red.

### UI osvježenje (mobilni + desktop)
- Novi `public/app.css` zamjenjuje pet slojeva inline CSS-a (v1.6–v2.6) koji su se poništavali kroz `!important`. Nazivi klasa su isti, JS nije mijenjan.
- Polja imaju 16px font i najmanje 48px visine (ranije 14px / 42px), čime se na iPhone-u izbjegava automatski zoom pri unosu.
- Ispravljen naslov „Porodica: …“ (bijel tekst na svijetloj podlozi) i zalutala plava crta uz „Prva osoba“ / „Partner“ u pregledu grane.
- Dugme „Pregled unosa“ ostaje zalijepljeno na dnu ekrana na telefonu i tabletu.
- Polja se same raspoređuju u 1–3 kolone zavisno od širine; vidljiv fokus za tastaturu; `prefers-reduced-motion`; osnovni stil za štampu.
- Pregled grane prikazuje datume kao `15.02.1956` (samo prikaz, spremljeni podaci se ne mijenjaju).

### v2.11
- Admin tabela sada ima odvojene kolone „Prvi unos“ i „Zadnja izmjena“.
- Kod dorađenih zapisa u koloni zadnje izmjene prikazuje se i ko je izvršio doradu.
- Dodana pretraga po naslovu porodice / pojedinca i pošiljaocu.
- Aktivni / Arhiva / Svi zadržavaju tekst pretrage pri prebacivanju između prikaza.
- Admin lista se sortira po najnovijoj aktivnosti (zadnja izmjena ili prvi unos).
- Oznaka „DORAĐENO“ ostaje jasno vidljiva uz naslov.

### v2.10.3
- Ispravljena inicijalizacija `editPublicId`.
- Privatni link „Uredi podatke“ ponovo učitava postojeće podatke umjesto praznog obrasca.
- Zadržano označavanje „Podatke šalje / doradu vrši“ u edit modu.

### v2.10.2
- Kod uređivanja privatnog linka postojeće polje „Ko šalje podatke?“ mijenja smisao u „Podatke šalje / doradu vrši“.
- Ne uvodi se novo dodatno polje.
- Ime iz tog polja čuva se uz svaku doradu u istoriji kao `changed_by`.
- Istorija bilježi i način izmjene (`private_link` / rezervisano za `admin`).
- Admin detalj prikazuje ko je izvršio posljednju doradu.
- Ako ime nije uneseno, koristi se postojeće ime pošiljaoca ili generički opis „Korisnik preko privatnog linka“.

### v2.10.1
- Oznaka „DORAĐENO“ sada se prikazuje i u glavnoj admin listi.
- Učitavanje istorije u admin detalju pomjereno je iza provjere da zapis postoji.

### v2.10
- Prije svake dorade postojećeg unosa čuva se prethodna verzija podataka u `submission_history`.
- Admin detalj prikazuje „Šta je promijenjeno“ za posljednju doradu.
- Promjene su označene kao „Dopunjeno“, „Izmijenjeno“ ili „Obrisano“.
- Prikazuju se vrijednosti prije i poslije izmjene.
- U admin listi uređeni zapisi imaju oznaku „DORAĐENO“.
- Postojeći zapisi nastavljaju raditi; istorija počinje od prve dorade nakon v2.10.

### v2.9.3
- Ispravljena receipt ruta: `/receipt/<publicId>` više nije iza `formAccessRequired` middlewarea.
- Privatni link prvo provjerava da zapis postoji, pa tek onda odobrava standardni pristup formi.
- Važeći privatni link sada otvara korisnikov unos bez ponovnog unošenja zajedničke porodične šifre.
- Nevažeći/nasumični receipt link ne odobrava pristup.

### v2.9.2
- Privatni link `/receipt/<publicId>` sada sam odobrava standardni pristup formi.
- Korisnik koji je sačuvao svoj privatni link više ne mora ponovo unositi zajedničku porodičnu šifru.
- Isto važi kada admin korisniku pošalje njegov privatni link.
- Nakon otvaranja privatnog linka korisnik može otvoriti „Uredi podatke“ i nastaviti uređivanje istog zapisa.
- Obični pristup domeni i dalje ostaje zaštićen zajedničkom porodičnom šifrom.
- Privatni receipt link ostaje bearer-link: ko ga ima može pristupiti tom konkretnom unosu.

### v2.9.1
- Sekcija „Djeca ove porodice“ sada koristi isti automatski naziv roditelja koji se prikazuje gore.
- Primjer: „Djeca od Repić Sretko & Vesna“ (tačno prema automatskom naslovu aplikacije).
- Naslov se automatski mijenja čim se promijene podaci o ocu ili majci.
- Dugme za završetak sekcije prati isti naziv roditelja.

### v2.9
- Generičko dugme „Dalje“ zamijenjeno je jasnim, kontekstualnim tekstom.
- Otac: „Završi unos za oca“.
- Majka: „Završi unos za majku“.
- Djeca osnovne porodice: „Završi unos djece osnovne porodice“.
- Svaka kartica djeteta koristi redni broj dok nema imena, npr. „Završi unos za Dijete 1“.
- Kad se upiše ime/prezime djeteta, dugme se automatski mijenja, npr. „Završi unos za Dejan Repić“.
- Ostale sekcije imaju odgovarajuće tekstove poput „Završi izvor i napomene“, „Završi priloge“ itd.
- Nakon zatvaranja sekcije dugme i dalje glasi „Otvori ponovo“.

### v2.8.1
- Ispravljena greška `Maximum call stack size exceeded` na `/porodica`.
- Funkcija za direktni Nextcloud pristup sada pravilno postavlja form access cookie i preusmjerava na `/`.
- `/family-access/<token>` koristi isti provjereni helper.

### v2.8
- Dodan trajni kratki Nextcloud ulaz: `/porodica`.
- Link `https://your-domain.example/porodica` može se kopirati u više različitih Nextcloud foldera.
- Klik na `/porodica` postavlja standardni cookie za pristup formi i preusmjerava na `/`.
- Običan pristup na `https://your-domain.example` i dalje koristi postojeću porodičnu šifru.
- Postojeća token ruta `/family-access/<token>` ostaje dostupna.
- Važno: `/porodica` je sam po sebi pristupni link; svako ko ga sazna može ga koristiti.

### v2.7
- Dodan posebni direktni pristupni link za Nextcloud.
- Ruta je `/family-access/<token>`.
- Token se podešava kroz `NEXTCLOUD_ACCESS_TOKEN`.
- Ispravan link postavlja standardni cookie za pristup formi i preusmjerava korisnika na `/`.
- Običan pristup domeni i dalje traži zajedničku porodičnu šifru.
- Token nije hardkodiran u aplikaciju i može se promijeniti u ZimaOS environment varijablama.

### v2.6.2
- U admin panel dodano dugme „Korisnički prikaz“.
- Isto dugme postoji i u detalju pojedinačnog odgovora.
- Admin prelazi direktno na javnu formu bez ponovnog unošenja porodične pristupne šifre.
- Ruta `/admin/user-mode` je zaštićena admin sesijom i postavlja standardni cookie za pristup javnoj formi.

### v2.6.1
- Ispravljeno dugme „Kopiraj privatni link“ u adminu.
- Funkcija za kopiranje je sada zaista uključena u admin HTML shell, gdje je dugme koristi.
- Zadržan fallback: Clipboard API → privremeni textarea copy → prompt.

### v2.6
- Dodatno grafički ujednačen kompletan javni obrazac: kartice, tipografija, fokusi polja, dugmad, sažeti prikazi i mobilni razmaci.
- Mobilni prikaz je još kompaktniji bez smanjivanja čitljivosti.
- Dodan autosave nacrta u browser `localStorage`.
- Nacrt se automatski čuva nakon izmjena, pri odlasku taba u pozadinu i pri zatvaranju stranice.
- Ako korisnik kasnije ponovo otvori formu na istom uređaju/browseru, aplikacija ponudi „Nastavi nacrt“ ili „Obriši nacrt“.
- Nacrt se briše nakon uspješnog novog slanja.
- Kod uređivanja već poslanog trajnog unosa autosave nacrta se ne koristi, jer su ti podaci već vezani za serverski trajni link.
- Dodane su diskretne toast poruke za akcije oko nacrta.

### v2.5.3
- Ispravljeno dugme „Kopiraj privatni link“ u admin detalju.
- Kopiranje sada koristi sigurniji `data-private-url` pristup.
- Ako Clipboard API nije dostupan, koristi fallback kopiranje, a zatim prompt kao posljednju opciju.

### v2.5.2
- Kada se skupe sekcije „Otac“ i „Majka“, naslov sada prikazuje i uneseno ime i prezime.
- Primjer: „Otac — Pero Perić“ i „Majka — Mara Marić“.
- Naslov se ažurira uživo dok se upisuju podaci.
- Mali CSS dodatak da sažeti naslovi ljepše stanu na telefonu.

### v2.5.1
- Dodatno smanjen i zbijen mobilni prikaz: manji naslovi, dugmad, polja i razmaci.
- Kartice djece osnovne porodice automatski prikazuju uneseno ime i prezime djeteta.
- Kad je kartica djeteta sklopljena, odmah je jasno koje je dijete obrađeno.

### v2.5
- Sekcija „Ko šalje podatke?“ više nema dugme za skupljanje.
- Mala sekcija „Osnovna porodica / Vrsta veze“ ostaje otvorena i vizuelno je kompaktnija.
- Neutralno dugme za završetak ostalih sekcija sada se zove „Dalje“.
- Klik na „Dalje“ skupi trenutnu sekciju i automatski pomjeri ekran na sljedeću sekciju.
- Skrol je podešen tako da korisnik i dalje vidi dio upravo završene sekcije, a sljedeća sekcija dolazi u prvi plan.
- Ista logika radi i za kartice djece osnovne porodice.
- Mobilna verzija ima manje dugmad, manje vertikalne razmake i kompaktnija polja, kako forma ne bi bila nepotrebno dugačka.

### v2.4.1
- Ispravljen pogrešan raspored iz v2.4: Partner / supružnik i Djeca ovog para više se ne pojavljuju u glavnom „Unosu porodice“.
- „Unos pojedinca“ sada pravilno sadrži Partner / supružnik i Djeca ovog para, po logici porodičnog unosa.
- „Dopuna i izvor“ je zasebna završna sekcija kod unosa pojedinca.
- Dugme za završavanje sekcije premješteno je na kraj sekcije.
- Kod porodica djece dugme za završavanje također je na dnu kartice.
- Sekcije se i dalje mogu ponovo otvoriti bez gubitka unesenih podataka.

### v2.4
- „Unos pojedinca“ sada ima sekciju Partner / supružnik.
- Partner ima ime, prezime, djevojačko prezime, nadimak, datum/mjesto rođenja, datum/mjesto smrti i vrstu veze.
- Dodana je dinamička sekcija „Djeca ovog para“ sa poljima ime i prezime, datum rođenja i mjesto rođenja.
- Novi podaci se prikazuju u pregledu prije slanja, trajnom pregledu, admin prikazu i TXT eksportu.
- Naknadno uređivanje preko privatnog trajnog linka podržava i partnera i djecu pojedinca.

### v2.3
- Trajni privatni link sada služi i za naknadno uređivanje postojećeg odgovora.
- Na trajnom pregledu dodano je dugme „Uredi podatke“.
- Uređivanje ne pravi novi odgovor: ažurira isti zapis i zadržava isti `public_id` / privatni link.
- Postojeći odgovori automatski rade sa ovom opcijom jer već imaju `public_id`.
- Admin detalj ima „Kopiraj privatni link“ i „Otvori kao korisnik“, pa admin može ponovo poslati link osobi koja ga je izgubila.
- Dodano je vrijeme posljednje izmjene (`updated_at`) uz automatsku migraciju postojeće SQLite baze.
- Kod izmjene je moguće dodati nove priloge; stari se zadržavaju. Ukupno je dozvoljeno najviše 10 priloga po odgovoru.
- Sekcije forme su i dalje otvorene po defaultu. Korisnik ih može ručno označiti kao završene i skupiti dugmetom „Završi sekciju“, pa ih ponovo otvoriti po potrebi.

### v2.2
- Dodano dugme „Preuzmi TXT“ u detaljnom admin prikazu svakog odgovora.
- TXT sadrži strukturirani izvještaj sa osnovnom porodicom, djecom, partnerima, potomcima, izvorom, napomenama i spiskom priloga.
- TXT je UTF-8 i pogodan je za arhiviranje u Nextcloud ili kopiranje podataka u Gramps.

### v2.1
- Dodana zajednička pristupna šifra za javnu formu (`FORM_ACCESS_PASSWORD`).
- Nakon ispravne šifre browser pamti pristup kroz potpisani HttpOnly cookie (`FORM_ACCESS_DAYS`, podrazumijevano 7 dana).
- Dodan `noindex, nofollow, noarchive` kroz HTML i HTTP `X-Robots-Tag`.
- Dodan rate limit za slanje obrazaca po IP adresi (`SUBMIT_RATE_LIMIT`, podrazumijevano 5 na sat).
- Admin login ostaje potpuno odvojen.
- Preporuka: postaviti `FORM_COOKIE_SECRET` kao poseban dugačak nasumičan tajni ključ.

### v2.0.1
- Ispravljen admin login: login stranica sada koristi postojeći `adminShell()` renderer.
- Riješena greška `page is not defined` na `/admin/login`.

### v2.0
- Admin više ne koristi browser HTTP Basic Auth.
- Dodana normalna stranica `/admin/login`.
- Dodano dugme „Odjavi se“ u admin panelu.
- Admin prijava koristi potpisani HttpOnly cookie sa rokom trajanja.
- Nakon odjave pristup `/admin` ponovo traži prijavu.
- Može se podesiti `ADMIN_SESSION_HOURS` (podrazumijevano 12).
- Preporuka: postaviti stabilan `ADMIN_SESSION_SECRET` u Docker environment da admin sesije ostanu važeće i nakon restarta kontejnera.

### v1.9
- Zadržana je jednostavna logika i skrol iz v1.6.
- Sekcije su vizuelno jasnije odvojene.
- Naslovi Otac, Majka, Djeca i ostale sekcije su naglašeniji.
- Kartice djece i njihovih porodica su urednije i lakše se skeniraju.
- Fokus na input polju je vidljiviji.
- Mobilni prikaz ima više prostora, veće zone za tap i bolji ritam skrolanja.
- Nema novih koraka, skrivenih sekcija ni dodatnog klikanja.

### v1.8
- Eksperimentalni collapsible pristup; kasnije napušten radi jednostavnosti.

### v1.7
- Eksperimentalni wizard; kasnije napušten jer je unos postao previše klik-heavy.

### v1.6
- Mobilni prikaz prilagođen za lakše popunjavanje prstom.
- Na telefonu većina polja ide u jednu kolonu.
- Veći tekst u labelama i inputima.
- Input polja i dugmad su viša i lakša za tap.
- Veći razmaci između polja i čitljiviji izvještaj.
- Desktop prikaz ostaje praktično nepromijenjen.

### v1.5
- Admin lista sada ima checkbox uz svaki odgovor.
- Dodano „Označi sve“.
- Dodano masovno „Obriši označene“ uz obaveznu potvrdu.
- Masovno brisanje briše i sve priložene fajlove vezane za označene odgovore.
- Nakon brisanja ostaješ u istom admin prikazu (Aktivni / Arhiva / Svi).

### v1.4
- Polje „Ko šalje podatke?“ kod unosa pojedinca premješteno je na početak forme.
- Upload sada podržava dodavanje fajlova u više navrata bez poništavanja ranije izabranih fajlova.
- Prikazuje se lista izabranih priloga sa nazivom i veličinom.
- Svaki prilog se može pojedinačno ukloniti prije slanja.
- Pregled prije slanja prikazuje i spisak priloga.
- Maksimalno 10 priloga po unosu.

### v1.3.1
- Nakon slanja, dugmad za čuvanje i trajni pregled prikazuju se odmah na vrhu potvrde.
- Kompletan izvještaj ostaje ispod tih dugmadi.
- Ispravljena oznaka verzije u footeru.

### v1.3
- Admin arhiva odgovora (Aktivni / Arhiva / Svi)
- Trajno brisanje odgovora zajedno sa uploadovanim fajlovima
- Vraćanje odgovora iz arhive
- Čistiji prikaz vrste veze u bloku Osnovna porodica

### v1.2
- Detaljni korisnički i trajni pregled sada prikazuje sve podatke djeteta osnovne porodice prije podataka supružnika/partnera.

## Porodični linkovi iz Gramps Weba (prva verzija)

U postojećem adminu otvori **Porodični linkovi → Napravi link iz Grampsa**.
Odaberi početnu porodicu i naziv primaoca. Aplikacija priprema zasebnu kopiju
te porodice, svih potomaka i njihovih partnera. Druge grane partnera ne prati.
Priprema je neaktivan nacrt: prvo pregledaj sadržaj, zatim aktiviraj link.
Rođak preko istog privatnog linka dopunjava osobe i dodaje djecu ili partnere.
Svaku osobu treba zasebno sačuvati. Izmjene ostaju sačuvane za nastavak.

Admin vidi poređenje s originalom i istoriju čuvanja, posljednju posjetu i
može isključiti ili ponovo aktivirati link. Original se ne osvježava preko
postojećih dorada. Nijedna dorada se automatski ne šalje u Gramps.

Podesi ove varijable u environmentu kontejnera i ponovo ga kreiraj:

```env
GRAMPS_URL=http://ADRESA_TVOG_SERVERA:5014
GRAMPS_USER=korisnik-za-citanje
GRAMPS_PASSWORD=njegova-lozinka
```

Koristi poseban Gramps nalog s pravom čitanja podataka koje želiš podijeliti.
Adresa mora biti dostupna iz kontejnera (localhost u kontejneru nije host).
Lozinka i pristupni token nikada se ne šalju rođaku niti se čuvaju u linku.
Za pristup rođaka koristi HTTPS. Ko ima link može čitati i uređivati tu granu.
Postojeći javni obrasci i odgovori ostaju nepromijenjeni.

Prva verzija priprema imena, rođenje i smrt s mjestima, bilješke, pregled
ostalih događaja i porodične veze. Osnovni podaci i bilješke se uređuju;
ostali događaji se prikazuju kao kontekst, a ispravke im se mogu opisati u
napomenama. Izmjene veza/brisanjem postojećih osoba i prenos medijskih fajlova
nisu uključeni. Nije riječ o potpunom Gramps editoru ili sinhronizaciji.
Podaci i istorija linkova čuvaju se u istoj SQLite bazi i uključeni su u backup.

### Kretanje kroz porodičnu granu

Link otvara hijerarhiju porodica i potomaka, sa prezimenom ispred imena.
Grane se otvaraju strelicom; klik na osobu otvara samo njen obrazac.
Pretraga obuhvata osobe unutar tog linka. Isti pregled radi na ranije
pripremljenim linkovima bez ponovnog uvoza i bez promjene sačuvanih podataka.

### Praćenje obrade porodičnih linkova

U admin pregledu linkova vide se otvorenost linka, status obrade, broj novih i izmijenjenih osoba i porodica, zadnje čuvanje i ime koje je uneseno uz izmjenu. Detalji linka prikazuju trenutne razlike u odnosu na podatke pripremljene iz Grampsa te istoriju čuvanja.

Rođak može na svojoj stranici označiti da je završio obradu; administrator zatim može označiti prijedloge kao pregledane. Nova izmjena nakon završetka ili pregleda vraća status na „U toku”. Oznaka pregledano ne prenosi podatke u Gramps. Podaci i statusi čuvaju se u postojećoj bazi; tabela za statuse stvara se automatski pri pokretanju. Imena unosilaca su upisana ručno i nisu potvrđeni nalozi.

Na listi i u detalju linka prikazuje se početna porodica i dostupni Gramps ID-ovi. Detalji najprije izdvajaju posljednju stvarnu promjenu, a zatim sve promjene od pripreme. Uz osobu se prikazuje put od početne porodice i roditelji, kada su poznati; naziv osobe otvara njene podatke.

U admin pregledu porodično stablo označava izmijenjene osobe, nove osobe i grane sa promjenama. Oznake blago pulsiraju; kretanje se isključuje ako korisnik ima podešenu opciju smanjenog kretanja. Prečice i dugmad „Prethodna” / „Sljedeća” vode kroz promijenjene osobe i porodice; odabirom se otvaraju konkretni podaci, odnosno članovi porodice. Tekstualni izvještaj ostaje dostupan u sklopljenom dijelu.

Kada administrator označi obradu pregledanom, oznake prestaju i sljedeći pregled ističe samo promjene nakon te tačke. Potpuni izvještaj prema podacima iz Grampsa i istorija ostaju dostupni.

Osoba dodana putem linka može se ukloniti na njenom obrascu uz potvrdu; njene veze iz linka se uklanjaju. Podaci iz Grampsa ostaju nepromijenjeni i osobe iz izvornog uvoza ne mogu se obrisati. Uklanjanje je zaustavljeno ako bi djeca ostala bez jedinog upisanog roditelja.

Za slanje aktivnog porodičnog linka, u **Admin → Porodični linkovi** odaberi **Kopiraj link** i pošalji adresu rođaku. Dugme i polje nalaze se i u detaljima linka. Puna adresa koristi domenu kojom je administrator otvorio aplikaciju, zato pristupi aplikaciji adresom koju rođak također može otvoriti. Ako kopiranje nije dostupno, označi i ručno kopiraj prikazanu adresu. Isključen link se ne može koristiti dok se ponovo ne aktivira.

Za trajno brisanje napravljene grane izaberi **Admin → Porodični linkovi → Obriši link** i potvrdi brisanje. Time se brišu i sve dorade i istorija tog linka; drugi linkovi i Gramps nisu pogođeni. Ako želiš sačuvati dorade, umjesto toga isključi link. Ako su izmjene sačuvane nakon otvaranja potvrde, pregledaj ih prije ponovnog pokušaja.

Prilikom izrade nove porodice u porodičnom linku može se unijeti partner i više djece s osnovnim podacima. Nakon čuvanja odaberi dijete u porodici da dopuniš njegove podatke ili nastaviš njegovu granu. U pregledniku s uključenim JavaScriptom otvorene grane i položaj se nakon čuvanja pokušavaju vratiti u istoj kartici preglednika.

### Isti obrazac za dopunu porodične grane

Poslani link sada odmah otvara porodični pregled za dopunu, počevši od početne porodice. To je glavni ekran za rad s podacima. **Mapa cijele grane** služi samo za pronalaženje osobe: koristi isti izgled i redoslijed imena kao obrazac, a klik na ime otvara isti porodični pregled. Stari linkovi s pretragom ili fokusom i dalje otvaraju mapu; nijedan novi link nije potreban.

Iz druge porodice dostupni su povratak na početnu i veza do roditeljske porodice. Naslov prati odabranu porodicu i pri kretanju kroz potomke na istoj stranici. **Status obrade** je dostupan uz obrazac; završetak obrade vraća na odabranu porodicu i nije dozvoljen dok postoje nesačuvane izmjene. Oznake promjena i administratorski pregled ostaju očuvani.

Odabirom osobe u privatnom linku otvara se sažet pregled njene porodice: kartice prikazuju imena, poznate osnovne podatke, partnera i broj djece. **Dopuni osobu** otvara samo odabrani unos, s istim poljima i načinom čuvanja kao u postojećem obrascu. Samo jedan unos je otvoren; **Više podataka** skriva rjeđa polja, a poznate vrijednosti ostaju sačuvane i kada su polja sklopljena.

**Šta nedostaje u ovoj porodici** nudi direktan odlazak do praznog datuma ili mjesta rođenja. To su opcione dopune, a ne obavezna polja; datumi smrti se ne traže za svaku osobu. **Porodica** otvara samo porodicu odabranog djeteta. Povratak vodi na prethodnu porodicu ili početni par, bez ponovnog učitavanja i gubitka unosa. Prazan red djeteta se više ne otvara sam; dijete se dodaje izričitim dugmetom.

**Vrati se na pregled** sklapa unos, ali ga ne čuva. Oznaka **Izmijenjeno · još nije sačuvano** i donje dugme **Pregledaj i sačuvaj** razdvajaju uređivanje od čuvanja. Poslije pregleda, **Sačuvaj izmjene u linku** čuva kopiju i zadržava izabranu porodicu i položaj stranice. Ime osobe koja dopunjava podatke unosi se pri dnu prije čuvanja.

Pregled prije čuvanja prikazuje samo nove izmjene iz trenutnog unosa, grupisane po porodicama: stare i nove vrijednosti, nove osobe te dodane ili uklonjene veze. **Ispravi** vodi direktno do odgovarajuće osobe ili porodice, bez gubitka unosa. Uklanjanje djeteta iz porodice je posebno opisano kao uklanjanje veze; osoba ostaje u linku. Obrazac je za vrijeme pregleda sklonjen, a pregled se skroluje zajedno sa stranicom, bez dodatnog unutrašnjeg prozora. Ako nema izmjena ili pregled ne prođe provjeru, čuvanje nije omogućeno.

Pregled koristi iste provjere i obradu kao čuvanje (`form-preview`), ali radi nad kopijom u memoriji i ne mijenja podatke, reviziju ni istoriju. Poslije uspješnog čuvanja naredni pregled poredi unos s upravo sačuvanim stanjem. Sukob revizija se prikazuje prije potvrde, dok uneseni podaci ostaju u obrascu.

Za druge porodice iste osobe služe veze u vrhu obrasca; **Drugi partner / druga veza** uz prvu osobu otvara prazan unos za dodatnu vezu. Primjeri imena i datuma se ne prikazuju u praznim poljima privatnog linka.

Uklanjanjem kartice djeteta uklanja se veza s otvorenim parom, dok osoba i njene druge porodice ostaju sačuvane. Odvojene porodice i osobe dostupne su u stablu i pretrazi. Nova porodica i nova osoba mogu se ukloniti uz potvrdu; uvezene osobe i porodice ostaju zaštićene.

Prilozi se u porodičnom linku još ne dodaju. Izmjene ostaju u kopiji linka za administratorski pregled; ništa se automatski ne šalje u Gramps.

### Vrsta partnerske veze iz Grampsa

Uvoz prenosi Grampsov tip porodične veze: **Brak**, **Vanbračna zajednica**, **Registrovano partnerstvo**, **Nepoznato** ili prilagođeni naziv. Vrsta veze je vidljiva uz naslov odabrane porodice, na karticama potomaka i u mapi grane. Nepoznat ili nedostajući tip se ne pretvara automatski u brak na osnovu djece ili događaja. Prilagođeni nazivi ostaju izabrani u obrascu i ne brišu se prilikom dopune drugih podataka.

Pri pokretanju se starim linkovima dopunjava ranije izostavljena vrsta veze iz njihovog sačuvanog izvornog Gramps zapisa. Dopuna obuhvata početni, radni i sačuvane istorijske preglede, tako da ne stvara novu korisničku izmjenu niti mijenja reviziju ili status obrade. Postojeće ispravke se čuvaju; prazna vrijednost nakon ranije izričite izmjene ostaje prazna. Ako izvorni tip nije sačuvan, podatak ostaje neupisan. Ponovno pokretanje ne ponavlja dopunu, a izvorna Gramps baza se ne mijenja.

### Potomci kroz proizvoljan broj koljena

Svaka kartica djeteta sada ima iste mogućnosti: podatke osobe, partnera, vlastitu djecu i njihove naredne porodice. To važi i za običan unos i za kopiju iz Grampsa. Nema unaprijed zadanog posljednjeg koljena.

**Otvori ovu porodicu** izdvaja odabranu porodicu za rad bez sužavanja obrasca kroz sve prethodne generacije. **Prikaži cijelu porodicu** vraća puni prikaz, bez gubitka unosa. Dublje kartice su po početku sklopljene.

Pregled, trajni odgovor, administratorski prikaz i TXT izvoz prate sve unesene generacije. Stari sačuvani zapisi unučadi s jednim poljem za ime ostaju čitljivi. Zaštite obima podataka i sukoba čuvanja i dalje važe.

### Dopuna veze i porodičnih napomena

U porodičnom linku vrsta veze je odmah uz kartice partnera, dostupna u kratkom izboru bez otvaranja osobe. Izvor i napomena prikazuju sažetak, a klik otvara samo pripadajuće polje na istom mjestu. Isti raspored važi i za otvorenu porodicu potomka. Izmjene i dalje prolaze kroz pregled prije čuvanja u kopiji grane.

### Osvježavanje skripti nakon nadogradnje

Porodični pregled i mapa koriste adrese skripti i stilova sa oznakom sadržaja (`?v=...`). Nakon nadogradnje nova datoteka dobija novu adresu, pa preglednik ili posrednički keš ne nastavlja koristiti staru skriptu. Otvorenu stranicu treba ponovo učitati. Ako je prije ove ispravke ostao stari prikaz, na računaru jednom koristite Ctrl+F5.

### Dopuna iz perspektive rođaka

Provjeren je tok otvaranje linka → osoba i porodica → dopuna → pregled izmjena → čuvanje → završetak dopune, uključujući telefon, povratak iz mape i greške pri slanju.

- Jedno polje „Tvoje ime i prezime” koristi se za čuvanje, završetak dopune i uklanjanje. Ime se pamti u istoj kartici preglednika, zasebno za svaki link; ne preuzima se ime prethodnog rođaka sa servera.
- Status je kratak podatak u zaglavlju. „Pregledaj izmjene” i „Završi dopunu” nalaze se zajedno. Završetak je moguć i bez izmjena, a nakon čuvanja ostaje jasna potvrda. Završetak ne učitava stranicu ponovo.
- Dijete bez partnera ima neposrednu opciju „Dodaj partnera”. Porodice potomaka i dalje se čuvaju u istoj kopiji grane.
- Odustajanje od novog reda i vraćanje uklonjenog djeteta ne ostavljaju lažan status nesačuvanih izmjena. „Vrati” vraća posljednje uklanjanje do čuvanja; osobe i njihovi podaci ostaju u kopiji kad se uklanja samo veza.
- Uklanjanje djeteta zadržava otvorenu roditeljsku porodicu. Opcije za uklanjanje porodice ili osobe prate stvarni trenutni izbor; blokirane su dok ima nesačuvanih izmjena. Uvezene osobe i porodice ostaju zaštićene postojećim pravilima.
- Ponovni zahtjev za završetak iste revizije čuva postojeći status administratorskog pregleda.

Daljnje poboljšanje: upozorenje na moguće duplikate prije dodavanja nove osobe i izbor odgovarajuće postojeće osobe. Jednako ime samo po sebi nije dovoljan razlog za automatsko spajanje.

### Završetak unosa djeteta

„Gotovo — dodaj u porodicu” zatvara mali obrazac tek kad osoba ima ime. Novi član ostaje označen „Novo · nije sačuvano” do pregleda i čuvanja. Pregled prikazuje jednu karticu za dodavanje djeteta, sa porodicom kojoj pripada i opcijama „Ispravi” i „Odustani od dodavanja”. Uklanjanje je neposredno na kartici osobe; „Vrati” ostaje dostupan prije čuvanja.

Dodavanje drugog partnera otvara jasno označenu novu porodicu i odmah polje novog partnera. „Odustani” vraća na prethodno odabranu porodicu; nesačuvane izmjene štiti postojeće upozorenje pri napuštanju.

Brisanje na kartici djeteta namijenjeno je samo naknadno dodanoj osobi: nesačuvani unos se otkazuje, a sačuvano dodano dijete briše se iz kopije linka sa svojim vezama. Uvezena djeca nemaju tu akciju. Brisanje traži potvrdu i čuvanje ostalih izmjena; postojeća zaštita jedinog roditelja sa djecom ostaje aktivna.

U otvorenom unosu djeteta bez partnera postoji samo jedna opcija za početak unosa partnera. Vrsta veze i prazan blok porodičnih napomena pojavljuju se tek kad se otvori unos partnera ili već postoje partner, djeca ili odgovarajući podaci. Sačuvane vrijednosti ostaju očuvane.

### Novi krug dopuna preko istog linka

U admin pregledu linka nalazi se „Usklađivanje s Grampsom”:

1. Izaberi **Zaključaj za prenos u Gramps**. Ranije otvoreni obrasci više ne mogu čuvati promjene.
2. Pregledaj dopune i ručno ih prenesi u Gramps. Ova aplikacija ne piše u Gramps.
3. Izaberi **Pripremi zamjenu iz Grampsa**, provjeri početnu porodicu i uvezi za pregled. Ako se identitet početne porodice promijenio, izaberi novu odgovarajuću porodicu.
4. Pregledaj broj osoba i porodica i njihove veze. Potvrdi da su potrebne dopune prenesene, pa izaberi **Arhiviraj staro i zamijeni iz Grampsa**. Odustajanje zadržava postojeće podatke i zaključavanje.
5. Izaberi **Otključaj za nove dopune**. Rođak nastavlja preko iste adrese i treba ponovo otvoriti stranicu.

Zamjena prepisuje početnu i radnu kopiju novim uvozom. Stare dopune se ne spajaju nazad s uvozom. Istorija, statusi i oznake prethodnog kruga premještaju se u arhivu i brišu iz aktivnog pregleda. Arhivu prethodnog stanja možeš preuzeti kao JSON u adminu. Revizije ostaju rastuće kako stari obrasci ne bi prepisali novi uvoz.

Priprema uvoza ne mijenja aktivne podatke. Greška u Grampsu, nepotpuna grana ili promjena zaključavanja/revizije tokom pripreme blokiraju zamjenu. Potvrda je jednokratna; arhiviranje i zamjena izvršavaju se u jednoj SQLite transakciji. Link ostaje zaključan do posebnog otključavanja, a postojeće uključeno/isključeno stanje i token se čuvaju.

Nove kolone i tabele uvode se idempotentno pri pokretanju aplikacije. Arhive i pripreme nalaze se u istoj SQLite bazi u trajnom direktoriju podataka, pa ulaze u postojeći backup baze. Trajno brisanje linka briše i njegove arhive.

Admin pregled pojedinačnog linka grupiše status i dijeljenje s tokom prenosa u Gramps u kompaktan vrh stranice. Postavke, datumi i arhive su u manjim sklopivim opcijama. Lista promjena je sklopiva kako bi stablo bilo dostupno bez prolaska kroz dugačke izvještaje.
