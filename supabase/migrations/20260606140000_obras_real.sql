-- Real pre-seeded obras for Techo Argentina.
-- Replaces the ad-hoc seed data that demo-control used to create.
-- Encargado phone is hardcoded to the bootstrap admin so escalations and
-- broadcasts land on the demo presenter's number during the hackathon.
-- For a real deploy, set up an `app_config` row 'demo_encargado_phone' or
-- edit individual rows via the WhatsApp admin commands ("editá obra X
-- encargado +54...").

-- 1. Wipe legacy demo data from earlier iterations.
delete from participations where obra_id in (
  '00000000-0000-0000-0000-0000000000a1',
  '00000000-0000-0000-0000-0000000000a2'
);
delete from reminders where obra_id in (
  '00000000-0000-0000-0000-0000000000a1',
  '00000000-0000-0000-0000-0000000000a2'
);
delete from broadcasts where obra_id in (
  '00000000-0000-0000-0000-0000000000a1',
  '00000000-0000-0000-0000-0000000000a2'
);
delete from recommendations where obra_id in (
  '00000000-0000-0000-0000-0000000000a1',
  '00000000-0000-0000-0000-0000000000a2'
);
delete from obras where id in (
  '00000000-0000-0000-0000-0000000000a1',
  '00000000-0000-0000-0000-0000000000a2'
);
delete from volunteers where id in (
  '00000000-0000-0000-0000-0000000000b1',
  '00000000-0000-0000-0000-0000000000b2',
  '00000000-0000-0000-0000-0000000000b3'
);

-- 2. Insert 6 realistic Techo obras across the next 6 weeks.
-- IDs are deterministic so this migration is idempotent.
insert into obras (
  id, org_id, name, date, start_time, end_time,
  location_label, address,
  encargado_name, encargado_phone,
  what_to_bring, documents_required, notes, status
) values
  ('00000000-0000-0000-0000-fe0000000001', '00000000-0000-0000-0000-000000000001',
   'Construcción Lomas de Zamora',
   (current_date + interval '1 day')::date, '08:00', '17:00',
   'Lomas de Zamora',
   'Coronel D''Elía 1234, Lomas de Zamora, Buenos Aires',
   'Martín Pereyra', '+5491134721150',
   array['zapatillas cerradas','gorra o protección solar','agua reutilizable','ropa que se pueda ensuciar','guantes de trabajo (opcional)'],
   array['DNI'],
   'Punto de encuentro: portón verde sobre la calle. Llegá 15 min antes para acreditarte.',
   'confirmed'),
  ('00000000-0000-0000-0000-fe0000000002', '00000000-0000-0000-0000-000000000001',
   'Construcción Escobar',
   (current_date + interval '7 days')::date, '08:00', '17:00',
   'Escobar',
   'Av. Mitre 1820, Belén de Escobar, Buenos Aires',
   'Martín Pereyra', '+5491134721150',
   array['zapatillas cerradas','gorra','agua','barbijo (recomendado)','ropa de trabajo'],
   array['DNI','autorización (si tenés entre 16 y 17 años)'],
   'La obra es en una zona inundable, llevá ropa de cambio. Hay estacionamiento sobre la calle.',
   'confirmed'),
  ('00000000-0000-0000-0000-fe0000000003', '00000000-0000-0000-0000-000000000001',
   'Construcción Pilar',
   (current_date + interval '14 days')::date, '08:00', '17:00',
   'Pilar',
   'Ruta 8 km 50, Pilar, Buenos Aires',
   'Martín Pereyra', '+5491134721150',
   array['zapatillas cerradas','gorra','agua','protector solar','ropa que se pueda ensuciar'],
   array['DNI'],
   'Punto de encuentro: estación de servicio Shell sobre Ruta 8 km 49.',
   'confirmed'),
  ('00000000-0000-0000-0000-fe0000000004', '00000000-0000-0000-0000-000000000001',
   'Construcción La Matanza',
   (current_date + interval '21 days')::date, '08:00', '17:00',
   'La Matanza',
   'Av. Crovara 4500, San Justo, La Matanza, Buenos Aires',
   'Martín Pereyra', '+5491134721150',
   array['zapatillas cerradas','gorra','agua','ropa de trabajo','guantes (opcional)'],
   array['DNI'],
   'Estamos construyendo 3 viviendas. Posible voluntariado en grupo (avisanos si vienen +5).',
   'confirmed'),
  ('00000000-0000-0000-0000-fe0000000005', '00000000-0000-0000-0000-000000000001',
   'Construcción San Justo',
   (current_date + interval '28 days')::date, '08:00', '17:00',
   'San Justo',
   'Av. Brigadier J. M. de Rosas 2300, San Justo, La Matanza',
   'Martín Pereyra', '+5491134721150',
   array['zapatillas cerradas','gorra','agua','protector solar'],
   array['DNI'],
   null,
   'planned'),
  ('00000000-0000-0000-0000-fe0000000006', '00000000-0000-0000-0000-000000000001',
   'Construcción Quilmes',
   (current_date + interval '35 days')::date, '08:00', '17:00',
   'Quilmes',
   'Av. Calchaquí 4321, Quilmes Oeste, Buenos Aires',
   'Martín Pereyra', '+5491134721150',
   array['zapatillas cerradas','gorra','agua','barbijo','ropa de trabajo'],
   array['DNI'],
   null,
   'planned')
on conflict (id) do update set
  date = excluded.date,
  encargado_name = excluded.encargado_name,
  encargado_phone = excluded.encargado_phone,
  what_to_bring = excluded.what_to_bring,
  documents_required = excluded.documents_required,
  status = excluded.status,
  notes = excluded.notes;

-- 3. Set geographies via RPCs (text→geography requires explicit cast).
select set_obra_geo('00000000-0000-0000-0000-fe0000000001', -34.762, -58.402);  -- Lomas
select set_obra_geo('00000000-0000-0000-0000-fe0000000002', -34.349, -58.792);  -- Escobar
select set_obra_geo('00000000-0000-0000-0000-fe0000000003', -34.458, -58.913);  -- Pilar
select set_obra_geo('00000000-0000-0000-0000-fe0000000004', -34.673, -58.555);  -- La Matanza
select set_obra_geo('00000000-0000-0000-0000-fe0000000005', -34.673, -58.555);  -- San Justo
select set_obra_geo('00000000-0000-0000-0000-fe0000000006', -34.720, -58.262);  -- Quilmes
