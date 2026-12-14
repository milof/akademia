/* Misje Akademii Arkuszy. Przez cały kurs dziecko buduje arkusz sklepu z rzeczami z domu (Vinted, OLX):
   plik „Sklep treningowy” na danych przykładowych, a w dwóch ostatnich misjach własny plik „Mój sklep”.

   Na górze są dane sklepu i mały pomocnik. Z tych samych danych powstają tabelki do wklejenia (pole `copy`)
   i obrazki arkusza przy krokach (widok(), widokPulpitu()), więc liczby na obrazkach zawsze zgadzają się z tym,
   co dziecko zobaczy u siebie. Zmieniasz rzecz albo cenę w RZECZY: zmienia się wszędzie.

   Każdą misję prowadzi Kratek, gadająca komórka (od grudnia 2026). Misja ma `why` i `flow` z klockami:
   dymki rozmowy, kroki, zagadki „zgadnij, zanim zrobisz”, karty z kawałkami formuły. Opis klocków jest
   w arkusze/js/app.js przy blocksHTML. Misja żyje we własnej funkcji, żeby jej obrazki (IMG) i kroki (K)
   nie mieszały się z innymi misjami.

   Kolejność misji ustala spis.js. Formatowanie w treści: **gruby**, `kod`, [[klawisz]], {{pozycja menu}}.
   `copy` w kroku: formuła albo tabelka (kolumny rozdzielone tabulatorem, wiersze nową linią).
   `realWorld`: ramka „Kto tego używa naprawdę” pod „Po co to”. */
window.ARKUSZE = window.ARKUSZE || {};
window.ARKUSZE.missions = window.ARKUSZE.missions || [];
(function () {
  var M = window.ARKUSZE.missions;

  /* ---------- Dane sklepu ---------- */
  // Karta Magazyn. Kolumny A–K wkleja dziecko, kolumny L–R liczą formuły z kolejnych misji.
  var NAGLOWKI = { A: 'Nr', B: 'Rzecz', C: 'Kategoria', D: 'Stan', E: 'Cena nowej', F: 'Moja cena', G: 'Platforma',
    H: 'Status', I: 'Zdjęcia', J: 'Wystawione', K: 'Sprzedane', L: 'Taniej o', M: 'Propozycja', N: 'Ocena ceny',
    O: 'Dni do sprzedaży', P: 'Tytuł', Q: 'Opis', R: 'Na rynku' };
  var KOLUMNY = 'ABCDEFGHIJKLMNOPQR'.split('');
  // Nr, Rzecz, Kategoria, Stan, Cena nowej, Moja cena, Platforma, Status, Zdjęcia, Wystawione, Sprzedane
  var RZECZY = [
    [1, 'Harry Potter i Kamień Filozoficzny', 'książki', 'dobry', 49.9, 15, 'Vinted', 'sprzedane', true, '19.10.2026', '23.10.2026'],
    [2, 'Dziennik cwaniaczka 1', 'książki', 'bardzo dobry', 39.9, 12, 'Vinted', 'sprzedane', true, '19.10.2026', '21.10.2026'],
    [3, 'LEGO City Posterunek policji', 'zabawki', 'jak nowy', 299, 150, 'OLX', 'wystawione', true, '20.10.2026', ''],
    [4, 'Auto zdalnie sterowane', 'zabawki', 'dobry', 149, 50, 'OLX', 'wystawione', true, '22.10.2026', ''],
    [5, 'Gra planszowa Dobble', 'gry', 'bardzo dobry', 69.9, 30, 'Vinted', 'sprzedane', true, '22.10.2026', '29.10.2026'],
    [6, 'Mario Kart 8 na Switcha', 'gry', 'bardzo dobry', 249, 140, 'Vinted', 'zarezerwowane', true, '26.10.2026', ''],
    [7, 'Słuchawki bezprzewodowe', 'elektronika', 'dobry', 199, 70, 'OLX', 'wystawione', true, '26.10.2026', ''],
    [8, 'Smartwatch dla dzieci', 'elektronika', 'ślady użycia', 249, 60, 'OLX', 'w domu', false, '', ''],
    [9, 'Puzzle 1000 elementów', 'zabawki', 'jak nowy', 59.99, 25, 'Vinted', 'sprzedane', true, '27.10.2026', '09.11.2026'],
    [10, 'Atlas zwierząt', 'książki', 'dobry', 79, 20, 'Vinted', 'wystawione', true, '28.10.2026', ''],
    [11, 'Hulajnoga', 'zabawki', 'ślady użycia', 199, 60, 'OLX', 'sprzedane', true, '29.10.2026', '31.10.2026'],
    [12, 'Pad do konsoli', 'elektronika', 'bardzo dobry', 279, 120, 'OLX', 'wystawione', true, '02.11.2026', ''],
    [13, 'Magiczne drzewo, 3 tomy', 'książki', 'dobry', 89.7, 30, 'Vinted', 'wystawione', true, '03.11.2026', ''],
    [14, 'Gra planszowa Monopoly', 'gry', 'dobry', 129, 45, 'Vinted', 'w domu', true, '', ''],
    [15, 'Figurki dinozaurów', 'zabawki', 'ślady użycia', 89, 25, 'Vinted', 'wystawione', true, '04.11.2026', ''],
    [16, 'Głośnik Bluetooth', 'elektronika', 'bardzo dobry', 159, 70, 'OLX', 'sprzedane', true, '04.11.2026', '06.11.2026'],
    [17, 'Minecraft na Switcha', 'gry', 'bardzo dobry', 99, 50, 'Vinted', 'sprzedane', true, '05.11.2026', '10.11.2026'],
    [18, 'LEGO Technic', 'zabawki', 'dobry', 199, 90, 'OLX', 'w domu', false, '', ''],
    [19, 'Kalkulator naukowy', 'elektronika', 'jak nowy', 69, 30, 'Vinted', 'wystawione', true, '06.11.2026', ''],
    [20, 'Kajko i Kokosz, komiks', 'książki', 'bardzo dobry', 39.99, 15, 'Vinted', 'sprzedane', true, '09.11.2026', '10.11.2026']
  ];
  // Karta Ceny: po pięć cen podobnych ogłoszeń (misja „ceny”). Rzecz nr 6 dochodzi w misji „karty”.
  var CENY = { 3: [120, 140, 160, 135, 199], 4: [35, 40, 55, 45, 60], 7: [60, 75, 80, 65, 90],
    12: [110, 130, 150, 125, 140], 14: [40, 50, 45, 60, 35], 18: [80, 95, 110, 85, 100] };
  var CENY_NR_6 = [120, 130, 135, 150, 125];
  var KATEGORIE = ['książki', 'zabawki', 'gry', 'elektronika'];
  var CEL = 300; // przykładowy cel oszczędzania na Pulpicie (misja „pulpit”)

  /* ---------- Pomocnik ---------- */
  function od(a, b) { var t = []; for (var i = a; i <= b; i++) t.push(i); return t; }
  function liczba(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
  function zl(x) {
    var s = (Math.round(x * 100) / 100).toFixed(2).split('.');
    return s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ',' + s[1] + ' zł';
  }
  function procent(x) { return (Math.round(x * 10000) / 100).toFixed(2).replace('.', ',') + '%'; }
  function dzien(s) { var p = s.split('.'); return Date.UTC(+p[2], +p[1] - 1, +p[0]); }
  function mediana(a) {
    var b = a.slice().sort(function (x, y) { return x - y; }), n = b.length;
    return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2;
  }
  function suma(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  // Jeden wiersz Magazynu ze wszystkimi kolumnami, także tymi z formuł.
  function wiersz(r, o) {
    o = o || {};
    var pct = o.pct == null ? 0.5 : o.pct, ceny = o.ceny || CENY;
    var w = { A: r[0], B: r[1], C: r[2], D: r[3], E: r[4], F: r[5], G: r[6], H: r[7], I: r[8], J: r[9], K: r[10] };
    w.L = w.E - w.F;
    w.M = w.E * pct;
    w.N = w.F > w.M ? 'za drogo?' : 'ok';
    w.O = w.K ? (dzien(w.K) - dzien(w.J)) / 864e5 : '';
    w.P = w.B + ' - stan ' + w.D;
    w.Q = 'Sprzedam: ' + w.B + '. Stan: ' + w.D + '. Cena: ' + liczba(w.F) + ' zł.';
    w.R = ceny[w.A] ? mediana(ceny[w.A]) : (o.bledy ? '#N/A' : '');
    return w;
  }
  function pokaz(k, v) {
    if (v === '' || v == null) return '';
    if (k === 'I') return v ? '☑' : '☐';
    if ('EFLMR'.indexOf(k) >= 0 && typeof v === 'number') return zl(v);
    return typeof v === 'number' ? liczba(v) : String(v);
  }
  /* Podgląd karty Magazyn: kolumny od A do `o.do`, wiersze z numerami `o.nry` (domyślnie 1–5).
     `o.puste`: kolumny jeszcze niewypełnione na tym etapie kursu. `o.zmiany`: { nr: { F: 140 } }. */
  function magazyn(o) {
    o = o || {};
    var kol = KOLUMNY.slice(0, KOLUMNY.indexOf(o.do || 'F') + 1), puste = o.puste || [];
    var rows = [kol.map(function (k) { return NAGLOWKI[k]; })];
    (o.nry || od(1, 5)).forEach(function (nr) {
      var r = RZECZY[nr - 1].slice(), z = (o.zmiany || {})[nr];
      if (z) 'ABCDEFGHIJK'.split('').forEach(function (k, i) { if (z[k] !== undefined) r[i] = z[k]; });
      var w = wiersz(r, o);
      rows.push(kol.map(function (k) { return puste.indexOf(k) >= 0 ? '' : pokaz(k, w[k]); }));
    });
    return rows;
  }
  // Tekst do wklejenia: wybrane kolumny wybranych rzeczy, liczby z przecinkiem.
  function wklej(kol, nry, naglowek) {
    var linie = naglowek ? [kol.map(function (k) { return NAGLOWKI[k]; }).join('\t')] : [];
    nry.forEach(function (nr) {
      var w = wiersz(RZECZY[nr - 1]);
      linie.push(kol.map(function (k) { return typeof w[k] === 'number' ? liczba(w[k]) : w[k]; }).join('\t'));
    });
    return linie.join('\n');
  }
  /* Wycinek Magazynu do obrazka przy kroku: wybrane kolumny (`kol`) i wiersze arkusza (`wiersze`, np. [2, 3, 20, 21]).
     Wiersz 1 z nagłówkami jest zawsze, bo w Magazynie jest przypięty. `pusto(k, w)`: komórki, których dziecko
     jeszcze nie wypełniło na tym etapie (także nagłówki, w = 1). `zmiany`: { 2: { F: 20 } } po numerze wiersza.
     `wartosc(k, w, v)`: podmiana tego, co widać. Pola caption, fx, sel, marks, pins, editing idą wprost do podglądu. */
  function widok(o) {
    var pusto = o.pusto || function () { return false; };
    var rows = [o.kol.map(function (k) { return pusto(k, 1) ? '' : NAGLOWKI[k]; })];
    o.wiersze.forEach(function (w) {
      var r = RZECZY[w - 2].slice(), z = (o.zmiany || {})[w];
      if (z) 'ABCDEFGHIJK'.split('').forEach(function (k, i) { if (z[k] !== undefined) r[i] = z[k]; });
      var x = wiersz(r);
      rows.push(o.kol.map(function (k) {
        var v = pusto(k, w) ? '' : pokaz(k, x[k]);
        return o.wartosc ? o.wartosc(k, w, v) : v;
      }));
    });
    var s = { head: true, cols: o.kol, rowNums: [1].concat(o.wiersze), rows: rows };
    ['caption', 'fx', 'sel', 'marks', 'pins', 'editing', 'note'].forEach(function (p) { if (o[p] !== undefined) s[p] = o[p]; });
    return s;
  }
  // Znaczniki dla wielu komórek naraz: znaki('A', 14, 21, 'drag') → { A14: 'drag', …, A21: 'drag' }.
  function znaki(kol, od_, do_, klasa, dokad) {
    var m = dokad || {};
    for (var w = od_; w <= do_; w++) m[kol + w] = klasa;
    return m;
  }
  // Liczby z Pulpitu, policzone z danych.
  var W = RZECZY.map(function (r) { return wiersz(r); }), CENA = W.map(function (w) { return w.F; });
  function gdzie(k, v) { return W.filter(function (w) { return w[k] === v; }); }
  function ileGdzie(k, v) { return gdzie(k, v).length; }
  function sumaGdzie(k, v) { return suma(gdzie(k, v).map(function (w) { return w.F; })); }
  var DNI = W.filter(function (w) { return w.O !== ''; }).map(function (w) { return w.O; });
  var ST = {
    ile: W.length, suma: suma(CENA), srednia: suma(CENA) / CENA.length,
    max: Math.max.apply(null, CENA), min: Math.min.apply(null, CENA),
    sprzedane: ileGdzie('H', 'sprzedane'), zarobione: sumaGdzie('H', 'sprzedane'), wystawione: ileGdzie('H', 'wystawione'),
    sredniDni: suma(DNI) / DNI.length, zaDrogo: ileGdzie('N', 'za drogo?')
  };
  var ZEBRANE = ST.zarobione / CEL, KRATKI = Math.round(Math.min(ZEBRANE, 1) * 10);
  /* Podgląd karty Pulpit: wiersze 1–`doWiersza` w kolumnach A–B. `o.kategorie` dokłada tabelkę kategorii w D–E. */
  function pulpit(doWiersza, o) {
    o = o || {};
    var A = [
      ['Magazyn', ''], ['Ile rzeczy', String(ST.ile)], ['Wartość wszystkiego', zl(ST.suma)], ['Średnia cena', zl(ST.srednia)],
      ['Najdroższa', zl(ST.max)], ['Najtańsza', zl(ST.min)], ['', ''], ['Ustawienia', ''], ['Procent ceny nowej', '50%'],
      ['', ''], ['Sprzedaż', ''], ['Średnio dni do sprzedaży', liczba(ST.sredniDni)], ['Sprzedane rzeczy', String(ST.sprzedane)],
      ['Zarobione', zl(ST.zarobione)], ['Wystawione', String(ST.wystawione)], ['', ''], ['Cel', zl(CEL)],
      ['Zebrane', procent(ZEBRANE)], ['Pasek', new Array(KRATKI + 1).join('█') + new Array(11 - KRATKI).join('░')]
    ];
    var kat = [['Kategoria', 'Wartość']].concat(KATEGORIE.map(function (k) { return [k, zl(sumaGdzie('C', k))]; }));
    var rows = [];
    for (var i = 0; i < doWiersza; i++) rows.push(o.kategorie ? A[i].concat([''], kat[i] || ['', '']) : A[i].slice());
    return rows;
  }
  // Karta Ceny: Nr, Rzecz, pięć cen i mediana w kolumnie H.
  function ceny(nry) {
    var rows = [['Nr', 'Rzecz', 'Cena 1', 'Cena 2', 'Cena 3', 'Cena 4', 'Cena 5', 'Mediana']];
    nry.forEach(function (nr) {
      var c = nr === 6 ? CENY_NR_6 : CENY[nr];
      rows.push([String(nr), RZECZY[nr - 1][1]].concat(c.map(zl), [zl(mediana(c))]));
    });
    return rows;
  }
  /* Wycinek Pulpitu do obrazka przy kroku: wiersze arkusza (`wiersze`) w kolumnach `kol` (domyślnie A i B;
     z `kategorie: true` dochodzi tabelka kategorii w D–E). `pusto(k, w)`: komórki jeszcze niewypełnione.
     `wartosc(k, w, v)`: podmiana tego, co widać. Pola caption, fx, sel, marks, pins, note idą wprost do podglądu. */
  function widokPulpitu(o) {
    var pelny = pulpit(19, { kategorie: true }), kol = o.kol || ['A', 'B'];
    var pusto = o.pusto || function () { return false; };
    var s = { cols: kol, rowNums: o.wiersze, rows: o.wiersze.map(function (w) {
      return kol.map(function (k) {
        var v = pusto(k, w) ? '' : (pelny[w - 1] || [])['ABCDE'.indexOf(k)] || '';
        return o.wartosc ? o.wartosc(k, w, v) : v;
      });
    }) };
    ['caption', 'fx', 'sel', 'marks', 'pins', 'note'].forEach(function (p) { if (o[p] !== undefined) s[p] = o[p]; });
    return s;
  }
  var KARTY = ['Magazyn', 'Pulpit'];
  var NRY_CEN = Object.keys(CENY).map(Number);
  var WIEDZA = [
    ['zdjęcia', 'Zdjęcia w dzień, przy oknie, na jasnym tle. Bez lampy błyskowej.', 'tata'],
    ['ceny', 'Zanim wystawisz, sprawdź pięć podobnych ogłoszeń i weź medianę.', 'Akademia'],
    ['pakowanie', 'Książki w kopertę bąbelkową, gry i klocki w karton.', 'mama'],
    ['rozmowa', 'Odpisuj w czacie platformy, krótko i grzecznie.', 'Akademia'],
    ['uwaga', 'Nie klikaj w linki od kupujących i nikomu nie podawaj danych karty.', 'Akademia'],
    ['ceny', 'Komplet sprzedaje się lepiej niż pojedyncze tomy.', 'wujek']
  ];
  // Dla porządku: pomocnik widać z konsoli przeglądarki jako ARKUSZE.sklep.
  window.ARKUSZE.sklep = { RZECZY: RZECZY, CENY: CENY, magazyn: magazyn, pulpit: pulpit, ceny: ceny, wklej: wklej, ST: ST };

  /* =========================================================================================
     Rozdział 1. Magazyn
     ========================================================================================= */
  /* Misja 0. Kratek przedstawia się i prowadzi przez zakładanie pliku. Wzór jak w misji 1: `flow` z rozmową i krokami. */
  (function () {
    // Ceny zaraz po wklejeniu, zanim dostaną format waluty.
    var surowe = function (k, w, v) { return (k === 'E' || k === 'F') && w > 1 ? liczba(RZECZY[w - 2][k === 'E' ? 4 : 5]) : v; };
    var IMG = {
      adres: widok({ caption: 'Kliknięta komórka B3: jej adres i treść widać nad siatką', kol: ['A', 'B', 'C', 'D', 'E', 'F'], wiersze: [2, 3, 4],
        wartosc: surowe, sel: 'B3', fx: { cell: 'B3', text: RZECZY[1][1] } }),
      walutaPrzed: widok({ caption: 'Przed: same liczby', kol: ['A', 'E', 'F'], wiersze: [2, 3, 4], wartosc: surowe,
        marks: znaki('E', 2, 4, 'blue', znaki('F', 2, 4, 'blue')) }),
      walutaPo: widok({ caption: 'Po: widać zł, a w pasku fx dalej sama liczba', kol: ['A', 'E', 'F'], wiersze: [2, 3, 4],
        sel: 'F2', fx: { cell: 'F2', text: '15' }, marks: znaki('E', 2, 4, 'ok', znaki('F', 2, 4, 'ok')) }),
      blokada: widok({ caption: 'Przewinięte w dół: wiersz 1 zostaje na górze', kol: ['A', 'B', 'C', 'D'], wiersze: [11, 12, 13],
        marks: { A1: 'note', B1: 'note', C1: 'note', D1: 'note' } })
    };
    var K = {
      zasady: { text: 'Przeczytaj trzy zasady Akademii. **1.** Plik udostępniasz tylko rodzicowi. **2.** Do arkusza nie wpisujesz haseł, adresów ani numerów telefonów: ani swoich, ani kupujących. **3.** Nic nie da się zepsuć na zawsze: [[Ctrl]] + [[Z]] cofa ostatni ruch.' },
      nowy: { text: 'Otwórz przeglądarkę, wpisz w pasku adresu `sheets.new` i wciśnij [[Enter]]. Kliknij nazwę w lewym górnym rogu (**Arkusz kalkulacyjny bez nazwy**), wpisz `Sklep treningowy` i wciśnij [[Enter]].',
        tip: 'Jeśli przeglądarka pyta o konto, wybierz to, które wskazał rodzic.' },
      region: { text: 'Menu {{Plik}} → {{Ustawienia}}. W polu **Ustawienia regionalne** ma być **Polska**. Jeśli jest coś innego, wybierz Polskę i kliknij **Zapisz ustawienia**.' },
      karta: { text: 'Na dole ekranu kliknij dwa razy napis **Arkusz1**, wpisz `Magazyn` i wciśnij [[Enter]]. Potem skopiuj tabelkę przyciskiem **Kopiuj**, kliknij komórkę **A1** i wciśnij [[Ctrl]] + [[V]].',
        copy: KOLUMNY.slice(0, 11).map(function (k) { return NAGLOWKI[k]; }).join('\t') + '\n' + wklej(['A', 'B', 'C', 'D', 'E', 'F'], od(1, 12)),
        tip: 'Kolumny od G do K mają na razie same nagłówki. Wypełnisz je w kolejnych misjach.' },
      klikaj: { text: 'Poklikaj komórki: **E2**, **B3**, **A13**. Za każdym razem patrz na adres w lewym górnym rogu nad siatką. Potem kliknij **B3** i wciśnij [[Enter]]: zaznaczenie idzie w dół. [[Tab]] idzie w prawo.', sheet: IMG.adres },
      naglowek: { text: 'Kliknij numer wiersza **1** z lewej strony. Cały wiersz jest zaznaczony. Wciśnij [[Ctrl]] + [[B]], żeby pogrubić. Potem kliknij ikonę wiaderka **Kolor wypełnienia** na pasku narzędzi i wybierz jasny kolor.' },
      szerokosc: { text: 'Kliknij literę **A** nad kolumną, przytrzymaj [[Shift]] i kliknij literę **K**. Kliknij dwa razy linię między dowolnymi dwiema literami. Szerokości dopasują się do treści i widać całe nazwy rzeczy.' },
      waluta: { text: 'Kliknij literę **E**, przytrzymaj [[Shift]] i kliknij **F**. Wybierz {{Formatuj}} → {{Liczba}} → {{Waluta}}.', sheets: [IMG.walutaPrzed, IMG.walutaPo] },
      blokada: { text: 'Menu {{Widok}} → {{Zablokuj}} → {{1 wiersz}}. Potem jeszcze raz {{Widok}} → {{Zablokuj}} → {{2 kolumny}}. Przewiń w dół i w prawo.', sheet: IMG.blokada },
      udostepnij: { text: 'Kliknij zielony przycisk **Udostępnij** w prawym górnym rogu. Wpisz adres e-mail taty albo mamy, wybierz rolę **Edytujący** i kliknij **Wyślij**.',
        tip: 'Pole **Dostęp ogólny** zostaw na **Ograniczony**. Wtedy plik otworzą tylko osoby z listy.' }
    };

    M.push({
      id: 'rozruch',
      title: 'Rozruch: plik i Magazyn',
      subtitle: 'Adresy komórek, region Polska i tabela, która dobrze wygląda',
      technique: 'Zasady i formatowanie',
      minutes: 30,
      updated: '2026-12-14',
      why: [{ chat: [
        { k: 'kratek', t: 'Cześć, jestem **Kratek**. Jestem komórką, czyli jedną kratką arkusza. Będę Cię prowadził przez całą Akademię.' },
        { k: 'kratek', t: 'Arkusz to wielka kartka w kratkę, która umie liczyć. Zbudujesz w nim sklep z rzeczami z domu: co masz do sprzedania, za ile, co już poszło i ile zarobiłeś.' },
        { k: 'ty', t: 'Mogę to zapisać na kartce.' },
        { k: 'kratek', t: 'Możesz. Tylko na kartce sam liczysz, sam szukasz i sam poprawiasz. W arkuszu wpisujesz raz, a liczenie robię ja. Dziś zakładamy plik i pierwszą kartę: **Magazyn**.' }
      ] }],
      realWorld: 'Sklepy internetowe trzymają towar w takich samych tabelach: numer, nazwa, kategoria, cena. Adres komórki to wspólny język ludzi, którzy w nich pracują: „zerknij na F14” wystarczy, żeby wszyscy patrzyli w to samo miejsce.',
      flow: [
        { title: 'Część 1: Trzy zasady', blocks: [
          { chat: [{ k: 'kratek', t: 'Zanim zaczniemy, trzy zasady. Są krótkie, ale ważne.' }] },
          { steps: [K.zasady] },
          { chat: [
            { k: 'ty', t: 'A jak coś zepsuję?' },
            { k: 'kratek', t: 'Wciskasz [[Ctrl]] + [[Z]] i cofam ostatni ruch. Możesz wcisnąć kilka razy. Do tego pamiętam każdą wersję pliku, więc da się wrócić nawet do wczoraj.' }
          ] }
        ] },
        { title: 'Część 2: Nowy plik', blocks: [
          { chat: [{ k: 'kratek', t: 'Nowy arkusz zakładasz jednym adresem w przeglądarce.' }] },
          { steps: [K.nowy] },
          { chat: [
            { k: 'ty', t: 'Gdzie jest przycisk Zapisz?' },
            { k: 'kratek', t: 'Nie ma. Zapisuję się sam po każdej zmianie. Plik leży na Dysku Google, więc otworzysz go na każdym komputerze i w telefonie.' },
            { k: 'kratek', t: 'Teraz jedno ustawienie. Przy regionie **Polska** rozumiem polskie nazwy, na przykład SUMA, i liczby z przecinkiem, na przykład 49,9. Przy innym regionie formuły z Akademii pokażą błąd.' }
          ] },
          { steps: [K.region] }
        ] },
        { title: 'Część 3: Karta Magazyn', blocks: [
          { chat: [{ k: 'kratek', t: 'Na dole ekranu jest **karta** z napisem Arkusz1. Plik może mieć wiele kart, tak jak zeszyt ma wiele stron. Pierwszą nazwiemy Magazyn i wkleimy do niej 12 rzeczy.' }] },
          { steps: [K.karta] },
          { chat: [
            { k: 'kratek', t: 'Dwanaście rzeczy w sekundę. Zobacz, jak to jest ułożone: **jedna rzecz w jednym wierszu**, a w każdej kolumnie jedna informacja. Numer, nazwa, kategoria, stan, ceny.' },
            { k: 'kratek', t: 'Swoje prawdziwe rzeczy wpiszesz w dwóch ostatnich misjach. Do tego czasu ćwiczymy na tych.' }
          ] }
        ] },
        { title: 'Część 4: Adres komórki', blocks: [
          { chat: [
            { k: 'kratek', t: 'Każda kratka to **komórka**, tak jak ja. Kolumny mają litery: A, B, C. Wiersze mają numery: 1, 2, 3. Adres komórki to litera i numer, jak w grze w statki.' },
            { k: 'kratek', t: '**B3** to kolumna B, wiersz 3. Zawsze najpierw litera, potem numer. Zagadka:' }
          ] },
          { quiz: { kto: 'kratek', q: 'Co stoi w komórce **E2**?', options: ['`Harry Potter i Kamień Filozoficzny`', '`49,9`', '`Dziennik cwaniaczka 1`'], ok: 1,
            why: 'Tak! Kolumna E to Cena nowej, a wiersz 2 to pierwsza rzecz, Harry Potter. Jego nazwa stoi obok, w B2. Sprawdź u siebie: kliknij E2.' } },
          { steps: [K.klikaj] },
          { chat: [{ k: 'kratek', t: 'Widzisz? Pole nad siatką zawsze mówi, gdzie jesteś. A pasek **fx** obok pokazuje, co jest w środku komórki.' }] }
        ] },
        { title: 'Część 5: Wygląd jak z aplikacji', blocks: [
          { chat: [{ k: 'kratek', t: 'Teraz upiększamy. Nie tylko dla oka: gruby nagłówek od razu widać, a szerokie kolumny pokazują całe nazwy.' }] },
          { steps: [K.naglowek, K.szerokosc] },
          { chat: [{ k: 'kratek', t: 'Zostały ceny. Teraz to same liczby, bez złotówek. Zanim je poprawisz, zagadka:' }] },
          { quiz: { kto: 'kratek', q: 'Wpisujesz w komórkę `15 zł` zamiast `15`. Co się stanie, gdy będę chciał dodać tę cenę do innych?', options: ['Dodam 15', 'Nie dodam, bo to dla mnie tekst', 'Dodam 15 zł'], ok: 1,
            why: 'Właśnie. Gdy w komórce są litery, traktuję ją jak napis, a napisów nie dodaję. Dlatego wpisujesz same cyfry, a „zł” dopisuje **format**. W środku dalej jest liczba, ja ją tylko ładniej pokazuję.' } },
          { steps: [K.waluta] },
          { chat: [{ k: 'kratek', t: 'Liczby stoją po prawej stronie komórki, a tekst po lewej. Tak poznasz, że cena jest liczbą i da się na niej liczyć.' }] }
        ] },
        { title: 'Część 6: Nagłówek, który nie ucieka', blocks: [
          { chat: [{ k: 'kratek', t: 'Przy 40 rzeczach przewijasz w dół i nagłówek znika. Nie wiesz już, która kolumna to która. Na to jest **blokada**.' }] },
          { steps: [K.blokada] },
          { chat: [{ k: 'kratek', t: 'Wiersz 1 stoi jak przyklejony. Kolumny z numerem i nazwą rzeczy też, gdy przewijasz w prawo. Zawsze wiesz, na co patrzysz.' }] }
        ] },
        { title: 'Część 7: Plik dla taty', blocks: [
          { chat: [{ k: 'kratek', t: 'Ostatni krok to pierwsza zasada w praktyce. Udostępniasz plik rodzicowi. Wtedy widzi Twój sklep i może pomóc, gdy coś się zatnie.' }] },
          { steps: [K.udostepnij] },
          { chat: [
            { k: 'ty', t: 'Co znaczy Edytujący?' },
            { k: 'kratek', t: 'Ktoś, kto może zmieniać plik razem z Tobą. **Przeglądający** tylko patrzy. Tacie dajesz edytowanie, żeby mógł coś poprawić albo dopisać.' }
          ] }
        ] },
        { title: 'Co już umiesz i co dalej', blocks: [
          { chat: [
            { k: 'kratek', t: 'Podsumujmy. Komórka ma **adres**: litera kolumny i numer wiersza. Ceny wpisujesz jako **same cyfry**, a „zł” dodaje format. **Blokada** trzyma nagłówek. Plik **zapisuje się sam**.' },
            { k: 'kratek', t: 'Sztuczka na koniec. Kliknij literę **F**, żeby zaznaczyć kolumnę z cenami, i spójrz w prawy dolny róg ekranu. Widzisz **Sumę**? Policzyłem ją bez żadnej formuły.' },
            { k: 'kratek', t: 'W następnej misji nauczysz się dawać mi polecenia. To się nazywa **formuła**.' }
          ] }
        ] }
      ],
      solo: { kto: 'kratek', text: 'Teraz sam, beze mnie. Zrób nową kartę: kliknij znak {{+}} w lewym dolnym rogu i nazwij ją `Pomysły`. Wpisz pięć rzeczy z Twojego pokoju, które ktoś mógłby kupić, a obok ich stan od 1 do 10. Sformatuj ją tak jak Magazyn.', hints: [
        'W A1 wpisz `Rzecz`, w B1 `Stan`.',
        'Kliknij numer wiersza 1, potem [[Ctrl]] + [[B]] i kolor wypełnienia.',
        '{{Widok}} → {{Zablokuj}} → {{1 wiersz}}.'
      ] },
      check: [
        'Masz plik „Sklep treningowy” z kartą „Magazyn” i 12 rzeczami.',
        'Nagłówek jest gruby, ma kolor i nie ucieka przy przewijaniu.',
        'Ceny mają `zł`, choć wpisane są same cyfry.',
        'Umiesz powiedzieć, gdzie jest komórka D4, bez klikania.',
        'Plik jest udostępniony rodzicowi jako Edytujący.'
      ],
      forParent: {
        teaches: 'Komórka i adres, nowy plik przez sheets.new, region Polska, nazwa karty, wklejanie gotowej tabelki, pogrubienie, kolor, szerokość kolumn, waluta na całej kolumnie, blokada wiersza i kolumn, udostępnienie rodzicowi.',
        ask: 'Poproś, żeby wskazał komórkę C4 bez klikania i powiedział trzy zasady. Zapytaj, dlaczego nie wpisuje się „zł” ręcznie.'
      }
    });
  })();

  /* Misja 1. Uchwyt i pierwsza formuła. Od niej zaczął się styl z Kratkiem (wersje A i C z porównania są w historii gita). */
  (function () {
    var poL = function (k, w) { return k === 'L' && w > 2; };

    // Obrazki przy krokach: wycinki Magazynu na tym etapie misji.
    var IMG = {
      zaznacz: widok({ caption: '1: kliknij. 2: Shift i kliknij. Kwadracik w rogu to uchwyt.', kol: ['A', 'B'], wiersze: od(12, 16),
        pusto: function (k, w) { return k === 'A' && w >= 14; }, marks: { A12: 'blue', A13: 'blue' }, sel: 'A13', pins: { A12: '1', A13: '2' } }),
      ciagnijPrzed: widok({ caption: 'Przed: chwyć w A13 (1), puść w A21 (2)', kol: ['A', 'B'], wiersze: [12, 13, 14, 15, 20, 21],
        pusto: function (k, w) { return k === 'A' && w >= 14; }, marks: znaki('A', 14, 21, 'drag', { A12: 'blue', A13: 'blue' }), sel: 'A13', pins: { A13: '1', A21: '2' } }),
      ciagnijPo: widok({ caption: 'Po: numery do 20 wpisały się same', kol: ['A', 'B'], wiersze: [12, 13, 14, 15, 20, 21], marks: znaki('A', 14, 21, 'ok') }),
      ctrlDPrzed: widok({ caption: 'Przed: Vinted w G2, zaznaczone do G21', kol: ['A', 'G'], wiersze: [2, 3, 4, 5, 20, 21],
        pusto: function (k, w) { return k === 'G' && w > 2; }, marks: znaki('G', 3, 21, 'blue'), sel: 'G2' }),
      ctrlDPo: widok({ caption: 'Po Ctrl + D: Vinted w każdym wierszu', kol: ['A', 'G'], wiersze: [2, 3, 4, 5, 20, 21],
        wartosc: function (k, w, v) { return k === 'G' ? 'Vinted' : v; }, marks: znaki('G', 2, 21, 'ok') }),
      formulaPisanie: widok({ caption: 'W trakcie pisania: kolorowe ramki', kol: ['E', 'F', 'L'], wiersze: [2, 3, 4],
        pusto: function (k, w) { return k === 'L' && w >= 2; }, editing: 'L2', sel: 'L2', fx: { cell: 'L2', text: '=E2-F2', refs: { E2: 'r1', F2: 'r2' } }, marks: { E2: 'r1', F2: 'r2' } }),
      formulaPo: widok({ caption: 'Po Enter: wynik w komórce, formuła w pasku', kol: ['E', 'F', 'L'], wiersze: [2, 3, 4], pusto: poL,
        sel: 'L2', fx: { cell: 'L2', text: '=E2-F2' }, marks: { L2: 'ok' } }),
      wDolPrzed: widok({ caption: 'Przed: chwyć L2 (1), puść w L21 (2)', kol: ['E', 'F', 'L'], wiersze: [2, 3, 4, 5, 20, 21], pusto: poL,
        sel: 'L2', marks: znaki('L', 3, 21, 'drag'), pins: { L2: '1', L21: '2' } }),
      wDolPo: widok({ caption: 'Po: każda rzecz ma swój wynik', kol: ['E', 'F', 'L'], wiersze: [2, 3, 4, 5, 20, 21], marks: znaki('L', 2, 21, 'ok') }),
      l5: widok({ caption: 'L5 liczy ceny ze swojego wiersza, czyli z wiersza 5', kol: ['A', 'B', 'E', 'F', 'L'], wiersze: od(2, 6),
        sel: 'L5', fx: { cell: 'L5', text: '=E5-F5', refs: { E5: 'r1', F5: 'r2' } }, marks: { E5: 'r1', F5: 'r2' } }),
      testPrzed: widok({ caption: 'Przed: Moja cena to 15 zł', kol: ['E', 'F', 'L'], wiersze: [2], sel: 'F2' }),
      testPo: widok({ caption: 'Po: 20 zł w F2, L2 policzone od nowa', kol: ['E', 'F', 'L'], wiersze: [2], zmiany: { 2: { F: 20 } }, marks: { F2: 'note', L2: 'ok' } })
    };

    // Kroki w Arkuszu. Kratek tłumaczy je w dymkach między krokami.
    var K = {
      wklej: { text: 'Otwórz plik **Sklep treningowy**, kartę **Magazyn**. Kliknij komórkę **B14**: to pierwsza pusta kratka pod nazwami rzeczy. Skopiuj osiem nowych rzeczy przyciskiem **Kopiuj** i wciśnij [[Ctrl]] + [[V]].',
        copy: wklej(['B', 'C', 'D', 'E', 'F'], od(13, 20)), tip: 'Wklejasz od kolumny B, a nie od A. Kolumnę A z numerami wypełni za chwilę uchwyt.' },
      zaznacz: { text: 'Kliknij **A12**, w której jest 11. Przytrzymaj [[Shift]] i kliknij **A13**, w której jest 12. Obie komórki są teraz zaznaczone na niebiesko.', sheet: IMG.zaznacz },
      ciagnij: { text: 'Najedź myszką na mały niebieski kwadracik w prawym dolnym rogu zaznaczenia. Kursor zmieni się w krzyżyk. Wciśnij lewy przycisk myszy, ciągnij w dół do **A21** i puść.', sheets: [IMG.ciagnijPrzed, IMG.ciagnijPo] },
      vinted: { text: 'Kliknij **G2**, wpisz `Vinted` i wciśnij [[Enter]].' },
      ctrlD: { text: 'Zaznacz od **G2** do **G21**: kliknij G2, przytrzymaj [[Shift]] i kliknij G21. Teraz wciśnij [[Ctrl]] + [[D]].', sheets: [IMG.ctrlDPrzed, IMG.ctrlDPo] },
      olx: { text: 'Osiem rzeczy sprzedajesz na OLX. Wpisz `OLX` w kolumnie G przy rzeczach z numerami **3, 4, 7, 8, 11, 12, 16 i 18**. Numer rzeczy widzisz w kolumnie A.',
        tip: 'Po pierwszym OLX wystarczy wpisać `O`. Arkusz podpowie resztę, a [[Enter]] ją przyjmie.' },
      formula: { text: 'Kliknij **L1** i wpisz nagłówek `Taniej o`. Teraz kliknij **L2** i zrób po kolei: wpisz `=`, kliknij myszką **E2** (cena w sklepie), wpisz `-`, kliknij **F2** (Twoja cena), wciśnij [[Enter]].',
        copy: '=E2-F2', tip: 'Klikanie wpisuje adres za Ciebie i nie robi literówek. Możesz też skopiować formułę przyciskiem i wkleić ją w L2.', sheets: [IMG.formulaPisanie, IMG.formulaPo] },
      wDol: { text: 'Kliknij **L2**. Chwyć uchwyt w rogu komórki i ciągnij w dół do **L21**.', sheets: [IMG.wDolPrzed, IMG.wDolPo] },
      l5: { text: 'Kliknij **L5** i przeczytaj formułę w pasku fx nad siatką.', sheet: IMG.l5 },
      test: { text: 'Sprawdź, czy formuła liczy sama. Kliknij **F2**, wpisz `20` i wciśnij [[Enter]]. Patrz na **L2**. Potem cofnij zmianę: [[Ctrl]] + [[Z]].', sheets: [IMG.testPrzed, IMG.testPo] },
      waluta: { text: 'Kliknij literę **L** nad kolumną, żeby zaznaczyć całą kolumnę. Wybierz {{Formatuj}} → {{Liczba}} → {{Waluta}}. Teraz przejrzyj kolumnę L: która rzecz jest najbardziej okazyjna, czyli tańsza od sklepu o najwięcej złotych?' }
    };

    var NAJ = W.reduce(function (a, b) { return b.L > a.L ? b : a; });
    var DZIALANIA = [
      { code: '=E2-F2', t: '**Minus** odejmuje. Ile taniej, ile zostało.' },
      { code: '=F2+10', t: '**Plus** dodaje. Twoja cena i 10 zł za wysyłkę.' },
      { code: '=F2*2', t: '**Gwiazdka** mnoży. Ile za dwie takie same rzeczy.' },
      { code: '=E2/2', t: '**Ukośnik** dzieli. Połowa ceny ze sklepu.' }
    ];

    var STALE = 'Liczby, które się nie zmieniają, jak 2 albo 10, możesz wpisać wprost. Ceny zawsze bierz z adresów, żeby wynik szedł za nimi.';
    var DALEJ = 'Zasada na zawsze: gdy chcesz coś policzyć w głowie albo na kalkulatorze, napisz formułę. W następnej misji poznasz **funkcje**, czyli formuły z nazwą. `SUMA` doda całą kolumnę naraz.';

    M.push({
      id: 'pierwsza-formula',
      title: 'Uchwyt i pierwsza formuła',
      subtitle: 'Numery, które piszą się same, i formuła, która liczy za Ciebie',
      technique: 'Uchwyt i formuła',
      minutes: 30,
      updated: '2026-12-14',
      why: [{ chat: [
        { k: 'kratek', t: 'To znowu ja, **Kratek**, komórka z Twojego arkusza. Ten niebieski kwadracik w moim rogu dziś Ci się przyda.' },
        { k: 'kratek', t: 'Pokażę Ci dwie sztuczki, które robią robotę za Ciebie. **Uchwyt** dopisze numery. **Formuła** policzy, o ile taniej od sklepu sprzedajesz każdą rzecz.' },
        { k: 'ty', t: 'Przecież umiem odejmować.' },
        { k: 'kratek', t: 'Jasne. Tylko że rzeczy masz 20, a w prawdziwym sklepie może ich być 40. I po każdej zmianie ceny liczyłbyś od nowa. Formuła przelicza się sama, w sekundę.' }
      ] }],
      realWorld: 'W magazynach każdy towar dostaje numer seriami, tak jak Twoje 13, 14, 15. A każde „taniej o 40 zł” w sklepie internetowym to formuła: cena przed minus cena po. Nikt nie liczy tego w głowie dla tysiąca produktów.',
      flow: [
        { title: 'Część 1: Nowy towar', blocks: [
          { chat: [{ k: 'kratek', t: 'Najpierw dorzućmy osiem rzeczy do Magazynu.' }] },
          { steps: [K.wklej] },
          { chat: [{ k: 'kratek', t: 'Widzisz? W kolumnie **Nr** przy nowych rzeczach jest pusto. Nie wpisuj tych numerów. Zrobi to uchwyt.' }] }
        ] },
        { title: 'Część 2: Uchwyt', blocks: [
          { chat: [
            { k: 'kratek', t: 'Uchwyt to mały niebieski kwadracik w rogu zaznaczonej komórki. Chwytasz go myszką i ciągniesz. Arkusz dopisuje dalszy ciąg tego, co zaznaczyłeś.' },
            { k: 'ty', t: 'Skąd wie, jaki dalszy ciąg?' },
            { k: 'kratek', t: 'Szuka wzoru. Zagadka:' }
          ] },
          { quiz: { kto: 'kratek', q: 'Zaznaczasz tylko **A13**, gdzie jest 12, i ciągniesz uchwyt w dół. Co wpisze Arkusz?',
            options: ['13, 14, 15…', '12, 12, 12…', 'Nic'], ok: 1,
            why: 'Same dwunastki! Z jednej liczby nie widać wzoru, więc Arkusz po prostu kopiuje. Dlatego zaznaczysz dwie: 11 i 12. Z nich widać wzór „co jeden w górę”.' } },
          { steps: [K.zaznacz, K.ciagnij] },
          { chat: [{ k: 'kratek', t: 'Numery do 20, a Ty nie wpisałeś ani jednej cyfry.' }] }
        ] },
        { title: 'Część 3: Jedno słowo w dwudziestu wierszach', blocks: [
          { chat: [{ k: 'kratek', t: 'Prawie wszystko sprzedajesz na Vinted. Wpisywać „Vinted” dwadzieścia razy? Szkoda palców. Jest skrót.' }] },
          { steps: [K.vinted, K.ctrlD] },
          { chat: [
            { k: 'kratek', t: '[[Ctrl]] + [[D]] kopiuje górną komórkę w dół, do końca zaznaczenia. Łatwo zapamiętać: **D jak down**, po angielsku „w dół”.' },
            { k: 'ty', t: 'A czym to się różni od uchwytu?' },
            { k: 'kratek', t: 'Uchwyt szuka wzoru. Ctrl + D niczego nie zgaduje, zawsze kopiuje to samo. Numery? Uchwyt. Wszędzie to samo słowo? Ctrl + D.' }
          ] },
          { steps: [K.olx] }
        ] },
        { title: 'Część 4: Pierwsza formuła', blocks: [
          { chat: [
            { k: 'kratek', t: 'Teraz najważniejsze. Do tej pory wpisywałeś do komórek słowa i liczby. **Formuła** to polecenie dla mnie: „policz to”. Zawsze zaczyna się od znaku `=`.' },
            { k: 'ty', t: 'Co mam policzyć?' },
            { k: 'kratek', t: 'O ile taniej od sklepu sprzedajesz Harry’ego Pottera. Cena w sklepie stoi w **E2**, Twoja cena w **F2**. Czyli E2 minus F2.' }
          ] },
          { steps: [K.formula] },
          { chat: [
            { k: 'kratek', t: 'Wyszło 34,90. Kliknij L2 jeszcze raz i spójrz na pasek **fx** nad siatką. Ja pokazuję wynik. Pasek pokazuje formułę, z której wynik się wziął.' },
            { k: 'ty', t: 'A nie mogłem wpisać po prostu `=49,9-15`?' },
            { k: 'kratek', t: 'Wynik byłby ten sam, ale tylko dziś. Liczby wpisane na sztywno się nie zmieniają. A adres `F2` znaczy „to, co **teraz** jest w F2”. Zaraz to sprawdzimy.' }
          ] }
        ] },
        { title: 'Część 5: Formuła w dół', blocks: [
          { steps: [K.wDol] },
          { chat: [{ k: 'kratek', t: 'Dwadzieścia wyników z jednej formuły. Druga zagadka:' }] },
          { quiz: { kto: 'kratek', q: 'W **L2** jest `=E2-F2`. Co zobaczysz w pasku fx, gdy klikniesz **L5**?',
            options: ['`=E2-F2`', '`=E5-F5`', '`=E5-F2`'], ok: 1,
            why: 'Właśnie tak. Formuła nie pamięta miejsca, tylko drogę: „weź liczbę z kolumny E w **moim** wierszu i odejmij liczbę z kolumny F w **moim** wierszu”. W wierszu 5 to E5 i F5.' } },
          { steps: [K.l5] },
          { chat: [{ k: 'kratek', t: 'Dlatego każda rzecz liczy swoje własne ceny, a nie ceny Harry’ego Pottera.' }] }
        ] },
        { title: 'Część 6: Dowód', blocks: [
          { chat: [{ k: 'kratek', t: 'Obiecałem dowód, że formuła liczy sama. Zmień cenę i patrz na L2.' }] },
          { steps: [K.test] },
          { chat: [{ k: 'kratek', t: 'Z 34,90 zrobiło się 29,90. Nie dotknąłeś L2, a wynik jest dobry. Tak działa każdy arkusz: zmieniasz dane, a wyniki liczą się same.' }] },
          { steps: [K.waluta] },
          { chat: [{ k: 'kratek', t: 'Którą rzecz znalazłeś? Sprawdź się niżej, w **Po czym poznasz, że wyszło**. Ale najpierw poszukaj sam.' }] }
        ] },
        { title: 'Co już umiesz i co dalej', blocks: [
          { chat: [
            { k: 'kratek', t: 'Podsumujmy. **Uchwyt** dopisuje dalszy ciąg, gdy widzi wzór. **Ctrl + D** kopiuje w dół. **Formuła** zaczyna się od `=` i liczy z adresów, więc przelicza się sama.' },
            { k: 'kratek', t: 'Formuła umie więcej niż odejmowanie. Te cztery znaki działają tak jak na matematyce:' }
          ] },
          { ops: DZIALANIA },
          { chat: [
            { k: 'kratek', t: STALE },
            { k: 'kratek', t: DALEJ }
          ] }
        ] }
      ],
      solo: { kto: 'kratek', text: 'Teraz sam, beze mnie. Otwórz kartę `Pomysły` z misji 0. Dopisz kolumny `Cena nowej` i `Moja cena` z cenami Twoich pięciu rzeczy, mogą być zgadywane. Obok zrób kolumnę `Taniej o` z formułą przeciągniętą w dół. Dasz radę.', hints: [
        'Nagłówki: w C1 `Cena nowej`, w D1 `Moja cena`, w E1 `Taniej o`.',
        'W E2: wpisz `=`, kliknij C2, wpisz `-`, kliknij D2, [[Enter]]. Potem uchwyt w dół.',
        'Sprawdź się: kliknij E4. W pasku fx powinno być `=C4-D4`.'
      ] },
      check: [
        'W kolumnie A masz numery od 1 do 20. Numerów od 13 do 20 nie wpisałeś ręcznie.',
        'W kolumnie G jest ' + ileGdzie('G', 'Vinted') + ' razy Vinted i ' + ileGdzie('G', 'OLX') + ' razy OLX.',
        'Gdy klikniesz dowolną komórkę w kolumnie L, w pasku fx widać formułę z adresami z jej wiersza, np. `=E7-F7`.',
        'Zmiana ceny w kolumnie F od razu zmienia wynik w L.',
        'Najbardziej okazyjna jest rzecz nr ' + NAJ.A + ', ' + NAJ.B + ': ' + zl(NAJ.L) + ' taniej niż w sklepie.'
      ],
      forParent: {
        teaches: 'Uchwyt wypełniania (ciąg liczb z dwóch komórek, kopie z jednej), wypełnianie w dół Ctrl + D, formuła ze znakiem równości i adresami zamiast liczb, przeciąganie formuły i zmiana numeru wiersza, przeliczanie po zmianie danych, cztery działania.',
        ask: 'Zmień dowolną cenę i zapytaj, dlaczego wynik się zmienił. Zapytaj, czemu w L5 jest =E5-F5, a nie =E2-F2, i czemu do numerów zaznacza dwie komórki, a nie jedną.'
      }
    });
  })();

  /* Misja 2. Pierwsze funkcje na nowej karcie Pulpit i pinezka ($), która trzyma ustawienie w miejscu. */
  (function () {
    var IMG = {
      suma: widokPulpitu({ caption: 'B3 dodaje ceny z karty Magazyn', wiersze: od(1, 6), pusto: function (k, w) { return k === 'B' && w !== 3; },
        sel: 'B3', fx: { cell: 'B3', text: '=SUMA(Magazyn!F2:F100)' }, marks: { A1: 'head', B3: 'ok' } }),
      reszta: widokPulpitu({ caption: 'Pulpit po tej części', wiersze: od(1, 6), sel: 'B2', fx: { cell: 'B2', text: '=ILE.NIEPUSTYCH(Magazyn!B2:B100)' },
        marks: { A1: 'head', B2: 'ok', B3: 'ok', B4: 'ok', B5: 'ok', B6: 'ok' } }),
      pinezka: widok({ caption: 'M3 patrzy w B9 na Pulpicie', kol: ['E', 'M'], wiersze: [2, 3, 4, 5], sel: 'M3',
        fx: { cell: 'M3', text: '=E3*Pulpit!$B$9' }, marks: znaki('M', 2, 5, 'ok') }),
      p50: widok({ caption: 'Przed: B9 na Pulpicie to 50%', kol: ['A', 'E', 'M'], wiersze: [2, 3, 4] }),
      p40: widok({ caption: 'Po: B9 to 40%, cała kolumna M zmalała', kol: ['A', 'E', 'M'], wiersze: [2, 3, 4],
        wartosc: function (k, w, v) { return k === 'M' && w > 1 ? zl(RZECZY[w - 2][4] * 0.4) : v; }, marks: znaki('M', 2, 4, 'note') })
    };
    var K = {
      karta: { text: 'Kliknij znak {{+}} w lewym dolnym rogu. Nową kartę kliknij dwa razy, wpisz `Pulpit` i wciśnij [[Enter]]. Potem kliknij **A1** i wklej podpisy. Pogrub **A1** i **A8**, poszerz kolumnę A.',
        copy: 'Magazyn\nIle rzeczy\nWartość wszystkiego\nŚrednia cena\nNajdroższa\nNajtańsza\n\nUstawienia\nProcent ceny nowej' },
      suma: { text: 'Kliknij na Pulpicie **B3** i wpisz `=SUMA(`. Teraz kliknij na dole kartę **Magazyn** i zaznacz myszką od **F2** do **F21**. Wpisz `)` i wciśnij [[Enter]]. Wracasz na Pulpit, a w B3 jest wynik.',
        tip: 'Gdy zaczniesz pisać `=SU`, pokażę listę funkcji z opisem. [[Tab]] przyjmuje podpowiedź.' },
      zapas: { text: 'Kliknij **B3** i spójrz na pasek fx. Zamień w nim `F21` na `F100` i wciśnij [[Enter]].', copy: '=SUMA(Magazyn!F2:F100)', sheet: IMG.suma },
      srednia: { text: 'W **B4** wklej średnią.', copy: '=ŚREDNIA(Magazyn!F2:F100)' },
      maxmin: { text: 'W **B5** wklej tę samą formułę i zamień w niej słowo `ŚREDNIA` na `MAX`. W **B6** zrób to samo ze słowem `MIN`.',
        tip: 'W Arkuszach Google największa liczba to MAX. W Excelu ta sama funkcja nazywa się MAKS.' },
      ile: { text: 'W **B2** policz, ile masz rzeczy.', copy: '=ILE.NIEPUSTYCH(Magazyn!B2:B100)', sheet: IMG.reszta },
      b9: { text: 'Na Pulpicie kliknij **B9** i wpisz `50%`.' },
      propozycja: { text: 'Wróć do karty **Magazyn**. W **M1** wpisz `Propozycja`. W **M2** wklej formułę z pinezką, przeciągnij uchwytem do **M21** i ustaw w kolumnie M walutę.',
        copy: '=E2*Pulpit!$B$9', tip: 'Dolarów nie musisz pisać sam. Kliknij w formule na adres `B9` i wciśnij [[F4]].', sheet: IMG.pinezka },
      test: { text: 'Na Pulpicie zmień **B9** na `40%` i zajrzyj do Magazynu, do kolumny M. Potem ustaw z powrotem `50%`.', sheets: [IMG.p50, IMG.p40] }
    };

    M.push({
      id: 'suma',
      title: 'Pulpit: funkcje i pinezka',
      subtitle: 'SUMA, ŚREDNIA i MAX na osobnej karcie i jedno ustawienie dla wszystkich formuł',
      technique: 'Funkcje i znak $',
      minutes: 30,
      updated: '2026-12-14',
      why: [{ chat: [
        { k: 'kratek', t: 'Magazyn rośnie. Pora na pytania: ile masz rzeczy? Ile są warte razem? Która jest najdroższa?' },
        { k: 'ty', t: 'Zaznaczę kolumnę i spojrzę w róg ekranu, jak w misji 0.' },
        { k: 'kratek', t: 'Możesz, ale ta liczba znika, gdy klikniesz gdzie indziej. Dziś zapiszesz takie liczby na stałe, na nowej karcie **Pulpit**. Pomogą Ci w tym **funkcje**.' }
      ] }],
      realWorld: 'Właściciel sklepu zaczyna dzień od jednej karty z liczbami: ile towaru, ile sprzedane, ile pieniędzy. A gdy robi przecenę „wszystko 20% taniej”, zmienia jeden procent w jednej komórce i tysiąc cen przelicza się samo.',
      flow: [
        { title: 'Część 1: Nowa karta Pulpit', blocks: [
          { chat: [
            { k: 'kratek', t: 'Zasada wszystkich dobrych arkuszy: **dane osobno, podsumowanie osobno**. W Magazynie są rzeczy. Na Pulpicie będą tylko najważniejsze liczby, jak na tablicy w samochodzie.' },
            { k: 'ty', t: 'Po co osobno? Mogę liczyć pod tabelką.' },
            { k: 'kratek', t: 'Pod tabelką dopisujesz nowe rzeczy. Wtedy liczby by Ci przeszkadzały i trzeba by je przesuwać. Na osobnej karcie nic im nie wchodzi w drogę.' }
          ] },
          { steps: [K.karta] }
        ] },
        { title: 'Część 2: Pierwsza funkcja, SUMA', blocks: [
          { chat: [
            { k: 'kratek', t: 'W misji 1 pisałeś `=E2-F2`. Żeby dodać 20 cen, musiałbyś pisać `=F2+F3+F4+…` aż do F21. Za długie.' },
            { k: 'kratek', t: '**Funkcja** to gotowe działanie z nazwą. `SUMA` dodaje wszystkie liczby z zakresu.' },
            { k: 'ty', t: 'Co to zakres?' },
            { k: 'kratek', t: 'Kawałek arkusza od jednej komórki do drugiej. `F2:F21` czytasz „od F2 do F21”. Dwukropek znaczy „do”.' }
          ] },
          { steps: [K.suma] },
          { chat: [{ k: 'kratek', t: 'Przeczytaj formułę w pasku: `Magazyn!F2:F21`. Wykrzyknik oddziela nazwę karty od adresu. Czyli: „kolumna F na karcie Magazyn”. Teraz zagadka:' }] },
          { quiz: { kto: 'kratek', q: 'Masz 20 rzeczy, czyli ceny kończą się w F21. Dlaczego warto zmienić zakres na `F2:F100`?',
            options: ['Bo tak ładniej wygląda', 'Żeby nowe rzeczy same weszły do sumy', 'Nie warto, to błąd'], ok: 1,
            why: 'Tak. Puste komórki pomijam, więc niczego nie psują. A gdy dopiszesz rzecz w wierszu 22, od razu ją policzę. To się nazywa **zapas**.' } },
          { steps: [K.zapas] }
        ] },
        { title: 'Część 3: Więcej funkcji', blocks: [
          { chat: [{ k: 'kratek', t: 'Każdą funkcję piszesz tak samo: znak `=`, nazwa, nawias, zakres, nawias. Zmieniasz tylko nazwę. Oto cztery nowe:' }] },
          { ops: [
            { code: '=ŚREDNIA(Magazyn!F2:F100)', t: '**Średnia** cena. Dodaje wszystkie ceny i dzieli przez ich liczbę.' },
            { code: '=MAX(Magazyn!F2:F100)', t: '**Największa** liczba, czyli najdroższa rzecz.' },
            { code: '=MIN(Magazyn!F2:F100)', t: '**Najmniejsza** liczba, czyli najtańsza rzecz.' },
            { code: '=ILE.NIEPUSTYCH(Magazyn!B2:B100)', t: 'Ile komórek coś zawiera. Tu: ile masz rzeczy.' }
          ] },
          { steps: [K.srednia, K.maxmin, K.ile] },
          { chat: [
            { k: 'ty', t: 'Czemu ILE.NIEPUSTYCH liczy kolumnę B, a nie F?' },
            { k: 'kratek', t: 'Bo w B są nazwy rzeczy. Każda rzecz ma nazwę, więc ile nazw, tyle rzeczy. Ceny w F też by zadziałały, ale nazwa jest pewniejsza: cenę możesz jeszcze nie znać.' }
          ] }
        ] },
        { title: 'Część 4: Ustawienie i pinezka', blocks: [
          { chat: [
            { k: 'kratek', t: 'Teraz coś sprytnego. Ile chcesz brać za używaną rzecz? Powiedzmy połowę ceny ze sklepu, czyli 50%. Policzę dla każdej rzeczy taką **propozycję**.' },
            { k: 'kratek', t: 'Mógłbyś pisać w Magazynie `=E2*50%`. Ale gdy zmienisz zdanie na 40%, poprawiasz 20 formuł. Lepiej wpisać 50% w **jedną komórkę** na Pulpicie i kazać wszystkim formułom tam patrzeć. To jest **ustawienie**.' }
          ] },
          { steps: [K.b9] },
          { chat: [{ k: 'kratek', t: 'Formuła w Magazynie sięgnie do Pulpitu przez `Pulpit!B9`. Tylko że tu jest pułapka. Zagadka:' }] },
          { quiz: { kto: 'kratek', q: 'W **M2** jest `=E2*Pulpit!B9`. Przeciągasz ją w dół. Co będzie w **M3**?',
            options: ['`=E3*Pulpit!B9`', '`=E3*Pulpit!B10`', '`=E2*Pulpit!B9`'], ok: 1,
            why: 'Tak. Przy przeciąganiu w dół każdy adres zjeżdża o jeden wiersz, jak w misji 1. E3 jest dobrze, ale B10 na Pulpicie jest puste i wyszłoby zero. Potrzebna jest **pinezka**.' } },
          { chat: [{ k: 'kratek', t: 'Pinezka to znak dolara. `$B$9` znaczy: „nie ruszaj się stąd”. Dolar przed literą przypina kolumnę, dolar przed numerem przypina wiersz. Adres `E2` jest bez dolarów, więc dalej jedzie w dół.' }] },
          { steps: [K.propozycja] }
        ] },
        { title: 'Część 5: Dowód', blocks: [
          { chat: [{ k: 'kratek', t: 'Sprawdźmy, czy ustawienie naprawdę rządzi całą kolumną.' }] },
          { steps: [K.test] },
          { chat: [{ k: 'kratek', t: 'Wszystkie propozycje zmalały naraz. Jedna komórka zmieniła dwadzieścia liczb. Tak robią przeceny w prawdziwych sklepach.' }] }
        ] },
        { title: 'Co już umiesz i co dalej', blocks: [
          { chat: [
            { k: 'kratek', t: 'Podsumujmy. **Funkcja** to gotowe działanie z nazwą. **Zakres** `F2:F100` to „od F2 do F100”, z zapasem. `Magazyn!F2` sięga do innej karty. **Pinezka** `$` trzyma adres w miejscu przy przeciąganiu.' },
            { k: 'kratek', t: 'Gdy zapomnisz, gdzie coś jest w menu, wciśnij [[Alt]] + [[/]] i wpisz słowo, na przykład `waluta`. Znajdę to za Ciebie.' },
            { k: 'kratek', t: 'W następnej misji każda rzecz dostanie status: w domu, wystawione, sprzedane. Bez pisania, z menu.' }
          ] }
        ] }
      ],
      solo: { kto: 'kratek', text: 'Teraz sam. Na karcie `Pomysły` dodaj kolumnę `Propozycja`. Ma mnożyć cenę nowej Twoich rzeczy przez procent z Pulpitu, z pinezką i przeciągnięta w dół.', hints: [
        'Wpisz `=`, kliknij cenę nowej, wpisz `*`, potem kliknij kartę Pulpit i komórkę B9.',
        '[[F4]] dopisze dolary.',
        'Sprawdź się: w trzecim wierszu ma być `Pulpit!$B$9`, a nie `Pulpit!B10`.'
      ] },
      check: [
        'Pulpit pokazuje: ' + ST.ile + ' rzeczy, wartość ' + zl(ST.suma) + ', średnio ' + zl(ST.srednia) + ', najdroższa ' + zl(ST.max) + ', najtańsza ' + zl(ST.min) + '.',
        'Wszystkie zakresy kończą się na wierszu 100.',
        'W M3 formuła to `=E3*Pulpit!$B$9`: część z Pulpitem się nie przesunęła.',
        'Zmiana procentu w B9 zmienia całą kolumnę M.'
      ],
      forParent: {
        teaches: 'SUMA, ŚREDNIA, MAX, MIN, ILE.NIEPUSTYCH; zakres z zapasem; „dane osobno, podsumowanie osobno”; odwołanie do innej karty; ustawienie w jednej komórce i odwołanie bezwzględne ($, F4).',
        ask: 'Zapytaj, dlaczego zakres kończy się na 100. Zmień procent w B9 i niech przewidzi, co się stanie w Magazynie.'
      }
    });
  })();

  /* Misja 3. Status z menu, pola wyboru, kolor z regułą i filtr. */
  (function () {
    // Szare wiersze sprzedanych rzeczy w wybranych kolumnach i wierszach arkusza.
    function szare(kol, wiersze) {
      var m = {};
      wiersze.forEach(function (w) { if (RZECZY[w - 2][7] === 'sprzedane') kol.forEach(function (k) { m[k + w] = 'mute'; }); });
      return m;
    }
    var IMG = {
      statusy: widok({ caption: 'Statusy w kolumnie H', kol: ['A', 'B', 'H'], wiersze: od(2, 6), marks: znaki('H', 2, 6, 'ok') }),
      pola: widok({ caption: 'Rzecz nr 8 nie ma jeszcze zdjęć', kol: ['A', 'B', 'I'], wiersze: [8, 9, 10], marks: { I9: 'note' } }),
      kolory: widok({ caption: 'Sprzedane wiersze szarzeją same', kol: ['A', 'B', 'F', 'H'], wiersze: od(2, 9), sel: 'H2',
        marks: szare(['A', 'B', 'F', 'H'], od(2, 9)) })
    };
    var K = {
      statusy: { text: 'Karta **Magazyn**. Kliknij **H2** i wklej statusy wszystkich 20 rzeczy.', copy: wklej(['H'], od(1, 20)),
        tip: 'Każda linijka trafia do kolejnej komórki w dół.', sheet: IMG.statusy },
      menu: { text: 'Zaznacz od **H2** do **H100**: kliknij H2, przewiń w dół, przytrzymaj [[Shift]] i kliknij H100. Wybierz {{Wstaw}} → {{Menu}}. Po prawej otworzy się panel. Opcje mają być cztery: `w domu`, `wystawione`, `zarezerwowane`, `sprzedane`. Brakujące dopisz przyciskiem **Dodaj kolejny element**. Każdej opcji nadaj kolor i kliknij **Gotowe**.',
        tip: 'Opcje, które już są w kolumnie, Arkusz często sam wpisze do panelu. Wtedy tylko sprawdź, czy są wszystkie cztery.' },
      wybierz: { text: 'Kliknij komórkę **H5**, potem strzałkę w niej, i wybierz inny status. Cofnij zmianę: [[Ctrl]] + [[Z]].' },
      pola: { text: 'Zaznacz od **I2** do **I21** i wybierz {{Wstaw}} → {{Pole wyboru}}. Pola są wciąż zaznaczone: wciśnij [[Spacja]], a odhaczą się wszystkie naraz. Potem kliknij pola przy rzeczach **8** i **18**, żeby je odznaczyć.', sheet: IMG.pola },
      regula: { text: 'Wybierz {{Formatuj}} → {{Formatowanie warunkowe}}. W panelu po prawej, w polu **Zastosuj do zakresu**, wpisz `A2:R100`. Pod **Formatuj komórki, jeśli** wybierz **Niestandardowa formuła to** i wklej regułę. W **Stylu formatowania** ustaw szare tło i szary tekst, potem kliknij **Gotowe**.',
        copy: '=$H2="sprzedane"', sheet: IMG.kolory },
      regulaTest: { text: 'Sprawdź regułę. Przy rzeczy nr **4** wybierz z menu `sprzedane` i patrz na cały wiersz. Cofnij: [[Ctrl]] + [[Z]].' },
      filtr: { text: 'Kliknij dowolną komórkę tabelki i wybierz {{Dane}} → {{Utwórz filtr}}. W nagłówkach pojawią się lejki. Kliknij lejek przy **Status**, potem **Wyczyść**, zaznacz tylko `wystawione` i kliknij **OK**.' },
      sortuj: { text: 'Kliknij lejek przy **Moja cena** i wybierz **Sortuj od Z do A**. Na górze stoi teraz najdroższa wystawiona rzecz. Jaka?' },
      sprzatanie: { text: 'Kliknij lejek przy **Nr** i wybierz **Sortuj od A do Z**. Potem {{Dane}} → {{Usuń filtr}}. Wszystkie 20 rzeczy wraca, po kolei.' }
    };

    M.push({
      id: 'menu',
      title: 'Status: menu, kolory i filtr',
      subtitle: 'Status jednym kliknięciem, wiersz, który sam szarzeje, i widok tylko tego, czego szukasz',
      technique: 'Menu, formatowanie warunkowe, filtr',
      minutes: 30,
      updated: '2026-12-14',
      why: [{ chat: [
        { k: 'kratek', t: 'Każda rzecz w sklepie jest na jakimś etapie. Leży w domu, jest wystawiona, ktoś ją zarezerwował albo już się sprzedała. To jej **status**.' },
        { k: 'ty', t: 'Wpiszę go i tyle.' },
        { k: 'kratek', t: 'Dziś zrobisz to lepiej: status wybierzesz z **menu**, bez pisania. Potem dodamy kolory, które zmieniają się same, i **filtr**, który pokazuje tylko to, czego szukasz.' }
      ] }],
      realWorld: 'Kurierzy klikają statusy paczek cały dzień: „przyjęta”, „w drodze”, „doręczona”. A kupujący na Vinted i OLX filtrują po kategorii i sortują po cenie: pod spodem takiej strony jest tabela, a przycisk „od najtańszych” to zwykłe sortowanie.',
      flow: [
        { title: 'Część 1: Statusy', blocks: [
          { steps: [K.statusy] },
          { chat: [{ k: 'kratek', t: 'Statusy są. Za kilka misji będę je liczył: ile rzeczy sprzedanych, ile wystawionych. Zanim pójdziemy dalej, zagadka:' }] },
          { quiz: { kto: 'kratek', q: 'Kiedyś wpiszesz ręcznie `sprzedae` zamiast `sprzedane`. Policzę tę rzecz jako sprzedaną?',
            options: ['Tak, to prawie to samo słowo', 'Nie, dla mnie to inne słowo'], ok: 1,
            why: 'Nie policzę. Nie zgaduję, co miałeś na myśli, tylko porównuję litera po literze. Dlatego statusy wybierasz z **menu**: tam literówka jest niemożliwa.' } }
        ] },
        { title: 'Część 2: Menu w komórce', blocks: [
          { chat: [{ k: 'kratek', t: '**Menu** to lista do wyboru w komórce. Ustawiasz ją raz dla całej kolumny, od razu do wiersza 100, z zapasem na nowe rzeczy.' }] },
          { steps: [K.menu, K.wybierz] },
          { chat: [{ k: 'kratek', t: 'Klik, wybór, gotowe. Kolor opcji widać od razu, więc sprzedane rzeczy rozpoznasz z daleka.' }] }
        ] },
        { title: 'Część 3: Pola wyboru', blocks: [
          { chat: [{ k: 'kratek', t: 'Kolumna **Zdjęcia** ma tylko dwie odpowiedzi: są albo ich nie ma. Na to jest **pole wyboru**, kwadracik do odhaczania.' }] },
          { steps: [K.pola] },
          { chat: [{ k: 'kratek', t: 'Dla mnie odhaczone pole to PRAWDA, a puste to FAŁSZ. Dzięki temu kiedyś policzysz, ile rzeczy czeka jeszcze na zdjęcia.' }] }
        ] },
        { title: 'Część 4: Kolor, który zmienia się sam', blocks: [
          { chat: [
            { k: 'kratek', t: 'Chcę, żeby sprzedane wiersze same szarzały. Nie koloruj ich ręcznie, bo przy każdej sprzedaży musiałbyś o tym pamiętać.' },
            { k: 'kratek', t: 'Zrobi to **formatowanie warunkowe**, czyli kolor z regułą. Reguła brzmi: „jeśli w kolumnie H jest sprzedane, zrób wiersz szary”. Zapisuję ją jak formułę: `=$H2="sprzedane"`.' }
          ] },
          { quiz: { kto: 'kratek', q: 'Reguła działa na całym zakresie od A2 do R100. Po co jest dolar przed H w `$H2`?',
            options: ['Żeby każda komórka w wierszu patrzyła w kolumnę H', 'Żeby reguła działała tylko w wierszu 2', 'Żeby kolor był szary'], ok: 0,
            why: 'Tak. Sprawdzam regułę w każdej komórce osobno. Komórka B5 pyta o H5, komórka F5 też o H5. Dolar przypina kolumnę H, a numer wiersza jedzie razem z komórką. Dlatego szarzeje cały wiersz, a nie jedna kratka.' } },
          { steps: [K.regula, K.regulaTest] },
          { chat: [{ k: 'kratek', t: 'Zmieniasz status, a ja sam zmieniam kolor. Ty pilnujesz tylko statusu.' }] }
        ] },
        { title: 'Część 5: Filtr i sortowanie', blocks: [
          { chat: [{ k: 'kratek', t: 'Przy 40 rzeczach chcesz czasem zobaczyć tylko wystawione. **Filtr** chowa na chwilę resztę wierszy. Niczego nie kasuje.' }] },
          { steps: [K.filtr] },
          { chat: [
            { k: 'ty', t: 'Gdzie się podziały inne rzeczy?' },
            { k: 'kratek', t: 'Są, tylko schowane. Spójrz na numery wierszy po lewej: przeskakują. To znak, że działa filtr. A teraz **sortowanie**, czyli ustawianie w kolejności.' }
          ] },
          { steps: [K.sortuj, K.sprzatanie] }
        ] },
        { title: 'Co już umiesz i co dalej', blocks: [
          { chat: [
            { k: 'kratek', t: 'Podsumujmy. **Menu** daje gotowe opcje i chroni przed literówkami. **Pole wyboru** to tak albo nie. **Formatowanie warunkowe** to kolor z regułą. **Filtr** chowa wiersze na chwilę.' },
            { k: 'kratek', t: 'Gdy kiedyś „zginą” Ci wiersze, szukaj lejka w nagłówku. To prawie zawsze filtr. {{Dane}} → {{Usuń filtr}} i wszystko wraca.' },
            { k: 'kratek', t: 'Szukasz jednej rzeczy? Wciśnij [[Ctrl]] + [[F]] i wpisz kawałek nazwy, na przykład `LEGO`. Podświetlę każdą komórkę z tym słowem.' },
            { k: 'kratek', t: 'W następnej misji nauczę się oceniać, czy cena nie jest za wysoka. Pomoże w tym funkcja `JEŻELI`.' }
          ] }
        ] }
      ],
      solo: { kto: 'kratek', text: 'Teraz sam. Zrób menu w kolumnie **C**, czyli Kategoria, z czterema opcjami: książki, zabawki, gry, elektronika. Każda w innym kolorze.', hints: [
        'Zaznacz od C2 do C100.',
        'Opcje napisz dokładnie tak jak w tabeli, małymi literami.'
      ] },
      check: [
        'Każda komórka w H2:H100 ma menu z czterema kolorowymi opcjami.',
        'Pól wyboru odhaczonych jest 18, puste są przy numerach 8 i 18.',
        'Sprzedane wiersze są szare w całej szerokości.',
        'Najdroższa wystawiona rzecz to LEGO City Posterunek policji.',
        'Po usunięciu filtra widać wszystkie rzeczy w kolejności numerów.'
      ],
      forParent: {
        teaches: 'Menu w komórce z kolorami, pola wyboru, formatowanie warunkowe z formułą dla całego wiersza ($H2), filtr po wartości, sortowanie z lejka, usuwanie filtra.',
        ask: 'Zmień status jednej rzeczy i niech przewidzi kolor wiersza. Zapytaj, co się stanie z liczeniem sprzedanych, gdy ktoś wpisze „sprzedae”.'
      }
    });
  })();

  /* =========================================================================================
     Rozdział 2. Centrum analiz
     ========================================================================================= */
  /* Misja 4. JEŻELI ocenia cenę, a odejmowanie dat liczy dni do sprzedaży. */
  (function () {
    var ZA40 = W.filter(function (w) { return w.F > w.E * 0.4; }).length;
    var DROGIE = W.filter(function (w) { return w.F > 100; }).length;
    var IMG = {
      ocena: widok({ caption: 'N4: LEGO City kosztuje więcej niż propozycja', kol: ['B', 'F', 'M', 'N'], wiersze: od(2, 7), sel: 'N4',
        fx: { cell: 'N4', text: '=JEŻELI(F4>M4;"za drogo?";"ok")', refs: { F4: 'r1', M4: 'r2' } }, marks: { F4: 'r1', M4: 'r2', N4: 'warn', N7: 'warn' } }),
      dni: widok({ caption: 'Dni są tylko przy sprzedanych rzeczach', kol: ['B', 'J', 'K', 'O'], wiersze: od(2, 7), sel: 'O2',
        fx: { cell: 'O2', text: '=JEŻELI(K2="";"";K2-J2)' }, marks: { O2: 'ok', O3: 'ok', O6: 'ok' } }),
      srednia: widokPulpitu({ caption: 'Pulpit: nowy blok Sprzedaż', wiersze: [11, 12], sel: 'B12',
        fx: { cell: 'B12', text: '=ŚREDNIA(Magazyn!O2:O100)' }, marks: { A11: 'head', B12: 'ok' } })
    };
    var K = {
      ocena: { text: 'Karta **Magazyn**. W **N1** wpisz `Ocena ceny`. W **N2** wklej formułę i przeciągnij uchwytem do **N21**.', copy: '=JEŻELI(F2>M2;"za drogo?";"ok")',
        tip: 'Tekst w formule zawsze stoi w prostych cudzysłowach. Liczby i adresy bez cudzysłowów.', sheet: IMG.ocena },
      procent: { text: 'Zmień na Pulpicie procent w **B9** na `40%`. Wróć do Magazynu i policz, ile razy jest teraz „za drogo?”. Potem ustaw z powrotem `50%`.' },
      daty: { text: 'Kliknij **J2** i wklej daty: kiedy rzecz wystawiona i kiedy sprzedana. Wskakują w kolumny J i K.', copy: wklej(['J', 'K'], od(1, 20)),
        tip: 'Daty mają stać po prawej stronie komórki, jak liczby. Jeśli stoją po lewej, plik nie ma regionu Polska. Popraw go tak jak w misji 0.' },
      dni: { text: 'W **O1** wpisz `Dni do sprzedaży`. W **O2** wklej formułę i przeciągnij do **O21**.', copy: '=JEŻELI(K2="";"";K2-J2)',
        tip: 'Zamiast liczb widać daty? Zaznacz kolumnę O i wybierz {{Formatuj}} → {{Liczba}} → {{Liczba}}.', sheet: IMG.dni },
      pulpit: { text: 'Na **Pulpicie** w **A11** wpisz `Sprzedaż` i pogrub. W **A12** wpisz `Średnio dni do sprzedaży`, a w **B12** wklej formułę.',
        copy: '=ŚREDNIA(Magazyn!O2:O100)', sheet: IMG.srednia }
    };

    M.push({
      id: 'jezeli',
      title: 'JEŻELI i daty',
      subtitle: 'Arkusz ocenia cenę i liczy, ile dni rzecz czekała na kupującego',
      technique: 'JEŻELI i daty',
      minutes: 30,
      updated: '2026-12-14',
      why: [{ chat: [
        { k: 'kratek', t: 'Dziś nauczysz mnie podejmować decyzje. Ty dajesz regułę, a ja sprawdzam ją w każdym wierszu.' },
        { k: 'kratek', t: 'Pierwsza decyzja: czy Twoja cena nie jest za wysoka? Druga sprawa: ile dni rzecz czekała na kupującego?' },
        { k: 'ty', t: 'Jak arkusz ma ocenić cenę?' },
        { k: 'kratek', t: 'Porówna dwie liczby. W kolumnie M masz propozycję: połowę ceny nowej. Jeśli Twoja cena jest wyższa, napiszę „za drogo?”. Jeśli nie, napiszę „ok”.' }
      ] }],
      realWorld: 'Sklep decyduje formułą, czy dać darmową dostawę od 100 zł, i liczy, ile dni towar leży na półce. Coś, co leży za długo, dostaje przecenę. Prawie każda automatyczna decyzja w aplikacji to w środku jakieś JEŻELI.',
      flow: [
        { title: 'Część 1: Jak działa JEŻELI', blocks: [
          { chat: [{ k: 'kratek', t: 'Funkcja `JEŻELI` ma trzy części rozdzielone średnikiem. Jak zdanie: „jeżeli pada, weź parasol, a jeśli nie, weź czapkę”. W arkuszu wygląda to tak:' }] },
          { ops: [
            { code: 'F2>M2', t: '**Warunek.** Czy Moja cena jest większa niż Propozycja? Odpowiedź może być tylko tak albo nie.' },
            { code: '"za drogo?"', t: '**Co gdy tak.** Ten napis wstawię, gdy warunek jest prawdziwy.' },
            { code: '"ok"', t: '**Co gdy nie.** Ten napis wstawię w każdym innym przypadku.' }
          ] },
          { chat: [{ k: 'kratek', t: 'Razem: `=JEŻELI(F2>M2;"za drogo?";"ok")`. Znak `>` znaczy „większe”, `<` „mniejsze”, a `=` „równe”. Zagadka:' }] },
          { quiz: { kto: 'kratek', q: 'Harry Potter kosztuje u Ciebie 15 zł, a propozycja w **M2** to 24,95 zł. Co napiszę w **N2**?',
            options: ['`za drogo?`', '`ok`'], ok: 1,
            why: '15 nie jest większe od 24,95. Warunek jest fałszywy, więc biorę trzecią część: „ok”.' } }
        ] },
        { title: 'Część 2: Ocena ceny', blocks: [
          { steps: [K.ocena] },
          { chat: [
            { k: 'kratek', t: '„Za drogo?” stoi przy trzech rzeczach. Spójrz na LEGO City: 150 zł przy propozycji 149,50 zł. Różnica to 50 groszy, a ja i tak ją widzę.' },
            { k: 'ty', t: 'Czemu ze znakiem zapytania?' },
            { k: 'kratek', t: 'Bo ja tylko podpowiadam. Może LEGO jest w świetnym stanie i warto zostawić cenę. Decyzję podejmujesz Ty.' }
          ] },
          { steps: [K.procent] },
          { chat: [{ k: 'kratek', t: 'Przy 40% wyszło ' + ZA40 + ' razy „za drogo?”. Zmieniasz jedną liczbę na Pulpicie, a ja oceniam wszystko od nowa.' }] }
        ] },
        { title: 'Część 3: Daty', blocks: [
          { chat: [{ k: 'kratek', t: 'Teraz daty. Ciekawostka: dla mnie data to liczba dni. Dlatego daty da się odejmować. 23 października minus 19 października to 4 dni.' }] },
          { steps: [K.daty] },
          { chat: [
            { k: 'ty', t: 'Część dat sprzedaży jest pusta.' },
            { k: 'kratek', t: 'Bo te rzeczy jeszcze się nie sprzedały. I tu jest pułapka. Zagadka:' }
          ] },
          { quiz: { kto: 'kratek', q: 'Rzecz nr 3 jeszcze się nie sprzedała, więc **K4** jest puste. Co wyjdzie z `=K4-J4`?',
            options: ['`0`', 'Pusto', 'Bzdura na minusie'], ok: 2,
            why: 'Puste K4 liczę jak zero. Zero minus data to wielka liczba na minusie, czyli bzdura. Dlatego dodamy JEŻELI: „jeśli K jest puste, zostaw pusto”.' } },
          { steps: [K.dni] },
          { chat: [{ k: 'kratek', t: 'Przeczytaj formułę na głos: „jeżeli K2 jest puste, zostaw pusto, a jeśli nie, policz K2 minus J2”. `K2=""` znaczy „K2 jest puste”, a dwa cudzysłowy bez niczego w środku to „nic”.' }] }
        ] },
        { title: 'Część 4: Średnia na Pulpicie', blocks: [
          { steps: [K.pulpit] },
          { chat: [{ k: 'kratek', t: 'ŚREDNIA pomija puste komórki, więc liczy tylko sprzedane rzeczy. Wychodzi ' + liczba(ST.sredniDni) + ' dnia. Tyle średnio czeka rzecz na kupującego.' }] }
        ] },
        { title: 'Co już umiesz i co dalej', blocks: [
          { chat: [
            { k: 'kratek', t: 'Podsumujmy. `JEŻELI` ma trzy części: **warunek; co gdy tak; co gdy nie**. Znaki `>`, `<` i `=` porównują. Tekst stoi w cudzysłowach. **Data** to dla mnie liczba dni, więc daty da się odejmować.' },
            { k: 'kratek', t: 'Dzisiejszą datę wstawisz na dwa sposoby. `=DZIŚ()` zmienia się z każdym dniem. [[Ctrl]] + [[;]] wpisuje datę na stałe. Datę sprzedaży wpisuj zawsze skrótem, bo ma zostać taka, jaka była.' },
            { k: 'kratek', t: 'W następnej misji policzymy, ile sprzedałeś i ile zarobiłeś. Pomogą funkcje, które też mają „JEŻELI” w nazwie.' }
          ] }
        ] }
      ],
      solo: { kto: 'kratek', text: 'Teraz sam. W kolumnie **S** zrób formułę, która pisze `drogie`, gdy Moja cena jest większa niż 100 zł, a `tanie` w każdym innym przypadku. Ile jest drogich rzeczy? Potem skasuj kolumnę S.', hints: [
        'Warunek to `F2>100`.',
        'Napisy `drogie` i `tanie` stoją w cudzysłowach.',
        'Drogich rzeczy jest ' + DROGIE + '.'
      ] },
      check: [
        'W kolumnie N są tylko „za drogo?” i „ok”: trzy razy „za drogo?” przy 50%.',
        'Daty w J i K stoją po prawej stronie komórek.',
        'W kolumnie O liczby są tylko przy sprzedanych rzeczach.',
        'Na Pulpicie w B12 jest ' + liczba(ST.sredniDni) + '.'
      ],
      forParent: {
        teaches: 'JEŻELI (warunek; co gdy tak; co gdy nie), tekst w cudzysłowach, data jako liczba dni, odejmowanie dat, JEŻELI chroniące przed pustą komórką, ŚREDNIA pomijająca puste, DZIŚ() kontra Ctrl + ;.',
        ask: 'Poproś, żeby przeczytał formułę z kolumny N na głos. Zapytaj, dlaczego przy dniach do sprzedaży potrzebne było JEŻELI.'
      }
    });
  })();

  /* Misja 5. LICZ.JEŻELI i SUMA.JEŻELI na Pulpicie, tabelka kategorii i wykres. */
  (function () {
    var IMG = {
      licz: widokPulpitu({ caption: 'B13 liczy sprzedane rzeczy', wiersze: [11, 12, 13], sel: 'B13',
        fx: { cell: 'B13', text: '=LICZ.JEŻELI(Magazyn!H2:H100;"sprzedane")' }, marks: { A11: 'head', B13: 'ok' } }),
      suma: widokPulpitu({ caption: 'B14 dodaje ceny tylko sprzedanych rzeczy', wiersze: [11, 12, 13, 14], sel: 'B14',
        fx: { cell: 'B14', text: '=SUMA.JEŻELI(Magazyn!H2:H100;"sprzedane";Magazyn!F2:F100)' }, marks: { A11: 'head', B13: 'ok', B14: 'ok' } }),
      kat: widokPulpitu({ caption: 'E3 liczy zabawki, bo w D3 są zabawki', kol: ['D', 'E'], wiersze: od(1, 5), sel: 'E3',
        fx: { cell: 'E3', text: '=SUMA.JEŻELI(Magazyn!C$2:C$100;D3;Magazyn!F$2:F$100)', refs: { D3: 'r1' } },
        marks: { D1: 'head', E1: 'head', D3: 'r1', E2: 'ok', E3: 'ok', E4: 'ok', E5: 'ok' } })
    };
    var K = {
      licz: { text: 'Na **Pulpicie** w **A13** wpisz `Sprzedane rzeczy`, a w **B13** wklej formułę.', copy: '=LICZ.JEŻELI(Magazyn!H2:H100;"sprzedane")', sheet: IMG.licz },
      suma: { text: 'W **A14** wpisz `Zarobione`, a w **B14** wklej formułę. Ustaw w B14 walutę.', copy: '=SUMA.JEŻELI(Magazyn!H2:H100;"sprzedane";Magazyn!F2:F100)', sheet: IMG.suma },
      tabelka: { text: 'Kliknij **D1** i wklej tabelkę kategorii.', copy: 'Kategoria\tWartość\n' + KATEGORIE.join('\n') },
      kat: { text: 'W **E2** wklej formułę i przeciągnij uchwytem do **E5**. Ustaw walutę.', copy: '=SUMA.JEŻELI(Magazyn!C$2:C$100;D2;Magazyn!F$2:F$100)', sheet: IMG.kat },
      sprawdz: { text: 'Zaznacz od **E2** do **E5** i spójrz w prawy dolny róg ekranu. Suma ma być taka sama jak **Wartość wszystkiego** w B3.' },
      wykres: { text: 'Zaznacz od **D1** do **E5** i wybierz {{Wstaw}} → {{Wykres}}. W **Edytorze wykresów** po prawej: **Konfiguracja** → **Typ wykresu** → **Wykres kolumnowy**. Potem **Dostosuj** → **Tytuły wykresu i osi** i wpisz `Wartość rzeczy w kategoriach`. Przeciągnij wykres pod tabelki.',
        tip: 'Edytor się zamknął? Kliknij dwa razy na wykres.' }
    };

    M.push({
      id: 'licz-jezeli',
      title: 'Ile sprzedane i ile zarobione',
      subtitle: 'LICZ.JEŻELI, SUMA.JEŻELI i wykres w minutę',
      technique: 'Liczenie z warunkiem i wykres',
      minutes: 30,
      updated: '2026-12-14',
      why: [{ chat: [
        { k: 'kratek', t: 'Pulpit wie już, ile masz rzeczy i ile są warte. Nie wie najważniejszego: **ile sprzedałeś i ile zarobiłeś**.' },
        { k: 'ty', t: 'SUMA kolumny F?' },
        { k: 'kratek', t: 'SUMA dodałaby wszystko, także rzeczy, które leżą w domu. Trzeba dodawać tylko wiersze, które pasują do warunku. Na to są `LICZ.JEŻELI` i `SUMA.JEŻELI`. Na koniec narysujemy wykres.' }
      ] }],
      realWorld: 'Kierowniczka sklepu sprawdza co wieczór, ile sprzedało się butów, a ile kurtek: to jedna SUMA.JEŻELI na kategorię. Na zebraniu pokazuje to wykresem, który nie rysuje się ręcznie, tylko przez Wstaw → Wykres.',
      flow: [
        { title: 'Część 1: Ile sprzedanych', blocks: [
          { chat: [{ k: 'kratek', t: '`LICZ.JEŻELI` przegląda kolumnę i liczy tylko komórki, które pasują. Ma dwie części: **gdzie szukać; czego szukać**. Szukamy w statusach słowa „sprzedane”.' }] },
          { steps: [K.licz] },
          { chat: [{ k: 'kratek', t: 'Wyszło ' + ST.sprzedane + '. Słowo w cudzysłowie musi być identyczne jak w menu statusu. Pamiętasz „sprzedae” z misji 3? Właśnie dlatego robiliśmy menu.' }] }
        ] },
        { title: 'Część 2: Ile zarobione', blocks: [
          { chat: [{ k: 'kratek', t: '`SUMA.JEŻELI` ma trzy części. Szuka w jednej kolumnie, a dodaje liczby z drugiej, z tych samych wierszy:' }] },
          { ops: [
            { code: 'Magazyn!H2:H100', t: '**Gdzie szukać.** Kolumna Status.' },
            { code: '"sprzedane"', t: '**Czego szukać.** Tylko wiersze z tym słowem.' },
            { code: 'Magazyn!F2:F100', t: '**Co dodawać.** Ceny z tych samych wierszy.' }
          ] },
          { quiz: { kto: 'kratek', q: 'LEGO City za 150 zł ma status `wystawione`. Czy dodam jego cenę do Zarobione?',
            options: ['Tak', 'Nie'], ok: 1,
            why: 'Nie. W wierszu LEGO w kolumnie H nie ma „sprzedane”, więc jego ceny nie biorę. Dodaję tylko ceny z wierszy, w których status pasuje.' } },
          { steps: [K.suma] },
          { chat: [{ k: 'kratek', t: 'Zarobiłeś ' + zl(ST.zarobione) + '. Zmień w Magazynie status jakiejś rzeczy na sprzedane, a B13 i B14 od razu to złapią. Potem cofnij.' }] }
        ] },
        { title: 'Część 3: Wartość każdej kategorii', blocks: [
          { chat: [{ k: 'kratek', t: 'To samo dla kategorii: ile warte są książki, zabawki, gry i elektronika. Tym razem warunek nie stoi w cudzysłowie, tylko w komórce obok. Jedna formuła, przeciągnięta w dół, policzy cztery kategorie.' }] },
          { steps: [K.tabelka, K.kat] },
          { chat: [
            { k: 'ty', t: 'Po co dolary w `C$2:C$100`?' },
            { k: 'kratek', t: 'Przy przeciąganiu w dół zakres by zjeżdżał: C3:C101, C4:C102. Dolar przed numerem przypina wiersze. A `D2` nie ma dolara, więc jedzie: w E3 warunkiem jest D3, czyli zabawki.' },
            { k: 'kratek', t: 'Jak sprawdzić, czy wynik jest dobry? Policz drugą drogą. Cztery kategorie razem muszą dać tyle, ile cały sklep.' }
          ] },
          { steps: [K.sprawdz] },
          { chat: [{ k: 'kratek', t: 'Zgadza się? To znaczy, że żadna rzecz nie zgubiła się po drodze. Dwie drogi, ten sam wynik.' }] }
        ] },
        { title: 'Część 4: Wykres', blocks: [
          { chat: [{ k: 'kratek', t: 'Liczby są, ale oko szybciej łapie obrazek. Zaznaczasz tabelkę, a ja rysuję wykres.' }] },
          { steps: [K.wykres] },
          { chat: [{ k: 'kratek', t: 'Wykres **kolumnowy** porównuje, co jest większe. **Kołowy** pokazuje kawałki całości. **Liniowy** pokazuje, jak coś się zmienia w czasie. Zagadka:' }] },
          { quiz: { kto: 'kratek', q: 'Chcesz pokazać, jak rosły Twoje zarobione pieniądze tydzień po tygodniu. Jaki wykres wybierzesz?',
            options: ['Kolumnowy', 'Kołowy', 'Liniowy'], ok: 2,
            why: 'Liniowy. Linia idzie w prawo razem z czasem i od razu widać, czy rośnie.' } }
        ] },
        { title: 'Co już umiesz i co dalej', blocks: [
          { chat: [
            { k: 'kratek', t: 'Podsumujmy. `LICZ.JEŻELI` liczy pasujące wiersze: **gdzie szukać; czego szukać**. `SUMA.JEŻELI` dodaje liczby z pasujących wierszy: **gdzie szukać; czego szukać; co dodawać**. Warunek może stać w cudzysłowie albo w komórce.' },
            { k: 'kratek', t: 'Wynik sprawdzaj drugą drogą, tak jak dziś sumę kategorii. Tak robią dorośli, którzy pracują z liczbami.' },
            { k: 'kratek', t: 'Sztuczka: gwiazdka w warunku zastępuje dowolne litery. `=LICZ.JEŻELI(Magazyn!B2:B100;"LEGO*")` policzy wszystko, co zaczyna się od LEGO.' },
            { k: 'kratek', t: 'W następnej misji sprawdzisz, za ile inni sprzedają takie same rzeczy. Ceny z rynku.' }
          ] }
        ] }
      ],
      solo: { kto: 'kratek', text: 'Teraz sam. W **A15** wpisz `Wystawione`, a w **B15** policz rzeczy ze statusem `wystawione`. Na wzór B13.', hints: [
        'Kliknij B13, skopiuj formułę z paska fx i zmień w niej jedno słowo.',
        'Wychodzi ' + ST.wystawione + '.'
      ] },
      check: [
        'B13 = ' + ST.sprzedane + ', B14 = ' + zl(ST.zarobione) + '.',
        'Najwięcej warte są zabawki: ' + zl(sumaGdzie('C', 'zabawki')) + ', i to ich kolumna na wykresie jest najwyższa.',
        'Suma kolumny E zgadza się z „Wartość wszystkiego” w B3.',
        'Zmiana statusu rzeczy w Magazynie zmienia B13 i B14.'
      ],
      forParent: {
        teaches: 'LICZ.JEŻELI i SUMA.JEŻELI z warunkiem tekstowym i w komórce, pinezki na zakresach, sprawdzanie wyniku drugą drogą, wykres z zaznaczenia i dobór typu wykresu.',
        ask: 'Zapytaj, skąd wie, że wynik jest dobry. Dobra odpowiedź: suma kategorii zgadza się z wartością wszystkiego.'
      }
    });
  })();

  /* Misja 6. Karta Ceny z medianą i WYSZUKAJ.PIONOWO, które przynosi medianę do Magazynu. */
  (function () {
    var SREDNIA_LEGO = suma(CENY[3]) / CENY[3].length;
    var rynek6 = function (k, w, v) { return k === 'R' && w === 7 ? zl(mediana(CENY_NR_6)) : v; };
    var IMG = {
      ceny: { caption: 'Karta „Ceny”: mediana w kolumnie H', fx: { cell: 'H2', text: '=MEDIANA(C2:G2)' }, head: true, sel: 'H2',
        marks: { G2: 'note', H2: 'ok', H3: 'ok', H4: 'ok', H5: 'ok', H6: 'ok', H7: 'ok' }, rows: ceny(NRY_CEN) },
      rynek: widok({ caption: 'Mediana przyszła z karty Ceny', kol: ['A', 'B', 'F', 'R'], wiersze: od(2, 7), sel: 'R4',
        fx: { cell: 'R4', text: '=JEŻELI.BŁĄD(WYSZUKAJ.PIONOWO(A4;Ceny!A:H;8;FAŁSZ);"")', refs: { A4: 'r1' } },
        marks: { A4: 'r1', R4: 'ok', R5: 'ok' } }),
      nr6Przed: widok({ caption: 'Przed: rzecz nr 6 bez ceny z rynku', kol: ['A', 'F', 'R'], wiersze: [6, 7, 8] }),
      nr6Po: widok({ caption: 'Po: cena przyszła sama', kol: ['A', 'F', 'R'], wiersze: [6, 7, 8], wartosc: rynek6, marks: { R7: 'ok' } })
    };
    var K = {
      karta: { text: 'Zrób nową kartę `Ceny`. Kliknij **A1** i wklej po pięć cen podobnych ogłoszeń dla sześciu rzeczy z Magazynu.',
        copy: 'Nr\tRzecz\tCena 1\tCena 2\tCena 3\tCena 4\tCena 5\tMediana\n' + NRY_CEN.map(function (nr) { return [nr, RZECZY[nr - 1][1]].concat(CENY[nr]).join('\t'); }).join('\n') },
      mediana: { text: 'W **H2** wklej medianę i przeciągnij uchwytem do **H7**. Potem zaznacz kolumny od **C** do **H** i ustaw walutę.', copy: '=MEDIANA(C2:G2)',
        tip: 'Zakres może iść w bok: `C2:G2` to pięć komórek w wierszu 2.', sheet: IMG.ceny },
      szukaj: { text: 'Wróć do karty **Magazyn**. W **R1** wpisz `Na rynku`. W **R2** wklej formułę i przeciągnij do **R21**. Ustaw walutę.',
        copy: '=JEŻELI.BŁĄD(WYSZUKAJ.PIONOWO(A2;Ceny!A:H;8;FAŁSZ);"")', sheet: IMG.rynek },
      nr6: { text: 'Na karcie **Ceny** kliknij **A8** i wklej nową wycenę: rzecz numer 6. Przeciągnij formułę z **H7** do **H8**. Wróć do Magazynu i spójrz na wiersz Mario Kart.',
        copy: ['6', RZECZY[5][1]].concat(CENY_NR_6).join('\t'), sheets: [IMG.nr6Przed, IMG.nr6Po] },
      porownaj: { text: 'Porównaj kolumny **F** i **R**: Twoja cena i cena z rynku. Przy której rzeczy obniżyłbyś cenę, a przy której byś ją zostawił?' }
    };

    M.push({
      id: 'ceny',
      title: 'Ceny z rynku',
      subtitle: 'MEDIANA z podobnych ogłoszeń i WYSZUKAJ.PIONOWO, które przynosi ją do Magazynu',
      technique: 'MEDIANA i WYSZUKAJ.PIONOWO',
      minutes: 30,
      updated: '2026-12-14',
      why: [{ chat: [
        { k: 'kratek', t: 'Za ile wystawić rzecz? Najlepiej zapytać rynek: za ile inni wystawiają taką samą.' },
        { k: 'kratek', t: 'Dziś zbierzesz ceny podobnych ogłoszeń na nowej karcie **Ceny**. A potem nauczysz mnie przynosić je do Magazynu.' },
        { k: 'ty', t: 'Wezmę średnią z tych cen.' },
        { k: 'kratek', t: 'Średnią łatwo oszukać. Jedno dziwnie drogie ogłoszenie i średnia skacze w górę. Pokażę Ci lepszą miarę: **medianę**.' }
      ] }],
      realWorld: 'Pośrednicy od mieszkań zbierają ceny podobnych ofert i patrzą na środek, a nie na najdroższą. A kasa w sklepie przy każdym piknięciu robi to samo co WYSZUKAJ.PIONOWO: kod z etykiety idzie do cennika, cennik oddaje cenę.',
      flow: [
        { title: 'Część 1: Karta Ceny', blocks: [
          { steps: [K.karta] },
          { chat: [{ k: 'kratek', t: 'W kolumnie **Nr** są te same numery co w Magazynie. To ważne: po numerze połączę obie karty. Nazwy rzeczy są tylko dla Ciebie, żebyś wiedział, co jest co.' }] }
        ] },
        { title: 'Część 2: Mediana', blocks: [
          { chat: [{ k: 'kratek', t: '**Mediana** to cena ze środka. Ustawiasz ceny od najmniejszej do największej i bierzesz tę, która stoi w środku. Zagadka:' }] },
          { quiz: { kto: 'kratek', q: 'Ceny LEGO City: 120, 135, 140, 160 i 199 zł. Która to mediana?',
            options: ['140 zł', zl(SREDNIA_LEGO), '199 zł'], ok: 0,
            why: 'Tak, 140 zł stoi w środku: dwie ceny są niżej, dwie wyżej. Średnia to ' + zl(SREDNIA_LEGO) + ', bo podbiło ją jedno ogłoszenie za 199 zł. Mediana się tym nie przejmuje.' } },
          { steps: [K.mediana] },
          { chat: [{ k: 'kratek', t: 'Nie musisz sam ustawiać cen po kolei. `MEDIANA` robi to za Ciebie i od razu podaje środek.' }] }
        ] },
        { title: 'Część 3: Przynieś cenę do Magazynu', blocks: [
          { chat: [
            { k: 'kratek', t: 'Mediany są na karcie Ceny, a potrzebne są w Magazynie, obok Twojej ceny. Przepisywać ręcznie? Nie. Nauczę się je przynosić.' },
            { k: 'kratek', t: '`WYSZUKAJ.PIONOWO` działa jak kasa w sklepie. Bierze numer, szuka go w cenniku i oddaje cenę z tego samego wiersza. Ma cztery części:' }
          ] },
          { ops: [
            { code: 'A2', t: '**Czego szukam.** Numeru rzeczy z tego wiersza Magazynu.' },
            { code: 'Ceny!A:H', t: '**Gdzie szukam.** Kolumny od A do H na karcie Ceny. Numer musi stać w pierwszej z nich.' },
            { code: '8', t: '**Którą kolumnę przynieść.** H to ósma kolumna, licząc od A. W niej jest mediana.' },
            { code: 'FAŁSZ', t: '**Tylko dokładnie ten numer.** Bez tego mógłbym przynieść cenę podobnego numeru.' }
          ] },
          { quiz: { kto: 'kratek', q: 'Harry Potter ma numer 1, a na karcie Ceny nie ma wiersza z numerem 1. Co przyniesie WYSZUKAJ.PIONOWO?',
            options: ['0 zł', '`#N/A`', 'Cenę innej rzeczy'], ok: 1,
            why: '`#N/A` to mój sposób na „nie znalazłem”. To nie awaria, tylko odpowiedź. Żeby nie straszyło w tabeli, owiniemy formułę w `JEŻELI.BŁĄD`: „jeśli wyjdzie błąd, zostaw pusto”.' } },
          { steps: [K.szukaj] },
          { chat: [{ k: 'kratek', t: 'Przy sześciu rzeczach jest cena z rynku, a przy reszcie pusto. Formuła wygląda groźnie, ale to dwie rzeczy w sobie: w środku szukanie, na zewnątrz „jeśli błąd, to pusto”.' }] }
        ] },
        { title: 'Część 4: Nowa wycena', blocks: [
          { chat: [{ k: 'kratek', t: 'Teraz najlepsze. Dopiszesz wycenę jednej rzeczy na karcie Ceny i nie dotkniesz Magazynu.' }] },
          { steps: [K.nr6] },
          { chat: [{ k: 'kratek', t: 'Cena Mario Kart pojawiła się w Magazynie sama. Formuła w kolumnie R od początku szukała numeru 6. Teraz go znalazła.' }] },
          { steps: [K.porownaj] }
        ] },
        { title: 'Co już umiesz i co dalej', blocks: [
          { chat: [
            { k: 'kratek', t: 'Podsumujmy. **Mediana** to środek i nie daje się oszukać jednej dziwnej cenie. `WYSZUKAJ.PIONOWO` szuka numeru i przynosi wartość z tego samego wiersza. `#N/A` znaczy „nie znalazłem”, a `JEŻELI.BŁĄD` zamienia to na pusto.' },
            { k: 'kratek', t: 'Jak poznać nową funkcję? Kliknij pustą komórkę i wpisz na przykład `=MEDIANA(`. Pokażę dymek z opisem i przykładem. [[Esc]] go zamyka.' },
            { k: 'kratek', t: 'W następnej misji poznasz narzędzie, które liczy podsumowania bez pisania formuł: **tabelę przestawną**.' }
          ] }
        ] }
      ],
      solo: { kto: 'kratek', text: 'Prawdziwa wycena. Wybierz jedną rzecz z karty Pomysły. Znajdź na Vinted albo OLX pięć podobnych ogłoszeń: do oglądania nie trzeba konta. Wpisz ich ceny w wierszu 9 karty Ceny, z numerem 21. Ile wychodzi mediana? Jeśli zabraknie czasu, dokończ następnego dnia.', hints: [
        'Szukaj tej samej rzeczy w podobnym stanie.',
        'Formułę z H8 przeciągnij o jeden wiersz w dół.'
      ] },
      check: [
        'W kolumnie H są mediany: ' + NRY_CEN.map(function (nr) { return zl(mediana(CENY[nr])); }).join(', ') + ', a potem ' + zl(mediana(CENY_NR_6)) + '.',
        'W Magazynie w kolumnie R jest siedem cen z rynku, a przy reszcie pusto.',
        'Umiesz powiedzieć, co znaczy 8 w formule i co znaczyłoby #N/A.'
      ],
      forParent: {
        teaches: 'Druga karta z danymi, MEDIANA na zakresie w wierszu i różnica wobec średniej, WYSZUKAJ.PIONOWO po numerze, #N/A i JEŻELI.BŁĄD, podpowiedzi funkcji jako źródło wiedzy.',
        ask: 'Zapytaj, dlaczego do wyceny lepsza jest mediana niż średnia i skąd w formule wzięło się 8.'
      }
    });
  })();

  /* Misja 7. Tabela przestawna: Wiersze, Wartości, Filtry i zamiana pola na inne. */
  (function () {
    var KAT = KATEGORIE.slice().sort();
    var SPRZ_PLAT = ['OLX', 'Vinted'].map(function (p) { return W.filter(function (w) { return w.G === p && w.H === 'sprzedane'; }); });
    var IMG = {
      suma: { caption: 'Karta „Analiza”: wartość rzeczy w kategoriach', head: true, marks: { A6: 'head', B6: 'head' },
        rows: [['Kategoria', 'SUMA z Moja cena']].concat(KAT.map(function (k) { return [k, zl(sumaGdzie('C', k))]; }), [['Suma końcowa', zl(ST.suma)]]) },
      oba: { caption: 'Druga wartość: ile rzeczy w każdej kategorii', head: true, marks: { A6: 'head', B6: 'head', C6: 'head' },
        rows: [['Kategoria', 'SUMA z Moja cena', 'ILE.LICZB z Nr']].concat(KAT.map(function (k) { return [k, zl(sumaGdzie('C', k)), String(ileGdzie('C', k))]; }), [['Suma końcowa', zl(ST.suma), String(ST.ile)]]) },
      platformy: { caption: 'Filtr: tylko sprzedane. W wierszach Platforma.', head: true, marks: { A4: 'head', B4: 'head', C4: 'head' },
        rows: [['Platforma', 'SUMA z Moja cena', 'ILE.LICZB z Nr']].concat(['OLX', 'Vinted'].map(function (p, i) { var s = SPRZ_PLAT[i]; return [p, zl(suma(s.map(function (w) { return w.F; }))), String(s.length)]; }), [['Suma końcowa', zl(ST.zarobione), String(ST.sprzedane)]]) }
    };
    var K = {
      utworz: { text: 'Karta **Magazyn**. Kliknij literę **A**, przytrzymaj [[Shift]] i kliknij literę **R**: zaznaczasz całe kolumny. Wybierz {{Wstaw}} → {{Tabela przestawna}} → **Nowy arkusz** → **Utwórz**. Nową kartę nazwij `Analiza`.' },
      wiersze: { text: 'W **Edytorze tabeli przestawnej** po prawej: przy **Wiersze** kliknij **Dodaj** i wybierz **Kategoria**. Przy **Wartości** kliknij **Dodaj** i wybierz **Moja cena**.', sheet: IMG.suma },
      ile: { text: 'Jeszcze raz przy **Wartości** kliknij **Dodaj** i wybierz **Nr**. W nowym polu zmień **Podsumuj według** na **ILE.LICZB**.', tip: 'W niektórych wersjach Arkuszy ta opcja nazywa się po angielsku **COUNT**.', sheet: IMG.oba },
      filtr: { text: 'Przy **Filtry** kliknij **Dodaj** i wybierz **Status**. Zostaw zaznaczone tylko `sprzedane` i kliknij **OK**.' },
      platforma: { text: 'Przy **Wiersze** kliknij **X** obok Kategoria. Potem **Dodaj** i wybierz **Platforma**.', sheet: IMG.platformy }
    };

    M.push({
      id: 'przestawna',
      title: 'Tabela przestawna liczy za Ciebie',
      subtitle: 'Podsumowania z Magazynu w kilka kliknięć, bez formuł',
      technique: 'Tabela przestawna',
      minutes: 30,
      updated: '2026-12-14',
      why: [{ chat: [
        { k: 'kratek', t: 'Na Pulpicie każdą liczbę liczy osobna formuła. Dziś pokażę Ci coś, co liczy podsumowania bez pisania formuł: **tabelę przestawną**.' },
        { k: 'ty', t: 'Co się w niej przestawia?' },
        { k: 'kratek', t: 'Pytanie. Wybierasz, po czym grupować, na przykład po kategorii, i co liczyć, na przykład sumę cen. Zmieniasz jedno pole, a ta sama tabela odpowiada na inne pytanie.' }
      ] }],
      realWorld: 'Analitycy w sklepach internetowych codziennie przestawiają takie tabele: sprzedaż według miast, dni tygodnia, kategorii. Wiele raportów to w środku jedna tabela przestawna.',
      flow: [
        { title: 'Część 1: Nowa tabela przestawna', blocks: [
          { chat: [{ k: 'kratek', t: 'Tabela przestawna potrzebuje źródła, czyli danych, z których liczy. Źródłem będzie cały Magazyn.' }] },
          { steps: [K.utworz] },
          { chat: [
            { k: 'ty', t: 'Czemu całe kolumny, a nie tylko A1:R21?' },
            { k: 'kratek', t: 'Bo nowe rzeczy same wejdą do tabeli. To ten sam zapas co F100 w SUMA. A tabela przestawna niczego nie zmienia w Magazynie: to osobny widok na nowej karcie.' },
            { k: 'kratek', t: 'Po prawej widzisz **Edytor tabeli przestawnej**. Najważniejsze pola: **Wiersze** (po czym grupować), **Wartości** (co liczyć) i **Filtry** (co pominąć).' }
          ] }
        ] },
        { title: 'Część 2: Wiersze i wartości', blocks: [
          { chat: [{ k: 'kratek', t: 'Pierwsze pytanie: ile warte są rzeczy w każdej kategorii? Grupujemy po kategorii, liczymy sumę cen.' }] },
          { steps: [K.wiersze] },
          { chat: [{ k: 'kratek', t: 'Cztery kategorie i suma końcowa, bez jednej formuły. Teraz dołóżmy, ile rzeczy jest w każdej kategorii.' }] },
          { steps: [K.ile] },
          { chat: [
            { k: 'ty', t: 'Czemu ILE.LICZB, a nie SUMA?' },
            { k: 'kratek', t: 'SUMA dodałaby numery: 1 + 2 + 3 i tak dalej. Bzdura. ILE.LICZB liczy, ile jest numerów, czyli ile jest rzeczy.' }
          ] },
          { quiz: { kto: 'kratek', q: 'Suma końcowa w kolumnie z cenami to ' + zl(ST.suma) + '. Gdzie jeszcze powinna stać ta sama liczba?',
            options: ['Na Pulpicie w B3, Wartość wszystkiego', 'Nigdzie, to nowa liczba', 'W Magazynie w kolumnie E'], ok: 0,
            why: 'Tak. Dwie różne drogi, ten sam wynik. Jeśli się zgadza, wiesz, że oba sposoby liczą dobrze.' } }
        ] },
        { title: 'Część 3: Filtr', blocks: [
          { chat: [{ k: 'kratek', t: 'Nowe pytanie: ile zarobiłeś w każdej kategorii? Te same wiersze, tylko bez rzeczy, które się nie sprzedały. Na to jest **filtr**.' }] },
          { steps: [K.filtr] },
          { chat: [{ k: 'kratek', t: 'Suma końcowa to teraz ' + zl(ST.zarobione) + '. Tyle samo co Zarobione na Pulpicie. Znowu dwie drogi, ten sam wynik.' }] }
        ] },
        { title: 'Część 4: Inne pytanie, ta sama tabela', blocks: [
          { chat: [{ k: 'kratek', t: 'Na której platformie zarobiłeś więcej: Vinted czy OLX? Nie piszesz nowej tabeli. Zmieniasz jedno pole. Zagadka:' }] },
          { quiz: { kto: 'kratek', q: 'W polu Wiersze zamieniasz Kategorię na Platformę. Ile wierszy z danymi będzie miała tabela, nie licząc nagłówka i sumy końcowej?',
            options: ['2', '4', '20'], ok: 0,
            why: 'Dwa: OLX i Vinted. Tabela przestawna robi jeden wiersz dla każdej różnej wartości w kolumnie. Platformy masz dwie.' } },
          { steps: [K.platforma] },
          { chat: [{ k: 'kratek', t: 'Odpowiedź w sekundę i bez jednej formuły. Tak pracują ludzie, którzy codziennie zadają danym pytania.' }] }
        ] },
        { title: 'Co już umiesz i co dalej', blocks: [
          { chat: [
            { k: 'kratek', t: 'Podsumujmy. **Tabela przestawna** liczy podsumowania bez formuł. **Wiersze** mówią, po czym grupować. **Wartości** mówią, co liczyć: SUMA albo ILE.LICZB. **Filtry** pomijają to, czego nie chcesz.' },
            { k: 'kratek', t: 'Sztuczka: kliknij dwa razy dowolną liczbę w tabeli przestawnej. Otworzę nową kartę z wierszami, z których ta liczba powstała. Potem tę kartę usuń: prawy przycisk na karcie → **Usuń**.' },
            { k: 'kratek', t: 'W następnej misji zajmiemy się tekstem: gotowe opisy ogłoszeń i karta z radami.' }
          ] }
        ] }
      ],
      solo: { kto: 'kratek', text: 'Teraz sam. Zrób z Magazynu drugą tabelę przestawną, na nowym arkuszu: ile rzeczy jest w każdym statusie i ile są warte.', hints: [
        'Wiersze: Status.',
        'Wartości: Moja cena (SUMA) i Nr (ILE.LICZB).',
        'W domu leżą rzeczy warte ' + zl(sumaGdzie('H', 'w domu')) + '.'
      ] },
      check: [
        'Bez filtra suma końcowa to ' + zl(ST.suma) + ' i ' + ST.ile + ' rzeczy, tak samo jak na Pulpicie.',
        'Z filtrem „sprzedane” suma końcowa to ' + zl(ST.zarobione) + ', tyle co „Zarobione” na Pulpicie.',
        'Wiesz, gdzie w edytorze są Wiersze, Wartości i Filtry.'
      ],
      forParent: {
        teaches: 'Tabela przestawna z całych kolumn: Wiersze, Wartości (SUMA, ILE.LICZB), Filtry, zamiana pola na inne, porównanie wyniku z formułami na Pulpicie.',
        ask: 'Zadaj pytanie, na które odpowie tabela przestawna: „ile zarobiłeś na książkach?”. Niech pokaże, jak zmienić tabelę, żeby odpowiedzieć.'
      }
    });
  })();

  /* Misja 8. Sklejanie tekstu znakiem &, zawijanie, karta Wiedza z menu tematów, link i szukanie. */
  (function () {
    var IMG = {
      tytul: widok({ caption: 'P2 skleja nazwę i stan', kol: ['B', 'D', 'P'], wiersze: [2, 3, 4], sel: 'P2',
        fx: { cell: 'P2', text: '=B2&" - stan "&D2', refs: { B2: 'r1', D2: 'r2' } }, marks: { B2: 'r1', D2: 'r2', P2: 'ok', P3: 'ok', P4: 'ok' } }),
      opis: widok({ caption: 'Q3: gotowy opis ogłoszenia', kol: ['F', 'Q'], wiersze: [2, 3, 4], sel: 'Q3',
        fx: { cell: 'Q3', text: '="Sprzedam: "&B3&". Stan: "&D3&". Cena: "&F3&" zł."' }, marks: znaki('Q', 2, 4, 'ok') }),
      wiedza: { caption: 'Karta „Wiedza”: w D3 jest link', head: true, sel: 'D3',
        rows: [['Temat', 'Rada', 'Od kogo', 'Link']].concat(WIEDZA.map(function (w, i) { return w.concat([i === 1 ? 'Vinted' : '']); })) }
    };
    var K = {
      tytul: { text: 'Karta **Magazyn**. W **P1** wpisz `Tytuł`. W **P2** wklej formułę i przeciągnij uchwytem do **P21**.', copy: '=B2&" - stan "&D2', sheet: IMG.tytul },
      opis: { text: 'W **Q1** wpisz `Opis`. W **Q2** wklej formułę i przeciągnij do **Q21**.', copy: '="Sprzedam: "&B2&". Stan: "&D2&". Cena: "&F2&" zł."' },
      zawin: { text: 'Kliknij literę **Q** nad kolumną i wybierz {{Formatuj}} → {{Zawijanie tekstu}} → {{Zawijaj}}.', sheet: IMG.opis },
      kopiuj: { text: 'Kliknij **Q3** i wciśnij [[Ctrl]] + [[C]]. Otwórz Notatnik albo inne pole do pisania i wciśnij [[Ctrl]] + [[V]]. Wkleja się gotowy opis, a nie formuła.' },
      karta: { text: 'Zrób nową kartę `Wiedza`. Kliknij **A1** i wklej pierwsze rady. Pogrub nagłówek, zablokuj wiersz 1, poszerz kolumnę **B** i ustaw w niej zawijanie tekstu.',
        copy: 'Temat\tRada\tOd kogo\tLink\n' + WIEDZA.map(function (w) { return w.join('\t'); }).join('\n') },
      tematy: { text: 'Zaznacz od **A2** do **A200** i wybierz {{Wstaw}} → {{Menu}}. Opcje: `zdjęcia`, `ceny`, `pakowanie`, `rozmowa`, `uwaga`. Kliknij **Gotowe**.' },
      link: { text: 'Kliknij **D3** i wciśnij [[Ctrl]] + [[K]]. Wpisz tekst `Vinted` i adres `https://www.vinted.pl`, potem kliknij **Zastosuj**.', sheet: IMG.wiedza },
      szukaj: { text: 'Wciśnij [[Ctrl]] + [[F]] i wpisz `kopert`. Patrz, która komórka się podświetla.' }
    };

    M.push({
      id: 'wiedza',
      title: 'Tekst: opis ogłoszenia i baza wiedzy',
      subtitle: 'Sklejanie tekstu, zawijanie, linki i szukanie',
      technique: 'Tekst w arkuszu',
      minutes: 30,
      updated: '2026-12-14',
      why: [{ chat: [
        { k: 'kratek', t: 'Każda rzecz potrzebuje ogłoszenia: tytułu i opisu. Pisać 20 opisów ręcznie? Nuda. Dziś skleję je za Ciebie.' },
        { k: 'ty', t: 'Skleisz? Jak klejem?' },
        { k: 'kratek', t: 'Prawie. Znak `&` łączy kawałki w jeden napis: tekst z komórek i Twoje słowa w cudzysłowach. A potem zrobisz kartę **Wiedza**, czyli rady, jak dobrze sprzedawać.' }
      ] }],
      realWorld: 'Duże sklepy nie piszą opisów ręcznie dla dziesięciu tysięcy produktów: mają szablon i formułę. A działy obsługi klienta mają bazy z setkami odpowiedzi: nowa osoba w pracy nie musi wszystkiego pamiętać, tylko umieć szukać.',
      flow: [
        { title: 'Część 1: Tytuł z kawałków', blocks: [
          { chat: [{ k: 'kratek', t: 'Tytuł ogłoszenia to nazwa rzeczy i jej stan. Obie są już w Magazynie, w kolumnach B i D. Wystarczy je skleić. Zagadka:' }] },
          { quiz: { kto: 'kratek', q: 'W **B2** jest `' + RZECZY[0][1] + '`, a w **D2** `' + RZECZY[0][3] + '`. Co da formuła `=B2&" - stan "&D2`?',
            options: ['`' + RZECZY[0][1] + ' - stan ' + RZECZY[0][3] + '`', '`B2 - stan D2`', '`' + RZECZY[0][1] + '-stan' + RZECZY[0][3] + '`'], ok: 0,
            why: 'Tak. Adresy zamieniam na to, co w nich jest. A tekst w cudzysłowach wstawiam dokładnie tak, jak go napisałeś, razem ze spacjami.' } },
          { steps: [K.tytul] },
          { chat: [{ k: 'kratek', t: 'Spacje też muszą stać w cudzysłowach. Bez nich wyjdzie „' + RZECZY[0][1] + '-stan' + RZECZY[0][3] + '”, wszystko zlepione.' }] }
        ] },
        { title: 'Część 2: Opis ogłoszenia', blocks: [
          { chat: [{ k: 'kratek', t: 'Opis jest dłuższy, ale zasada ta sama: kawałek tekstu, adres, kawałek tekstu, adres. Każdy kawałek tekstu w cudzysłowach, a między kawałkami `&`.' }] },
          { steps: [K.opis] },
          { chat: [
            { k: 'ty', t: 'Opisy wychodzą poza komórkę i ich nie widać.' },
            { k: 'kratek', t: 'Na to jest **zawijanie**. Długi tekst nie wychodzi poza komórkę, tylko łamie się na kilka linijek. Komórka robi się wyższa i widać całość.' }
          ] },
          { steps: [K.zawin, K.kopiuj] },
          { chat: [{ k: 'kratek', t: 'Zmień w Magazynie cenę albo stan, a opis poprawi się sam. To jest **szablon**: piszesz go raz, a działa dla każdej rzeczy.' }] }
        ] },
        { title: 'Część 3: Karta Wiedza', blocks: [
          { chat: [{ k: 'kratek', t: 'Teraz baza wiedzy. Jedna rada w jednym wierszu, tak jak jedna rzecz w Magazynie. Temat wybierasz z menu, żeby łatwo było potem filtrować.' }] },
          { steps: [K.karta, K.tematy, K.link] },
          { chat: [{ k: 'kratek', t: 'Link w komórce działa jak w internecie. Kliknij D3, a pokażę okienko z adresem. Klikasz adres i otwiera się strona.' }] }
        ] },
        { title: 'Część 4: Szukanie', blocks: [
          { chat: [{ k: 'kratek', t: 'Dziś rad jest sześć. Za rok może być pięćdziesiąt. Zagadka:' }] },
          { quiz: { kto: 'kratek', q: 'Masz 50 rad i szukasz tej o kopertach. Co będzie najszybsze?',
            options: ['Przewijać i czytać po kolei', '[[Ctrl]] + [[F]] i wpisać kawałek słowa', 'Posortować kartę'], ok: 1,
            why: 'Tak. Ctrl + F podświetla każdą komórkę z tym słowem. Wystarczy kawałek: „kopert” znajdzie i „kopertę”, i „koperty”.' } },
          { steps: [K.szukaj] }
        ] },
        { title: 'Co już umiesz i co dalej', blocks: [
          { chat: [
            { k: 'kratek', t: 'Podsumujmy. `&` skleja kawałki w jeden napis. Tekst stoi w cudzysłowach, razem ze spacjami. **Zawijanie** łamie długi tekst na linijki. [[Ctrl]] + [[K]] wstawia link, a [[Ctrl]] + [[F]] szuka.' },
            { k: 'kratek', t: 'Gdy chcesz poprawić jeden opis ręcznie, skopiuj komórkę i wklej ją skrótem [[Ctrl]] + [[Shift]] + [[V]]. Wklei się sam tekst, bez formuły.' },
            { k: 'kratek', t: 'W następnej misji Pulpit dostanie cel i pasek postępu. Zobaczysz, ile brakuje do rzeczy, na którą zbierasz.' }
          ] }
        ] }
      ],
      solo: { kto: 'kratek', text: 'Rady od dorosłych. Zapytaj dwie dorosłe osoby: „Co sprzedałeś kiedyś w internecie i jaką masz jedną radę?”. Jedną z nich może być tata albo mama. Wpisz ich rady w nowych wierszach karty Wiedza, z tematem z menu i imieniem w kolumnie C.', hints: [
        'Nie musisz zdążyć dziś. Ważne, żeby rady trafiły do arkusza.',
        'Potrzebujesz nowego tematu? Kliknij komórkę z menu, a potem ikonę ołówka.'
      ] },
      check: [
        'Każda rzecz ma tytuł i opis, a nikt ich nie przepisywał ręcznie.',
        'Długie opisy i rady są zawinięte i widać je w całości.',
        'Temat rady wybiera się z menu, a w D3 jest działający link.'
      ],
      forParent: {
        teaches: 'Sklejanie tekstu znakiem &, zawijanie tekstu, kopiowanie wyniku formuły jako tekstu, karta z radami z menu tematów, link (Ctrl + K), szukanie (Ctrl + F).',
        ask: 'Poproś, żeby skopiował opis jednej rzeczy do wiadomości do Ciebie. Zapytaj, jak znajdzie radę o pakowaniu, gdy rad będzie 50. Bądź jedną z dwóch osób, które dają mu radę.'
      }
    });
  })();

  /* Misja 9. Cel oszczędzania, procent i pasek z POWT, ochrona formuł i plik w telefonie. */
  (function () {
    var PASEK = '=POWT("█";ZAOKR(MIN(B18;1)*10;0))&POWT("░";10-ZAOKR(MIN(B18;1)*10;0))';
    var IMG = {
      cel: widokPulpitu({ caption: 'B18: zarobione podzielone przez cel', wiersze: [14, 15, 16, 17, 18], sel: 'B18',
        fx: { cell: 'B18', text: '=B14/B17', refs: { B14: 'r1', B17: 'r2' } }, marks: { B14: 'r1', B17: 'r2', B18: 'ok' } }),
      pasek: widokPulpitu({ caption: 'Pasek: ' + KRATKI + ' pełnych kratek z 10', wiersze: [17, 18, 19], sel: 'B19',
        fx: { cell: 'B19', text: PASEK }, marks: { B19: 'ok' } })
    };
    var K = {
      cel: { text: 'Na **Pulpicie** w **A17** wpisz `Cel`, a w **B17** cenę rzeczy, na którą zbierasz, albo na razie `300`. Ustaw w B17 walutę. W **A18** wpisz `Zebrane`, w **B18** wklej formułę i wybierz {{Formatuj}} → {{Liczba}} → {{Procent}}.',
        copy: '=B14/B17', sheet: IMG.cel },
      pasek: { text: 'W **A19** wpisz `Pasek`, a w **B19** wklej formułę.', copy: PASEK, sheet: IMG.pasek },
      wyglad: { text: 'Pogrub **B14** i **B19** i powiększ w nich czcionkę polem z liczbą na pasku narzędzi. Potem wybierz {{Widok}} → {{Pokaż}} i wyłącz **Linie siatki**.' },
      ochrona: { text: 'Na Pulpicie zaznacz od **B2** do **B19**. Wybierz {{Dane}} → {{Chroń arkusze i zakresy}} → **Ustaw uprawnienia** → **Pokaż ostrzeżenie podczas edytowania tego zakresu** → **Gotowe**. To samo zrób w Magazynie dla zakresu **L2:R100**.' },
      ochronaTest: { text: 'Spróbuj wpisać coś w **B14**. Zobaczysz pytanie, czy na pewno. Kliknij **Anuluj**.' },
      telefon: { text: 'Razem z rodzicem zainstaluj w telefonie aplikację **Arkusze Google** i zaloguj się tym samym kontem. Otwórz `Sklep treningowy` i zmień status rzeczy numer 4 na `sprzedane`. Zajrzyj na komputerze do Pulpitu. Potem cofnij zmianę.' },
      udostepnianie: { text: 'Na komputerze kliknij **Udostępnij** i sprawdź dwie rzeczy: na liście osób jest tylko rodzic, a **Dostęp ogólny** to **Ograniczony**. Zamknij okno.' }
    };

    M.push({
      id: 'pulpit',
      title: 'Cel, pasek i ochrona',
      subtitle: 'Pulpit na finał, zabezpieczenie formuł i sklep w telefonie',
      technique: 'Pulpit i ochrona',
      minutes: 30,
      updated: '2026-12-14',
      why: [{ chat: [
        { k: 'kratek', t: 'Pulpit liczy już sporo. Brakuje mu odpowiedzi na najważniejsze pytanie: **ile jeszcze do celu?**' },
        { k: 'ty', t: 'Jakiego celu?' },
        { k: 'kratek', t: 'Rzeczy, na którą zbierasz. Najlepiej wybierz ją razem z tatą albo mamą. Nie masz jeszcze celu? Wpisz na razie 300 zł i zmień później.' },
        { k: 'kratek', t: 'Dziś: cel, procent i pasek postępu z kratek. Potem **ochrona**, żeby nikt przypadkiem nie skasował formuł. I sklep w telefonie.' }
      ] }],
      realWorld: 'Zbiórki w internecie pokazują pasek „zebrano 70%”. W firmach plik z ważnymi liczbami ma chronione formuły i historię zmian: gdy coś się nie zgadza, widać, kto i kiedy zmienił komórkę.',
      flow: [
        { title: 'Część 1: Cel i procent', blocks: [
          { chat: [{ k: 'kratek', t: '**Procent** to dzielenie: część przez całość. 150 zł z 300 zł to 0,5, czyli 50%. U Ciebie częścią są zarobione pieniądze z B14, a całością cel z B17. Zanim wpiszesz formułę, zagadka:' }] },
          { quiz: { kto: 'kratek', q: 'Co pokaże `=B14/B17`, gdy komórka **B17** z celem będzie jeszcze pusta?',
            options: ['0%', '`#DZIEL/0!`', '100%'], ok: 1,
            why: 'Pustą komórkę liczę jak zero, a przez zero dzielić nie wolno. Na matematyce też nie. `#DZIEL/0!` to mój sposób, żeby to powiedzieć. Wpisz cel, a błąd zniknie.' } },
          { steps: [K.cel] },
          { chat: [{ k: 'kratek', t: 'Masz ' + procent(ZEBRANE) + ' celu. Zmień cel w B17, a procent przeliczy się sam.' }] }
        ] },
        { title: 'Część 2: Pasek z kratek', blocks: [
          { chat: [{ k: 'kratek', t: 'Teraz rysujemy. Funkcja `POWT` powtarza znak tyle razy, ile każesz. `=POWT("█";3)` daje trzy pełne kratki. Pasek to kilka takich kawałków sklejonych znakiem `&`:' }] },
          { ops: [
            { code: 'MIN(B18;1)', t: 'Bierze mniejszą z dwóch liczb. Przy 120% weźmie 1, czyli 100%. Dzięki temu pasek nie urośnie ponad 10 kratek.' },
            { code: 'ZAOKR(…*10;0)', t: 'Mnoży przez 10 i zaokrągla do całości. 92% to 9,2, czyli 9 kratek.' },
            { code: 'POWT("█";…)', t: 'Rysuje tyle pełnych kratek.' },
            { code: '&POWT("░";10-…)', t: 'Dokleja puste kratki, żeby razem zawsze było 10.' }
          ] },
          { chat: [
            { k: 'ty', t: 'Muszę umieć napisać to sam?' },
            { k: 'kratek', t: 'Nie. Ważne, żebyś wiedział, co robi który kawałek. Długie formuły zawsze składają się z małych kawałków, a każdy robi jedną rzecz.' }
          ] },
          { quiz: { kto: 'kratek', q: 'Masz ' + procent(ZEBRANE) + ' celu. Ile pełnych kratek narysuje pasek?',
            options: [String(KRATKI + 1), String(KRATKI), String(Math.round(ZEBRANE * 100))], ok: 1,
            why: procent(ZEBRANE) + ' razy 10 to ' + liczba(Math.round(ZEBRANE * 1000) / 100) + ', a ZAOKR robi z tego ' + KRATKI + '. Do następnej kratki brakuje jeszcze trochę.' } },
          { steps: [K.pasek, K.wyglad] },
          { chat: [{ k: 'kratek', t: 'Bez linii siatki Pulpit wygląda jak ekran aplikacji, a nie jak arkusz. A wszystko pod spodem to dalej zwykłe formuły.' }] }
        ] },
        { title: 'Część 3: Ochrona', blocks: [
          { chat: [
            { k: 'kratek', t: 'Arkusz jest pełen formuł. Jedno przypadkowe wpisanie liczby w B14 i Pulpit zaczyna kłamać. Nikt nie zauważy, że formuły już tam nie ma.' },
            { k: 'kratek', t: 'Dlatego włączymy **ostrzeżenie**. Zanim ktoś nadpisze formułę, zapytam: „na pewno?”.' }
          ] },
          { steps: [K.ochrona, K.ochronaTest] },
          { chat: [{ k: 'kratek', t: 'Ostrzeżenie tylko pyta, niczego nie blokuje. Cel w B17 i procent w B9 dalej zmienisz: potwierdzasz i gotowe.' }] }
        ] },
        { title: 'Część 4: Sklep w telefonie', blocks: [
          { chat: [{ k: 'kratek', t: 'Sprzedaż dzieje się w telefonie: tam piszą kupujący. Dobrze mieć sklep pod ręką.' }] },
          { steps: [K.telefon] },
          { chat: [{ k: 'kratek', t: 'Ten sam plik, dwa ekrany. Zmiana w telefonie od razu jest na komputerze, bo plik leży na Dysku Google. Skoro plik jest w internecie, sprawdźmy, kto go widzi.' }] },
          { steps: [K.udostepnianie] }
        ] },
        { title: 'Co już umiesz i co dalej', blocks: [
          { chat: [
            { k: 'kratek', t: 'Podsumujmy. **Procent** to dzielenie części przez całość. `POWT` powtarza znak. `MIN` pilnuje, żeby liczba nie przekroczyła granicy. **Ochrona** pyta, zanim nadpiszesz formułę. Plik działa też w telefonie.' },
            { k: 'kratek', t: 'Gdy coś zniknie albo się zmieni, a nie wiesz kiedy: {{Plik}} → {{Historia zmian}} → {{Zobacz historię zmian}}. Pamiętam każdą wersję, z datą.' },
            { k: 'kratek', t: 'Sztuczka: chwyć kartę **Pulpit** na dole ekranu i przeciągnij ją na sam początek. Najważniejsze liczby będą zawsze pierwsze.' },
            { k: 'kratek', t: 'Tu kończy się Sklep treningowy. W dwóch ostatnich misjach budujesz swój prawdziwy sklep, od zera.' }
          ] }
        ] }
      ],
      solo: { kto: 'kratek', text: 'Teraz sam. Dopisz na Pulpicie wiersz `Brakuje`: ile złotych zostało do celu. Ma pokazywać zero, a nie liczbę na minusie, gdy cel jest już zdobyty.', hints: [
        'Cel minus zarobione.',
        '`MAX` z zera i tej różnicy nigdy nie spadnie poniżej zera.'
      ] },
      check: [
        'B18 pokazuje ' + procent(ZEBRANE) + ', a pasek ma ' + KRATKI + ' pełnych kratek.',
        'Zmiana celu w B17 zmienia procent i pasek.',
        'Próba wpisania czegoś w chronioną komórkę kończy się pytaniem Arkusza.',
        'Zmiana z telefonu pojawiła się na komputerze.',
        'Plik widzi tylko rodzic, a dostęp ogólny jest ograniczony.'
      ],
      forParent: {
        teaches: 'Procent jako dzielenie, #DZIEL/0!, POWT do rysowania paska, MIN jako ogranicznik, wygląd pulpitu, ochrona zakresu z ostrzeżeniem, aplikacja Arkusze Google w telefonie, sprawdzenie udostępniania, historia zmian.',
        ask: 'Porozmawiajcie o celu i wpiszcie razem prawdziwą kwotę do B17. Zapytaj, co robi MIN w formule paska. Zmień coś w jego pliku i poproś, żeby znalazł to w historii zmian.'
      }
    });
  })();

  /* =========================================================================================
     Rozdział 3. Twój sklep
     ========================================================================================= */
  /* Misja 10. Własny plik „Mój sklep”: plan na kartce i Magazyn z prawdziwymi rzeczami. Bez tabelek do wklejenia. */
  (function () {
    var IMG = {
      plan: { caption: 'Przykładowy plan pliku „Mój sklep”', head: true,
        rows: [['Karta', 'Co w niej', 'Na jakie pytanie odpowiada'], ['Magazyn', 'jedna rzecz w wierszu', 'co mam, za ile, co już poszło'], ['Pulpit', 'najważniejsze liczby', 'ile zarobiłem, ile do celu'], ['Ceny', 'ceny z podobnych ogłoszeń', 'za ile wystawić'], ['Wiedza', 'rady', 'jak to robić dobrze']] }
    };
    var K = {
      plan: { text: 'Weź kartkę. Wypisz karty pliku i kolumny Magazynu. Zacznij od kolumn ze Sklepu treningowego i przy każdej zdecyduj: potrzebuję jej czy nie? Dopisz to, czego brakuje.', sheet: IMG.plan },
      plik: { text: 'Załóż nowy plik: `sheets.new`, nazwa `Mój sklep`, region Polska w {{Plik}} → {{Ustawienia}}. Udostępnij go rodzicowi jako **Edytujący**.' },
      magazyn: { text: 'Nazwij kartę `Magazyn` i wpisz nagłówki z planu. Pogrub nagłówek i daj mu kolor, zablokuj 1 wiersz i 2 kolumny, a kolumnom z cenami ustaw walutę.' },
      menu: { text: 'Zrób menu w kolumnach z wyborem, na przykład Status, Platforma i Kategoria, od razu do wiersza 100. Dodaj regułę formatowania warunkowego, która szarzy sprzedane wiersze.' },
      rzeczy: { text: 'Wpisz pierwsze dziesięć rzeczy: numer, nazwę, kategorię, stan, cenę nowej i swoją cenę. Status każdej to na razie `w domu`.',
        tip: 'Ceny nowej nie znasz? Sprawdź w internecie albo oszacuj. Numery wpisz uchwytem: 1 i 2, zaznacz obie, pociągnij w dół.' }
    };

    M.push({
      id: 'twoj-arkusz-1',
      title: 'Twój sklep, część 1',
      subtitle: 'Plan na kartce i Magazyn z prawdziwymi rzeczami',
      technique: 'Projekt',
      minutes: 30,
      updated: '2026-12-14',
      why: [{ chat: [
        { k: 'kratek', t: 'Sklep treningowy był do ćwiczeń. Teraz budujesz **swój**: od zera, na rzeczach, które naprawdę chcesz sprzedać. Na start dziesięć, potem możesz dopisywać do czterdziestu.' },
        { k: 'ty', t: 'Bez gotowych tabelek do wklejenia?' },
        { k: 'kratek', t: 'Tak. Ale wszystko już umiesz. A jak zapomnisz, jak coś się robi, masz Niezbędnik i stare misje. Zawsze możesz do nich wrócić.' },
        { k: 'kratek', t: 'Zaczniemy od planu na kartce. Ludzie, którzy budują arkusze w pracy, robią tak samo. Pięć minut planu oszczędza godzinę poprawiania.' }
      ] }],
      realWorld: 'Każdy, kto zakłada mały biznes, od rękodzieła po naprawę rowerów, zaczyna od takiego arkusza. Duże programy przychodzą później, a arkusz często zostaje na lata.',
      flow: [
        { title: 'Część 1: Plan na kartce', blocks: [
          { chat: [{ k: 'kratek', t: 'Dobry plik zaczyna się od pytań. Każda karta odpowiada na jakieś pytanie. Magazyn: co mam i za ile? Pulpit: ile zarobiłem? Ceny: za ile wystawić? Wiedza: jak to robić dobrze?' }] },
          { steps: [K.plan] },
          { chat: [
            { k: 'ty', t: 'Czego może brakować?' },
            { k: 'kratek', t: 'Na przykład kolumny **Cena sprzedaży**, gdy kupujący wytarguje mniej. Albo **Gdzie leży**, żeby szybko znaleźć rzecz przy pakowaniu. Ty wiesz najlepiej, czego potrzebujesz.' },
            { k: 'kratek', t: 'Jedno pytanie kontrolne:' }
          ] },
          { quiz: { kto: 'kratek', q: 'Która kolumna **nie** powinna trafić do Twojego Magazynu?',
            options: ['Gdzie leży', 'Adres kupującego', 'Cena sprzedaży'], ok: 1,
            why: 'Adresu kupującego nie potrzebujesz, bo wysyłkę załatwia platforma. A cudzych danych nie trzyma się w swoich plikach. Pamiętasz drugą zasadę z misji 0.' } }
        ] },
        { title: 'Część 2: Nowy plik', blocks: [
          { chat: [{ k: 'kratek', t: 'Te same trzy ruchy co w misji 0: nazwa, region Polska i udostępnienie rodzicowi. Spróbuj z pamięci.' }] },
          { steps: [K.plik] }
        ] },
        { title: 'Część 3: Magazyn', blocks: [
          { chat: [{ k: 'kratek', t: 'Teraz Magazyn według Twojego planu. Najpierw wygląd, potem menu i kolory.' }] },
          { steps: [K.magazyn, K.menu] },
          { chat: [
            { k: 'ty', t: 'Po co do wiersza 100, skoro mam dziesięć rzeczy?' },
            { k: 'kratek', t: 'Za miesiąc możesz mieć czterdzieści. Menu i kolory będą już czekać na nowe rzeczy. To ten sam zapas co w SUMA.' }
          ] }
        ] },
        { title: 'Część 4: Pierwsze dziesięć rzeczy', blocks: [
          { chat: [{ k: 'kratek', t: 'Teraz najprzyjemniejsze: Twoje rzeczy. Rozejrzyj się po pokoju albo zajrzyj na kartę Pomysły w Sklepie treningowym.' }] },
          { steps: [K.rzeczy] },
          { chat: [{ k: 'kratek', t: 'Masz Magazyn z prawdziwymi rzeczami. To już nie jest ćwiczenie, tylko Twój sklep.' }] }
        ] },
        { title: 'Co już umiesz i co dalej', blocks: [
          { chat: [
            { k: 'kratek', t: 'Dziś zrobiłeś coś, co robią dorośli w pracy: najpierw plan, potem budowa. I zbudowałeś Magazyn sam, bez wklejania.' },
            { k: 'kratek', t: 'Skrót na przyszłość: kartę z gotowym wyglądem da się skopiować do innego pliku. Prawy przycisk na karcie → {{Kopiuj do}} → **Istniejący arkusz kalkulacyjny**. Dziś budowałeś sam, żeby sprawdzić, co już umiesz.' },
            { k: 'kratek', t: 'Kliknij gwiazdkę obok nazwy pliku w lewym górnym rogu. Plik trafi do **Oznaczonych gwiazdką** na Dysku Google i znajdziesz go w sekundę.' },
            { k: 'kratek', t: 'W ostatniej misji dobudujesz resztę sklepu: Pulpit, ceny z rynku i Wiedzę.' }
          ] }
        ] }
      ],
      solo: { kto: 'kratek', text: 'Teraz sprawdź się sam. Otwórz w Niezbędniku kartę „Lista Solo” i przejdź ją punkt po punkcie. Popraw w Magazynie to, czego brakuje.', hints: [
        'Niezbędnik jest w menu na górze strony Akademii.',
        'Najczęściej brakuje zapasu w zakresach i blokady nagłówka.'
      ] },
      check: [
        'Masz plan na kartce: karty i kolumny.',
        'Plik „Mój sklep” ma region Polska i jest udostępniony rodzicowi.',
        'W Magazynie jest dziesięć prawdziwych rzeczy z numerami.',
        'Menu i reguły sięgają do wiersza 100.'
      ],
      forParent: {
        teaches: 'Planowanie arkusza przed budową, nowy plik od zera, samodzielny Magazyn na prawdziwych rzeczach dziecka: formaty, menu, reguły, blokada, numery.',
        ask: 'Poproś o plan na kartce i zapytaj, po co jest każda kolumna. Sprawdź, czy menu sięgają do wiersza 100.'
      }
    });
  })();

  /* Misja 11. Reszta własnego sklepu: Pulpit, ceny z rynku i Wiedza, bez formuł do skopiowania. Kratek się żegna. */
  (function () {
    var K = {
      pulpit: { text: 'Zrób kartę `Pulpit`. Policz na niej: ile masz rzeczy, ile są warte, ile sprzedałeś i ile zarobiłeś. Wszystkie zakresy do wiersza 100.' },
      cel: { text: 'Dopisz cel, procent i pasek postępu. Prawdziwy cel albo na razie tymczasowy. Wzór paska jest w Niezbędniku, na karcie „Procent i pasek postępu”.' },
      ceny: { text: 'Zrób kartę `Ceny`. Dla trzech swoich rzeczy znajdź po pięć podobnych ogłoszeń na Vinted albo OLX, wpisz ceny i policz medianę. W Magazynie dodaj kolumnę `Na rynku` z WYSZUKAJ.PIONOWO i JEŻELI.BŁĄD.',
        tip: 'Jeśli Twoja karta Ceny ma inną liczbę kolumn niż treningowa, zmień w formule 8 na numer kolumny z medianą.' },
      wiedza: { text: 'Przenieś Wiedzę. W Sklepie treningowym kliknij prawym przyciskiem kartę `Wiedza` → {{Kopiuj do}} → **Istniejący arkusz kalkulacyjny** → `Mój sklep`. W swoim pliku zmień nazwę nowej karty na `Wiedza`.' },
      start: { text: 'Gdy wystawisz pierwszą prawdziwą rzecz, zmień jej status na `wystawione` i wpisz datę skrótem [[Ctrl]] + [[;]]. Sklep działa.',
        tip: 'Ochronę formuł i telefon znasz z misji 9. Zrób je, gdy Pulpit będzie gotowy.' }
    };

    M.push({
      id: 'twoj-arkusz-2',
      title: 'Twój sklep, część 2',
      subtitle: 'Pulpit z Twoimi liczbami, ceny z rynku i baza wiedzy',
      technique: 'Projekt',
      minutes: 30,
      updated: '2026-12-14',
      why: [{ chat: [
        { k: 'kratek', t: 'Masz Magazyn. Czas na resztę sklepu: Pulpit, ceny z rynku i bazę wiedzy.' },
        { k: 'kratek', t: 'Dziś bez formuł do skopiowania. Gdy zapomnisz zapisu, masz Niezbędnik. A gdy zaczniesz pisać funkcję, pokażę dymek z podpowiedzią.' },
        { k: 'ty', t: 'A jak nie wyjdzie?' },
        { k: 'kratek', t: 'To normalne. Przeczytaj, co mówi błąd, i sprawdzaj formułę po jednym kawałku. Dorośli, którzy pracują z arkuszami, robią dokładnie tak samo.' }
      ] }],
      realWorld: 'Programiści i analitycy też nie pamiętają wszystkich zapisów. Mają swoje ściągi, a przede wszystkim wiedzą, czego szukać. Dokładnie po to jest Niezbędnik.',
      flow: [
        { title: 'Część 1: Twój Pulpit', blocks: [
          { chat: [{ k: 'kratek', t: 'Zasada: każda liczba na Pulpicie odpowiada na jedno pytanie z Twojego planu. Najpierw pytanie, potem funkcja. Ściąga:' }] },
          { ops: [
            { code: 'ILE.NIEPUSTYCH', t: 'Ile mam rzeczy?' },
            { code: 'SUMA', t: 'Ile są warte wszystkie razem?' },
            { code: 'LICZ.JEŻELI', t: 'Ile rzeczy ma jakiś status, na przykład sprzedane?' },
            { code: 'SUMA.JEŻELI', t: 'Ile zarobiłem na sprzedanych?' }
          ] },
          { steps: [K.pulpit, K.cel] },
          { quiz: { kto: 'kratek', q: 'Twoja formuła pokazuje `#NAZWA?`. Co najpewniej jest nie tak?',
            options: ['Literówka w nazwie funkcji albo zły region pliku', 'Za dużo rzeczy w Magazynie', 'Brak internetu'], ok: 0,
            why: '`#NAZWA?` znaczy: „nie znam takiej funkcji”. Sprawdź pisownię, na przykład `SUMA.JEŻELI` z kropką i literą Ż. Potem sprawdź region pliku: {{Plik}} → {{Ustawienia}} → Polska.' } }
        ] },
        { title: 'Część 2: Ceny z rynku', blocks: [
          { chat: [{ k: 'kratek', t: 'Pamiętasz cztery części WYSZUKAJ.PIONOWO z misji 6? **Czego szukam; gdzie szukam; którą kolumnę przynieść; FAŁSZ.** Teraz dla Twoich rzeczy.' }] },
          { steps: [K.ceny] }
        ] },
        { title: 'Część 3: Wiedza', blocks: [
          { chat: [{ k: 'kratek', t: 'Rad nie musisz pisać od nowa. Całą kartę da się przenieść z jednego pliku do drugiego.' }] },
          { steps: [K.wiedza] }
        ] },
        { title: 'Część 4: Sklep działa', blocks: [
          { steps: [K.start] },
          { chat: [{ k: 'kratek', t: 'Od teraz sklep żyje. Dopisujesz rzeczy, zmieniasz statusy, wpisujesz daty sprzedaży, a Pulpit liczy sam.' }] }
        ] },
        { title: 'Co już umiesz i co dalej', blocks: [
          { chat: [
            { k: 'kratek', t: 'Zobacz, ile umiesz. Adresy, formuły i uchwyt. Funkcje i pinezka. Menu, kolory i filtr. JEŻELI i daty. Liczenie z warunkiem i wykresy. Mediana i szukanie w innej karcie. Tabela przestawna, tekst, ochrona.' },
            { k: 'kratek', t: 'Dobry zwyczaj na koniec każdego miesiąca: zrób kopię pliku z datą w nazwie ({{Plik}} → {{Utwórz kopię}}), spójrz na Pulpit i dopisz do Wiedzy jedną radę z tego, czego się nauczyłeś.' },
            { k: 'kratek', t: 'Byłem z Tobą od pierwszej komórki. Teraz to Ty prowadzisz arkusz. Powodzenia w sprzedaży!' }
          ] }
        ] }
      ],
      solo: { kto: 'kratek', text: 'Ostatnie zadanie. Dodaj do Pulpitu jedną liczbę, której nie było w Sklepie treningowym, a której Ty potrzebujesz. Na przykład ile rzeczy nie ma jeszcze zdjęć albo ile średnio dostajesz za książkę.', hints: [
        'Najpierw zadaj pytanie, potem szukaj funkcji.',
        'LICZ.JEŻELI, SUMA.JEŻELI i ŚREDNIA.JEŻELI odpowiadają na większość pytań.'
      ] },
      check: [
        'Każda liczba na Pulpicie odpowiada na pytanie z planu, a zakresy sięgają do wiersza 100.',
        'Trzy Twoje rzeczy mają medianę z rynku, a Magazyn ją pokazuje.',
        'Karta Wiedza jest w Twoim pliku.',
        'Zmiana statusu jednej rzeczy zmienia liczby na Pulpicie.'
      ],
      forParent: {
        teaches: 'Samodzielny Pulpit z formułami z kursu, wycena prawdziwych rzeczy z rynku, połączenie kart WYSZUKAJ.PIONOWO, kopiowanie karty do innego pliku, korzystanie z Niezbędnika. Arkusz zaczyna prawdziwą pracę.',
        ask: 'Obejrzyjcie razem cały plik „Mój sklep” i wybierzcie pierwszą rzecz do wystawienia. Umówcie się na krótki przegląd Pulpitu raz w miesiącu i pytaj o plik, nie o kurs: co się sprzedało, co wisi najdłużej, ile do celu.'
      }
    });
  })();
})();
