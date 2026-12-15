# Sistem Rezervimesh

Platformë për bizneset lokale në Shqipëri (restorante, berberë dhe biznese të tjera shërbimi). Mbulon kartat e besnikërisë dhe vizitat, faturimin sipas përdorimit dhe shitjet (CRM). Rezervimet mund të shtohen më vonë. Backend-i është ERPNext.

> Statusi: faza e planifikimit dhe dizajnit. Skeleti i aplikacionit web është në `web/`.

## Funksionalitetet

### Të vendosura (nga plani i ERP-së)

| Moduli | Rrjedha |
|---|---|
| CRM dhe shitjet | Lead → Opportunity → Quotation → Sales Order |
| Bizneset dhe degët | Subjekti faturues → Biznesi → Degët → Stafi i autorizuar |
| Kartat dhe shpërblimet | Programi → Karta e klientit → Vizitat → Shpërblimi i fituar ose i përdorur |
| Faturimi sipas përdorimit | Marrëveshja → Vizitat neto për periudhën → Pasqyra mujore → Fatura → Pagesa |
| Instagram | Llogaria profesionale e IHK → Biseda → Lead ose Contact → Përgjegjësi i shitjeve |
| Korrigjimi i vizitave | Rregulla korrigjimi me gjurmë auditimi: kush ndryshoi çfarë dhe pse |
| Raportet | Sipas biznesit dhe sipas degës |

Plani i ERP-së përcakton 11 DocType, tabelat e tyre bijë dhe lejet për çdo rol. Dokumenti me fushat e detajuara ende nuk është në këtë repo.

### Ndërfaqet

| Ndërfaqja | Kush e përdor | Pajisja |
|---|---|---|
| ERPNext Desk | Operatorët e IHK | Kompjuter |
| Portali për pronarin | Pronarët e bizneseve | Kryesisht kompjuter, responsive |
| Paneli i degës | Menaxherët e degëve | Kompjuter ose tablet |
| Ekrani i banakut | Stafi në banak | Tablet ose monitor, me tekst të madh |
| Karta QR e klientit | Klientët | Telefon |

### Ende të pavendosura

- **Rezervimet:** rezervimi i tavolinave në restorant dhe i orareve te berberi. Kjo ishte ideja fillestare, por plani i ERP-së nuk e përfshin.

## Lokalizimi

- Shqip (sq-AL) për të gjithë tekstin e ndërfaqes, me mbështetje të plotë për ë dhe ç
- Datat në formatin DD.MM.VVVV, ora në formatin 24-orësh, java fillon të hënën
- Monedha në lekë (ALL), p.sh. `12.400 L`
- Numrat e telefonit me prefiksin +355
- TVSH 20% e shfaqur në fatura dhe pasqyra (duhet konfirmuar)

## Teknologjitë

| Shtresa | Zgjedhja | Statusi |
|---|---|---|
| ERP dhe backend | ERPNext mbi Frappe Framework (Python, MariaDB, Redis) | E vendosur |
| Ndërfaqja e brendshme | ERPNext Desk, me temën tonë, kartat e workspace dhe formatet e printimit | E vendosur |
| Portali i pronarit, paneli i degës, ekrani i banakut, karta e klientit | Aplikacion web më vete që komunikon me ERPNext përmes API-ve të tij (REST) | E vendosur |
| Framework-u i frontend-it | Next.js (React) | E vendosur |
| Mënyra e ofrimit të kartës së klientit | Faqe web që hapet nga kodi QR | E vendosur |
| Hostimi | Në serverin tonë (self-hosted): si ERPNext ashtu edhe aplikacioni web | E vendosur |
| Integrimi me Instagram | Mesazhet e llogarisë profesionale në Instagram kalojnë te Lead dhe Contact në ERPNext | E vendosur, metoda e hapur |
| Dizajni | Figma: sistemi i dizajnit dhe demo e klikueshme | Në punë |
| Kontrolli i versioneve | GitHub: `DashnorDiko/sistem-rezervimesh` | I konfiguruar |

## Pyetje të hapura

1. A përfshihen rezervimet (tavolinat, oraret te berberi)?
2. Çfarë do të thotë "IHK"? Këtu trajtohet si kompania operatore që menaxhon ERPNext.
3. A është konfirmuar TVSH 20% për çdo klient?
4. Shtoni dokumentin e plotë me 11 DocType dhe fushat e tyre.
5. Si do të identifikohen përdoruesit e aplikacionit web përballë ERPNext (llogari ERPNext për çdo pronar/staf, apo një backend ndërmjetës me çelës API)?

## Zhvillimi

Aplikacioni web (Next.js) ndodhet në dosjen `web/`. Kërkohet Node.js 20 ose më i ri.

1. **Instalimi**

   ```bash
   cd web
   npm install
   ```

2. **Lidhja me ERPNext.** Kopjoni `web/.env.example` si `web/.env.local` dhe plotësoni vlerat:

   ```bash
   cp .env.example .env.local
   ```

   - `ERPNEXT_URL`: adresa e ERPNext, pa `/` në fund, p.sh. `https://erp.shembull.al`
   - `ERPNEXT_API_KEY` dhe `ERPNEXT_API_SECRET`: në ERPNext hapni përdoruesin që do të përdorë aplikacioni, pastaj **Settings → API Access → Generate Keys**

   `.env.local` nuk shtohet kurrë në git. Çelësat përdoren vetëm në server dhe nuk arrijnë kurrë te shfletuesi.

3. **Nisja**

   ```bash
   npm run dev
   ```

   Aplikacioni hapet në http://localhost:3000. Nëse mungon ndonjë variabël, serveri e shkruan emrin e saj në terminal që në nisje.

4. **Kontrolli i lidhjes.** Hapni http://localhost:3000/api/health
   - `{"ok":true,"user":"..."}`: lidhja funksionon, dhe `user` është përdoruesi i ERPNext që i përket çelësit.
   - `{"ok":false,"error":"..."}`: mesazhi tregon çfarë nuk shkon (variabël që mungon, çelës i refuzuar, ERPNext i paarritshëm).

Kontrollet e kodit:

```bash
npm run lint
npm run typecheck
npm test
```
