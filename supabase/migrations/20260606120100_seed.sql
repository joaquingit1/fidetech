-- Seed for the hackathon demo.
-- Idempotent: re-running just upserts. The `demo-control` seed endpoint calls a
-- richer version that also resets the participations and recent reminders.

insert into orgs (id, name, default_escalation_phone)
values (
  '00000000-0000-0000-0000-000000000001',
  'Techo Argentina',
  '+5491155551234'
)
on conflict (id) do nothing;

-- KB articles (Spanish, Argentina)
insert into kb_articles (org_id, question, answer, tags) values
  ('00000000-0000-0000-0000-000000000001',
   '¿Qué tengo que llevar a la obra?',
   'Llevá zapatillas cerradas y robustas, gorra o protección solar, una botella de agua reutilizable y ropa que no te importe ensuciar. Si tenés, sumá guantes de trabajo. El resto de las herramientas las pone Techo en la obra.',
   array['equipo','llevar','vestimenta','obra']),
  ('00000000-0000-0000-0000-000000000001',
   '¿Qué documentos necesito?',
   'Para entrar a la obra solo necesitás tu DNI físico. Si sos menor de 18, además necesitamos la autorización firmada por tu tutor (la mandamos por WhatsApp el día anterior).',
   array['documentos','dni','menores']),
  ('00000000-0000-0000-0000-000000000001',
   '¿A qué hora arrancamos?',
   'La obra empieza a las 08:00 en punto. Recomendamos llegar 15 minutos antes para acreditarse y armar grupos. Termina aproximadamente a las 17:00.',
   array['horario','arranque']),
  ('00000000-0000-0000-0000-000000000001',
   '¿Cómo llego a la obra?',
   'En el mensaje del día anterior te mandamos el link de Google Maps con la ubicación exacta. Si vas en auto, hay estacionamiento sobre la calle. Si vas en colectivo, la línea más cercana es la 79.',
   array['transporte','ubicacion','maps']),
  ('00000000-0000-0000-0000-000000000001',
   '¿Hay edad mínima para participar?',
   'Sí, la edad mínima es 16 años con autorización del tutor, y 18 sin autorización. No hay edad máxima.',
   array['edad','requisitos','menores']),
  ('00000000-0000-0000-0000-000000000001',
   '¿Hay comida?',
   'Sí. Techo aporta el almuerzo para todos los voluntarios y la familia anfitriona. Avisanos si tenés alguna restricción alimentaria.',
   array['comida','almuerzo','dieta']),
  ('00000000-0000-0000-0000-000000000001',
   '¿Qué hago si no puedo ir?',
   'Avisanos lo antes posible respondiendo este chat. Buscamos a otro voluntario en la lista de espera. Sin culpa, sin compromiso.',
   array['cancelar','no puedo','baja']),
  ('00000000-0000-0000-0000-000000000001',
   '¿Necesito experiencia previa?',
   'Para nada. La mayoría de los voluntarios viene por primera vez. El equipo de Techo te explica cada paso y siempre hay un Encargado guiando.',
   array['experiencia','primera vez','principiante'])
on conflict do nothing;

-- A volunteer placeholder used by the seed flow; real demo volunteers are
-- (re)inserted by demo-control/seed with the presenter's actual phone number.
