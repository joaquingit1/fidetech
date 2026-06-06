-- Add more interviews so the reportes view is rich, plus two new views for the
-- representative-activity and the construction-type satisfaction panels.
-- Spreads the interview history across 6 months so the quarterly chart has
-- actual buckets instead of all-recent data.

insert into interviews (
  family_id, conducted_by_phone, transcript, satisfaction_score,
  themes, complaints, summary, created_at
) values
  -- 5 months ago — Romero second monitoring (improvement on the techo)
  ('00000000-0000-0000-0000-fa0000000004',
   '+5491134721150',
   'Hola, soy Daniel Romero otra vez. Ya sellaron el techo, ahora no entra agua. Estoy más conforme. Los chicos siguen yendo a la misma escuela. Cuatro.',
   4,
   array['mejora resuelta','familia conforme'],
   array['humedad en pared norte'],
   'Mejora resuelta del techo. Aparece una nueva queja menor de humedad en pared norte.',
   (current_date - interval '150 days')::timestamptz),

  -- 4 months ago — González (different family, follow-up)
  ('00000000-0000-0000-0000-fa0000000002',
   '+5491134721150',
   'Hola, Sofía González. La casa está bárbara, pero la canilla del baño sigue perdiendo y la puerta del frente no cierra. Hay que arreglarlas. Tres.',
   3,
   array['estabilidad familiar'],
   array['canilla del baño pierde','puerta principal no cierra bien'],
   'Familia estable pero con problemas técnicos sin resolver desde el último monitoreo.',
   (current_date - interval '120 days')::timestamptz),

  -- 3 months ago — Quispe (different family)
  ('00000000-0000-0000-0000-fa0000000003',
   '+5491134721150',
   'Hola, Mariana. Resolvieron la canilla y la puerta. Estamos súper bien. Mi marido sigue trabajando cerca. Cinco estrellas.',
   5,
   array['gratitud','problemas resueltos','estabilidad laboral'],
   array[]::text[],
   'Problemas técnicos resueltos. Familia muy conforme. Estabilidad laboral del padre.',
   (current_date - interval '90 days')::timestamptz),

  -- 2 months ago — Maldonado (new family in dataset, first interview)
  ('00000000-0000-0000-0000-fa0000000011',
   '+5491134721150',
   'Hola, soy Verónica Maldonado. Estamos muy bien. La casa cumplió todo lo que esperábamos. Una sola cosa: humedad en la cocina cuando llueve fuerte. Le pongo un cinco igual.',
   5,
   array['gratitud','familia consolidada'],
   array['humedad en cocina con lluvia'],
   'Familia consolidada con la vivienda. Humedad puntual en cocina con lluvias fuertes.',
   (current_date - interval '70 days')::timestamptz),

  -- 1.5 months ago — Sosa (paid in full, satisfaction visit)
  ('00000000-0000-0000-0000-fa0000000012',
   '+5491134721150',
   'Hola, Mariano Sosa. Terminé de pagar y estoy contento. La casa anda perfecto. Una grieta chiquita en el lavadero. Cinco.',
   5,
   array['gratitud','plan de pagos cerrado','familia conforme'],
   array['grieta en lavadero'],
   'Plan de pagos cerrado. Familia muy contenta. Una grieta menor en el lavadero.',
   (current_date - interval '45 days')::timestamptz),

  -- 30 days ago — Coronel (long-time family)
  ('00000000-0000-0000-0000-fa0000000014',
   '+5491134721150',
   'Hola, Eduardo Coronel. La VPA hicimos la mejora en ladrillo y la casa es otra. Está impecable. Sin quejas. Cinco.',
   5,
   array['mejora completa','primer invierno tranquilo','gratitud'],
   array[]::text[],
   'Familia con la mejora completa. Sin quejas técnicas. Reportan primer invierno tranquilo.',
   (current_date - interval '30 days')::timestamptz),

  -- 15 days ago — Báez (new family, first contact)
  ('00000000-0000-0000-0000-fa0000000013',
   '+5491134721150',
   'Soy Carla Báez. La casa está muy bien, los chicos están en la escuela del barrio. La única cosa es una gotera en la habitación. Cuatro.',
   4,
   array['educación de los chicos','familia consolidada'],
   array['gotera en habitación'],
   'Familia estable, chicos integrados al barrio. Gotera en habitación a resolver.',
   (current_date - interval '15 days')::timestamptz),

  -- 5 days ago — Ledesma (overdue case, finally interviewed)
  ('00000000-0000-0000-0000-fa0000000015',
   '+5491134721150',
   'Patricia Ledesma. La casa está OK pero me cuesta llegar con los pagos. Hay humedad en el dormitorio de los chicos. Tres.',
   3,
   array['estabilidad familiar','dificultad económica'],
   array['humedad en dormitorio infantil','plan de pagos en revisión'],
   'Familia con dificultad económica. Humedad en dormitorio infantil. Plan de pagos requiere revisión.',
   (current_date - interval '5 days')::timestamptz)
on conflict do nothing;

-- Per-representative activity (uses responsable_proximo as the canonical name).
-- Counts interviews assigned via the families table linked via conducted_by_phone.
drop view if exists v_representante_activity cascade;
create view v_representante_activity as
  with intvw as (
    select
      i.id, i.satisfaction_score, i.created_at,
      coalesce(f.responsable_proximo, 'Sin asignar') as responsable
    from interviews i
    join families f on f.id = i.family_id
  )
  select
    responsable,
    count(*)::int as interviews,
    round(coalesce(avg(satisfaction_score)::numeric, 0), 1) as avg_satisfaction,
    max(created_at) as last_at
  from intvw
  group by responsable
  order by interviews desc, avg_satisfaction desc;

-- Avg satisfaction per construction type
drop view if exists v_satisfaction_by_construction cascade;
create view v_satisfaction_by_construction as
  select
    coalesce(f.tipo_construccion, 'Sin clasificar') as tipo,
    count(i.id)::int as interviews,
    round(coalesce(avg(i.satisfaction_score)::numeric, 0), 2)::float as avg_satisfaction
  from families f
  left join interviews i on i.family_id = f.id
  group by 1
  having count(i.id) > 0
  order by avg_satisfaction desc;
