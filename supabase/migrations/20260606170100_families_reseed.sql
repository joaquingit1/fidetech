-- Re-seed families with realistic monitoring data matching the NGO spreadsheet.
-- Keeps the 10 base entries and updates them with id_ben, provincia, partido,
-- barrio, tipo_construccion, ejecutivo, status_cliente, próximo monitoreo,
-- modalidad y responsable.

update families set
  id_ben = '2024-FS-83',
  provincia = 'Buenos Aires',
  partido = 'Lomas de Zamora',
  barrio = 'Villa Centenario',
  tipo_construccion = 'VPA Ladrillo',
  status_cliente = 'OK',
  ejecutivo_cuenta = 'Dami Reinero',
  proximo_monitoreo = (current_date + interval '12 days')::date,
  modalidad_proximo = 'Presencial',
  responsable_proximo = 'Cata CIER',
  ultimo_monitoreo = (current_date - interval '10 days')::date,
  comentarios = 'Familia consolidada en el barrio. Reportan gotera puntual en cocina. Pago al día.'
where id = '00000000-0000-0000-0000-fa0000000001';

update families set
  id_ben = '2024-FS-87',
  provincia = 'Buenos Aires',
  partido = 'La Matanza',
  barrio = 'San Justo Norte',
  tipo_construccion = 'VPA Madera',
  status_cliente = 'Pendiente',
  ejecutivo_cuenta = 'Jonatan Alvarez',
  proximo_monitoreo = (current_date - interval '8 days')::date,
  modalidad_proximo = 'Virtual',
  responsable_proximo = 'Lautaro',
  ultimo_monitoreo = (current_date - interval '30 days')::date,
  comentarios = 'Marido conseguido trabajo en obra cercana. Canilla del baño con pérdida hace 2 semanas — sin resolver.'
where id = '00000000-0000-0000-0000-fa0000000002';

update families set
  id_ben = '2024-FS-91',
  provincia = 'Buenos Aires',
  partido = 'Pilar',
  barrio = 'Pilar Centro',
  tipo_construccion = 'VPA Ladrillo',
  status_cliente = 'Pago al día',
  ejecutivo_cuenta = 'Maia Irazu',
  proximo_monitoreo = (current_date + interval '5 days')::date,
  modalidad_proximo = 'Presencial',
  responsable_proximo = 'Lautaro',
  ultimo_monitoreo = (current_date - interval '30 days')::date,
  comentarios = 'Familia migrante. Padre trabaja en obra cerca. Charlar con Maia antes del próximo check.'
where id = '00000000-0000-0000-0000-fa0000000003';

update families set
  id_ben = '2023-FS-66',
  provincia = 'Buenos Aires',
  partido = 'Escobar',
  barrio = 'Belén de Escobar',
  tipo_construccion = 'VPA Ladrillo',
  status_cliente = 'Pagada por completo',
  ejecutivo_cuenta = 'Virgilio Gregorini',
  proximo_monitoreo = (current_date + interval '45 days')::date,
  modalidad_proximo = 'Presencial',
  responsable_proximo = 'Dami Reinero',
  ultimo_monitoreo = (current_date - interval '60 days')::date,
  comentarios = 'Pareja joven, primera vivienda propia. Reportan ruido del techo en cocina cuando llueve fuerte.'
where id = '00000000-0000-0000-0000-fa0000000004';

update families set
  id_ben = '2024-FS-104',
  provincia = 'Buenos Aires',
  partido = 'Tigre',
  barrio = 'Don Torcuato',
  tipo_construccion = 'VPA Madera Elevada',
  status_cliente = 'OK',
  ejecutivo_cuenta = 'Dami Reinero',
  proximo_monitoreo = (current_date + interval '20 days')::date,
  modalidad_proximo = 'Virtual',
  responsable_proximo = 'Cata CIER',
  ultimo_monitoreo = (current_date - interval '20 days')::date,
  comentarios = 'Zona ribereña. Elevación salvó a la familia durante crecida reciente. Rendija en el piso deja pasar algo de agua.'
where id = '00000000-0000-0000-0000-fa0000000005';

update families set
  id_ben = '2023-FS-47',
  provincia = 'Buenos Aires',
  partido = 'La Plata',
  barrio = 'Villa Elvira',
  tipo_construccion = 'VPA Ladrillo',
  status_cliente = 'Urgente',
  ejecutivo_cuenta = 'Jonatan Alvarez',
  proximo_monitoreo = (current_date - interval '15 days')::date,
  modalidad_proximo = 'Presencial',
  responsable_proximo = 'Lautaro',
  ultimo_monitoreo = null,
  comentarios = 'Pasar fecha límite a Virgil. Preguntar si lo puedo contactar directo. Caso para ver plan de pagos.'
where id = '00000000-0000-0000-0000-fa0000000006';

update families set
  id_ben = '2024-FS-110',
  provincia = 'Buenos Aires',
  partido = 'Quilmes',
  barrio = 'Quilmes Oeste',
  tipo_construccion = 'VPA Madera',
  status_cliente = 'Pendiente',
  ejecutivo_cuenta = 'Maia Irazu',
  proximo_monitoreo = current_date,
  modalidad_proximo = 'Presencial',
  responsable_proximo = 'Lautaro',
  ultimo_monitoreo = null,
  comentarios = 'Recién en la lista de seguimiento — venció el plazo de 6 meses esta semana.'
where id = '00000000-0000-0000-0000-fa0000000007';

update families set
  id_ben = '2025-FS-130',
  provincia = 'Buenos Aires',
  partido = 'Lanús',
  barrio = 'Lanús Este',
  tipo_construccion = 'VPA Madera',
  status_cliente = 'OK',
  ejecutivo_cuenta = 'Dami Reinero',
  proximo_monitoreo = (current_date + interval '90 days')::date,
  modalidad_proximo = 'Virtual',
  responsable_proximo = 'Cata CIER',
  ultimo_monitoreo = null,
  se_monitorea = true,
  comentarios = 'Casa entregada hace 3 meses. Plan de pagos al día. Primer monitoreo en 90 días.'
where id = '00000000-0000-0000-0000-fa0000000008';

update families set
  id_ben = '2025-FS-145',
  provincia = 'Buenos Aires',
  partido = 'Morón',
  barrio = 'Castelar Sur',
  tipo_construccion = 'VPA Ladrillo',
  status_cliente = 'OK',
  ejecutivo_cuenta = 'Virgilio Gregorini',
  proximo_monitoreo = (current_date + interval '120 days')::date,
  modalidad_proximo = 'Presencial',
  responsable_proximo = 'Dami Reinero',
  ultimo_monitoreo = null,
  comentarios = 'Casa entregada hace 2 meses. Familia muy contenta. Próximo monitoreo a los 6 meses.'
where id = '00000000-0000-0000-0000-fa0000000009';

update families set
  id_ben = '2025-FS-150',
  provincia = 'Buenos Aires',
  partido = 'José C. Paz',
  barrio = 'San Cayetano',
  tipo_construccion = 'VPA Madera',
  status_cliente = 'OK',
  ejecutivo_cuenta = 'Jonatan Alvarez',
  proximo_monitoreo = (current_date + interval '60 days')::date,
  modalidad_proximo = 'Virtual',
  responsable_proximo = 'Lautaro',
  ultimo_monitoreo = null,
  comentarios = 'Casa entregada hace 4 meses. Estabilidad familiar mejoró. Trabajo nuevo del padre.'
where id = '00000000-0000-0000-0000-fa0000000010';

-- Add 5 more rows to make the table feel like a real operational dataset.
insert into families (id, org_id, id_ben, family_name, contact_name, contact_phone,
                     provincia, partido, barrio, address, location_label,
                     tipo_construccion, status_cliente, ejecutivo_cuenta,
                     built_at, proximo_monitoreo, modalidad_proximo, responsable_proximo,
                     ultimo_monitoreo, se_monitorea, comentarios, assigned_representative_phone)
values
  ('00000000-0000-0000-0000-fa0000000011',
   '00000000-0000-0000-0000-000000000001',
   '2023-FS-64', 'Familia Maldonado', 'Verónica Maldonado', '+5491166661011',
   'Buenos Aires', 'San Miguel', 'San Miguel Centro',
   'Av. Mitre 1450, San Miguel', 'San Miguel',
   'VPA Ladrillo', 'OK', 'Virgilio Gregorini',
   (current_date - interval '13 months')::date,
   (current_date + interval '4 days')::date, 'Presencial', 'Cata CIER',
   (current_date - interval '5 months')::date, true,
   'Señora mayor. Lo viene pagando muy bien. Hacer el de fin de plan de pago en noviembre.',
   '+5491134721150'),
  ('00000000-0000-0000-0000-fa0000000012',
   '00000000-0000-0000-0000-000000000001',
   '2023-FS-48', 'Familia Sosa', 'Mariano Sosa', '+5491166661012',
   'Buenos Aires', 'Hurlingham', 'Villa Tesei',
   'Galicia 320, Hurlingham', 'Hurlingham',
   'VPA Madera', 'Pagada por completo', 'Maia Irazu',
   (current_date - interval '15 months')::date,
   (current_date - interval '3 days')::date, 'Presencial', 'Lautaro',
   (current_date - interval '7 months')::date, true,
   'Trabajó en la fábrica. Cuando pasó a tiempo completo quiso pagar todas y cerró. Está viviendo ahí.',
   '+5491134721150'),
  ('00000000-0000-0000-0000-fa0000000013',
   '00000000-0000-0000-0000-000000000001',
   '2025-FS-160', 'Familia Báez', 'Carla Báez', '+5491166661013',
   'Buenos Aires', 'Florencio Varela', 'Bosques',
   'Calle 803 esq 530, Florencio Varela', 'Florencio Varela',
   'VPA Madera', 'OK', 'Dami Reinero',
   (current_date - interval '5 months')::date,
   (current_date + interval '30 days')::date, 'Virtual', 'Cata CIER',
   null, true,
   'Casa entregada hace 5 meses. Lista para primer monitoreo en próximas semanas.',
   '+5491134721150'),
  ('00000000-0000-0000-0000-fa0000000014',
   '00000000-0000-0000-0000-000000000001',
   '2022-FS-12', 'Familia Coronel', 'Eduardo Coronel', '+5491166661014',
   'Buenos Aires', 'Avellaneda', 'Sarandí',
   'Vidal 1240, Sarandí', 'Avellaneda',
   'VPA Mejora', 'Pagada por completo', 'Virgilio Gregorini',
   (current_date - interval '22 months')::date,
   (current_date + interval '180 days')::date, 'Virtual', 'Dami Reinero',
   (current_date - interval '11 months')::date, false,
   'Tenía VPA en ladrillo. Sacó crédito para mejorarla. Está estabilizado. Caso modelo.',
   '+5491134721150'),
  ('00000000-0000-0000-0000-fa0000000015',
   '00000000-0000-0000-0000-000000000001',
   '2024-FS-99', 'Familia Ledesma', 'Patricia Ledesma', '+5491166661015',
   'Buenos Aires', 'Berazategui', 'Plátanos',
   'Calle 7 nro 1812, Berazategui', 'Berazategui',
   'VPA Ladrillo', 'Pendiente', 'Jonatan Alvarez',
   (current_date - interval '10 months')::date,
   (current_date - interval '20 days')::date, 'Presencial', 'Lautaro',
   (current_date - interval '4 months')::date, true,
   'Reagendado dos veces. Madre soltera con 3 niños. Hay que ir presencial.',
   '+5491134721150')
on conflict (id) do nothing;

-- Geo for the new ones
select set_family_geo('00000000-0000-0000-0000-fa0000000011', -34.541, -58.713);
select set_family_geo('00000000-0000-0000-0000-fa0000000012', -34.589, -58.638);
select set_family_geo('00000000-0000-0000-0000-fa0000000013', -34.806, -58.275);
select set_family_geo('00000000-0000-0000-0000-fa0000000014', -34.681, -58.350);
select set_family_geo('00000000-0000-0000-0000-fa0000000015', -34.762, -58.211);

-- Refresh summary view to include the new overdue count
drop view if exists v_impact_summary cascade;
create view v_impact_summary as
  select
    (select count(*) from families)::int as total_families,
    (select count(*) from interviews)::int as total_interviews,
    (select coalesce(round(avg(satisfaction_score)::numeric, 1), 0)
       from interviews where satisfaction_score is not null) as avg_satisfaction,
    (select count(*) from v_interview_queue)::int as queue_size,
    (select count(*) from interviews
       where created_at >= date_trunc('month', current_date))::int as interviews_this_month,
    (select count(*) from families
       where proximo_monitoreo is not null
         and proximo_monitoreo < current_date
         and not exists (select 1 from interviews i where i.family_id = families.id))::int as overdue;
