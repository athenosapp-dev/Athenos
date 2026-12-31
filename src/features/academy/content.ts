export const ALPHABET = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ')

export const DIGITS = ['ZE-RO', 'ŁAN', 'TU', 'TRI', 'FO-ER', 'FAJF', 'SIKS', 'SE-WEN', 'EJT', 'NAJ-NER']

export interface Card {
  title: string
  rows: [string, string][]
}

export const CARDS: Card[] = [
  {
    title: 'MEDEVAC 9-LINE',
    rows: [
      ['1', 'Lokalizacja miejsca podjęcia (MGRS)'],
      ['2', 'Częstotliwość i kryptonim'],
      ['3', 'Liczba rannych wg pilności: A pilny, B pilny chirurgiczny, C priorytetowy, D rutynowy, E dogodny'],
      ['4', 'Sprzęt: A brak, B wyciągarka, C sprzęt do uwalniania, D respirator'],
      ['5', 'Liczba rannych: L leżący, A chodzący'],
      ['6', 'Rejon: N brak przeciwnika, P możliwy, E obecny, X potrzebna eskorta'],
      ['7', 'Oznaczenie: A panele, B pirotechnika, C dym, D brak, E inne'],
      ['8', 'Narodowość i status rannych (wojskowy, cywil, jeniec)'],
      ['9', 'Skażenia CBRN; w czasie pokoju opis terenu'],
    ],
  },
  {
    title: 'Raport SALUTE',
    rows: [
      ['S', 'Size – wielkość'],
      ['A', 'Activity – aktywność'],
      ['L', 'Location – lokalizacja'],
      ['U', 'Unit – jednostka / oznaczenia'],
      ['T', 'Time – czas obserwacji'],
      ['E', 'Equipment – uzbrojenie i sprzęt'],
    ],
  },
  {
    title: 'Wiarygodność źródła (A–F)',
    rows: [
      ['A', 'Całkowicie wiarygodne'], ['B', 'Zwykle wiarygodne'], ['C', 'Dość wiarygodne'],
      ['D', 'Zwykle niewiarygodne'], ['E', 'Niewiarygodne'], ['F', 'Nie można ocenić'],
    ],
  },
  {
    title: 'Wiarygodność informacji (1–6)',
    rows: [
      ['1', 'Potwierdzona'], ['2', 'Prawdopodobnie prawdziwa'], ['3', 'Możliwe, że prawdziwa'],
      ['4', 'Wątpliwa'], ['5', 'Nieprawdopodobna'], ['6', 'Nie można ocenić'],
    ],
  },
]

export interface Article {
  id: string
  category: string
  title: string
  body: string
}

export const CATEGORIES = ['Taktyka', 'Łączność', 'TCCC / Medycyna', 'Rozpoznanie', 'Inżynieria']

export const ARTICLES: Article[] = [
  {
    id: 'a1', category: 'Taktyka', title: 'Planowanie zadania krok po kroku',
    body: '1. Przyjmij zadanie i policz czas: przełożony etap planowania nie powinien zużyć więcej niż 1/3.\n2. Wydaj zarządzenie przygotowawcze.\n3. Oceń zadanie, teren, pogodę, siły i czas.\n4. Ułóż plan i sprawdź warianty awaryjne.\n5. Wydaj rozkaz i poproś o powtórzenie zadań.\n6. Kontroluj przygotowania.',
  },
  {
    id: 'a2', category: 'Łączność', title: 'Dyscyplina radiowa',
    body: 'Najpierw pomyśl, potem nadawaj. Mów krótko i wyraźnie. Zaczynaj od kryptonimu odbiorcy, potem własnego. Trudne słowa literuj alfabetem NATO, liczby podawaj cyfra po cyfrze. Ustal częstotliwość zapasową i działanie przy utracie łączności. Nie przekazuj otwartym kanałem danych wrażliwych.',
  },
  {
    id: 'a3', category: 'TCCC / Medycyna', title: 'Algorytm MARCH',
    body: 'M – masywne krwotoki: opaska uciskowa lub opatrunek uciskowy.\nA – drożność dróg oddechowych.\nR – oddychanie, urazy klatki piersiowej.\nC – krążenie i ocena wstrząsu.\nH – hipotermia i uraz głowy.\n\nNajpierw zadbaj o własne bezpieczeństwo. Ta karta nie zastępuje szkolenia; w cywilu dzwoń pod 112.',
  },
  {
    id: 'a4', category: 'Rozpoznanie', title: 'Obserwacja i meldowanie',
    body: 'Obserwuj sektor systematycznie: od bliskiego planu do dalekiego, pasami. Notuj czas każdej obserwacji. Oddzielaj to, co widziałeś, od tego, co przypuszczasz. Melduj w formacie SALUTE i oceń wiarygodność źródła oraz informacji.',
  },
  {
    id: 'a5', category: 'Inżynieria', title: 'Okopy z trawersami – zasady ochrony',
    body: 'Trawers to załamanie rowu, które ogranicza rozchodzenie się odłamków i fali uderzeniowej wzdłuż okopu. Dlatego rów prowadzi się łamaną linią, a nie prosto. Planuj odwodnienie, maskowanie i drogę wyjścia. Ściany w luźnym gruncie wymagają umocnienia – niezabezpieczony wykop może zasypać człowieka. Przed kopaniem sprawdź instalacje podziemne i uzyskaj zgodę na prace.',
  },
]

export const STEPS = [
  { id: 'unit', label: 'Przejdź do Mapy i dodaj pierwszą jednostkę', href: '#map' },
  { id: 'measure', label: 'Zmierz odległość i azymut', href: '#map' },
  { id: 'opord', label: 'Utwórz szkic operacji OPORD', href: '#operations' },
  { id: 'salute', label: 'Zapisz raport SALUTE', href: '#reports' },
]
