-- Pre-seed 10 families across AMBA + 4 pre-existing interviews so the
-- dashboard isn't empty on first load. Built dates spread from 2 to 14
-- months ago to make the queue (>=6 months) realistic.

-- Wipe any prior data (idempotent).
delete from interviews where id is not null;
delete from families where id is not null;

with f as (
  insert into families (id, org_id, family_name, contact_name, contact_phone,
                       address, location_label, built_at,
                       assigned_representative_phone, notes)
  values
    ('00000000-0000-0000-0000-fa0000000001',
     '00000000-0000-0000-0000-000000000001',
     'Familia Pérez', 'Marta Pérez', '+5491166661001',
     'Coronel D''Elía 1234, Lomas de Zamora', 'Lomas de Zamora',
     (current_date - interval '7 months')::date,
     '+5491134721150',
     'Vivienda 36 m², dos dormitorios. Familia con 2 niños y 1 adulto mayor.'),
    ('00000000-0000-0000-0000-fa0000000002',
     '00000000-0000-0000-0000-000000000001',
     'Familia González', 'Sofía González', '+5491166661002',
     'Calle 12 4567, San Justo', 'San Justo',
     (current_date - interval '9 months')::date,
     '+5491134721150',
     'Madre y 3 niños. Conexión a red de agua entregada por separado.'),
    ('00000000-0000-0000-0000-fa0000000003',
     '00000000-0000-0000-0000-000000000001',
     'Familia Quispe', 'Mariana Quispe', '+5491166661003',
     'Ruta 8 km 51, Pilar', 'Pilar',
     (current_date - interval '11 months')::date,
     '+5491134721150',
     'Familia migrante. Padre trabaja en obra cerca.'),
    ('00000000-0000-0000-0000-fa0000000004',
     '00000000-0000-0000-0000-000000000001',
     'Familia Romero', 'Daniel Romero', '+5491166661004',
     'Av. Mitre 2010, Belén de Escobar', 'Escobar',
     (current_date - interval '14 months')::date,
     '+5491134721150',
     'Pareja joven, primera vivienda propia.'),
    ('00000000-0000-0000-0000-fa0000000005',
     '00000000-0000-0000-0000-000000000001',
     'Familia Acosta', 'Luciana Acosta', '+5491166661005',
     'San Cayetano 555, Tigre', 'Tigre',
     (current_date - interval '8 months')::date,
     '+5491134721150',
     'Zona ribereña. Vivienda elevada por inundaciones.'),
    ('00000000-0000-0000-0000-fa0000000006',
     '00000000-0000-0000-0000-000000000001',
     'Familia Villalba', 'Carlos Villalba', '+5491166661006',
     'Calle 502 esquina 5, La Plata', 'La Plata',
     (current_date - interval '12 months')::date,
     '+5491134721150',
     null),
    ('00000000-0000-0000-0000-fa0000000007',
     '00000000-0000-0000-0000-000000000001',
     'Familia Cabrera', 'Rosa Cabrera', '+5491166661007',
     'Calchaquí 4400, Quilmes Oeste', 'Quilmes',
     (current_date - interval '6 months')::date,
     '+5491134721150',
     'Recién en la lista de seguimiento — vence el plazo de 6 meses.'),
    -- The next three are <6 months old → NOT in queue yet.
    ('00000000-0000-0000-0000-fa0000000008',
     '00000000-0000-0000-0000-000000000001',
     'Familia Ortega', 'Lucía Ortega', '+5491166661008',
     'Pueyrredón 700, Lanús Este', 'Lanús',
     (current_date - interval '3 months')::date,
     '+5491134721150',
     null),
    ('00000000-0000-0000-0000-fa0000000009',
     '00000000-0000-0000-0000-000000000001',
     'Familia Fernández', 'Pedro Fernández', '+5491166661009',
     'Av. Rivadavia 18900, Morón', 'Morón',
     (current_date - interval '2 months')::date,
     '+5491134721150',
     null),
    ('00000000-0000-0000-0000-fa0000000010',
     '00000000-0000-0000-0000-000000000001',
     'Familia Aguirre', 'Camila Aguirre', '+5491166661010',
     'Belgrano 230, José C. Paz', 'José C. Paz',
     (current_date - interval '4 months')::date,
     '+5491134721150',
     null)
  returning id
)
select count(*) from f;

-- Family geographies (AMBA lat/lng).
select set_family_geo('00000000-0000-0000-0000-fa0000000001', -34.762, -58.402);
select set_family_geo('00000000-0000-0000-0000-fa0000000002', -34.673, -58.555);
select set_family_geo('00000000-0000-0000-0000-fa0000000003', -34.458, -58.913);
select set_family_geo('00000000-0000-0000-0000-fa0000000004', -34.349, -58.792);
select set_family_geo('00000000-0000-0000-0000-fa0000000005', -34.426, -58.580);
select set_family_geo('00000000-0000-0000-0000-fa0000000006', -34.921, -57.954);
select set_family_geo('00000000-0000-0000-0000-fa0000000007', -34.720, -58.262);
select set_family_geo('00000000-0000-0000-0000-fa0000000008', -34.704, -58.392);
select set_family_geo('00000000-0000-0000-0000-fa0000000009', -34.653, -58.620);
select set_family_geo('00000000-0000-0000-0000-fa0000000010', -34.523, -58.762);

-- 4 pre-existing interviews so the dashboard has data.
insert into interviews (
  family_id, conducted_by_phone, transcript, satisfaction_score,
  themes, complaints, summary, created_at
) values
  ('00000000-0000-0000-0000-fa0000000004',  -- Romero (most veteran)
   '+5491134721150',
   'Hola, soy Daniel de la familia Romero. La verdad muchísimas gracias a todo el equipo. La casa nos cambió la vida. Ya pasamos un invierno tranquilos. La única cosa es que el techo en la zona de la cocina hace ruido cuando llueve fuerte, parece que falta sellar bien, pero por lo demás impecable. Le ponemos un cinco así nomás.',
   5,
   array['gratitud','cambio de vida','primer invierno tranquilo'],
   array['ruido techo en cocina con lluvia','falta de sellado'],
   'Familia muy agradecida; casa habitada sin problemas en su primer invierno. Reportan ruido del techo en cocina cuando llueve fuerte (falta de sellado).',
   (current_date - interval '60 days')::timestamptz),
  ('00000000-0000-0000-0000-fa0000000003',  -- Quispe
   '+5491134721150',
   'Hola, soy Mariana Quispe. La casa está buenísima, nos sentimos seguros por primera vez en años. Mi marido pudo conseguir trabajo en una obra cerca. Lo único que tuvimos un problema con la canilla del baño que pierde agua hace dos semanas, sigue ahí. Y la puerta principal no cierra del todo bien. Pero la verdad estamos felices, cuatro o cinco.',
   4,
   array['seguridad','estabilidad laboral','familia conforme'],
   array['canilla del baño pierde','puerta principal no cierra bien'],
   'Reporta sensación de seguridad y mejora laboral del marido. Dos problemas técnicos abiertos: canilla y puerta principal.',
   (current_date - interval '30 days')::timestamptz),
  ('00000000-0000-0000-0000-fa0000000005',  -- Acosta
   '+5491134721150',
   'Hola, Luciana Acosta. La casa anduvo bien aunque tuvimos una crecida del río hace dos meses y entró un poco de agua por una rendija del piso. La elevación nos salvó, antes hubiéramos perdido todo. Estoy agradecida. Cinco.',
   5,
   array['gratitud','protección frente a inundaciones','impacto medible'],
   array['rendija en el piso entra agua en crecidas'],
   'Familia salvada por la elevación de la vivienda durante una crecida reciente. Una rendija en el piso aún deja pasar algo de agua.',
   (current_date - interval '20 days')::timestamptz),
  ('00000000-0000-0000-0000-fa0000000001',  -- Pérez (most recent)
   '+5491134721150',
   'Mira, soy Marta. Estamos bien, los chicos van a la escuela del barrio. La abuela duerme tranquila por primera vez en años. Una sola queja: tenemos una gotera en la cocina cuando llueve fuerte. Por lo demás, increíble. Cuatro.',
   4,
   array['educación de los chicos','tranquilidad para abuela','familia conforme'],
   array['gotera en cocina con lluvia'],
   'Familia consolidada en el barrio (escuela, salud para mayor). Reporta gotera puntual en cocina.',
   (current_date - interval '10 days')::timestamptz);
