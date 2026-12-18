# Rezerwacja — architektura (demo → produkcja)

**Stan obecny (demo):** cała logika w przeglądarce.

- `src/booking/engine.ts`: usługi, czasy trwania, godziny otwarcia, siatka slotów co 30 min, strefa `Europe/Warsaw` (przez `Intl`), blokada dat przeszłych i spoza okna 60 dni, minimum 1 h wyprzedzenia na dziś, deterministyczne „zajęte” sloty demo, walidacja (imię, telefon 9–15 cyfr, e‑mail).
- `BookingRepository` z implementacją `LocalRepository` — `localStorage` (`veran.bookings.v1`); szkic kroku w `sessionStorage` (`veran.draft.v1`), dzięki czemu zmiana języka nie gubi kroku.
- Żadnych e‑maili, SMS, płatności ani danych osobowych po stronie serwera.

## Przejście na Supabase (TODO(client))

1. Tabele: `services(id, minutes, price_from)`, `staff(id, role, services[])`, `opening_hours(weekday, open, close)`, `bookings(id, code, service_id, staff_id, starts_at timestamptz, ends_at, name, phone, email, notes, status, created_at)`.
2. Ograniczenie nakładania się: `EXCLUDE USING gist (staff_id WITH =, tstzrange(starts_at, ends_at) WITH &&) WHERE (status = 'confirmed')`.
3. RLS: anonim może tylko `insert` przez funkcję RPC `create_booking()` (walidacja + wybór wolnego specjalisty w transakcji) i `select/update` własnej rezerwacji po `code` + e‑mail (RPC `manage_booking`). Brak bezpośredniego `select` na `bookings`.
4. Wolne sloty: RPC `free_slots(service_id, staff_id|null, day date)` liczona w `Europe/Warsaw`.
5. Powiadomienia: Edge Function + dostawca e‑mail/SMS (płatne — tylko za zgodą klienta).
6. W kodzie: nowa klasa `SupabaseRepository implements BookingRepository`; UI nie wymaga zmian.
7. RODO: polityka prywatności z administratorem danych, celem, okresem przechowywania (TODO(client)), checkbox zgody już jest.
