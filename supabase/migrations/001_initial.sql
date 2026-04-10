-- Reservas
CREATE TABLE reservaciones (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre        text NOT NULL,
  email         text NOT NULL,
  telefono      text NOT NULL,
  num_personas  integer NOT NULL CHECK (num_personas > 0),
  fecha_inicio  date NOT NULL,
  fecha_fin     date NOT NULL,
  notas         text,
  estado        text NOT NULL DEFAULT 'pendiente'
                CHECK (estado IN ('pendiente', 'confirmada', 'cancelada')),
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Fechas bloqueadas manualmente por el admin
CREATE TABLE fechas_bloqueadas (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha_inicio  date NOT NULL,
  fecha_fin     date NOT NULL,
  motivo        text
);

-- Precios por temporada
CREATE TABLE precios (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  temporada     text NOT NULL,
  precio_noche  numeric NOT NULL CHECK (precio_noche >= 0),
  descripcion   text
);

-- Imágenes
CREATE TABLE imagenes (
  id     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url    text NOT NULL,
  titulo text,
  orden  integer NOT NULL DEFAULT 0
);

-- Storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('imagenes-casa', 'imagenes-casa', true);

-- RLS: habilitar en todas las tablas
ALTER TABLE reservaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE fechas_bloqueadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE precios ENABLE ROW LEVEL SECURITY;
ALTER TABLE imagenes ENABLE ROW LEVEL SECURITY;

-- Reservaciones: cualquiera puede insertar, solo admin puede leer/actualizar
CREATE POLICY "insert_publico" ON reservaciones FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "select_admin" ON reservaciones FOR SELECT TO authenticated USING (true);
CREATE POLICY "update_admin" ON reservaciones FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_admin" ON reservaciones FOR DELETE TO authenticated USING (true);

-- Fechas bloqueadas: lectura pública, escritura solo admin
CREATE POLICY "select_publico_fb" ON fechas_bloqueadas FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "insert_admin_fb" ON fechas_bloqueadas FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "delete_admin_fb" ON fechas_bloqueadas FOR DELETE TO authenticated USING (true);

-- Precios: lectura pública, escritura solo admin
CREATE POLICY "select_publico_p" ON precios FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "insert_admin_p" ON precios FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_admin_p" ON precios FOR UPDATE TO authenticated USING (true);

-- Imágenes: lectura pública, escritura solo admin
CREATE POLICY "select_publico_i" ON imagenes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "insert_admin_i" ON imagenes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_admin_i" ON imagenes FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_admin_i" ON imagenes FOR DELETE TO authenticated USING (true);

-- Storage policies
CREATE POLICY "imagenes_publicas" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'imagenes-casa');
CREATE POLICY "imagenes_upload_admin" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'imagenes-casa');
CREATE POLICY "imagenes_delete_admin" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'imagenes-casa');

-- Datos iniciales de precios
INSERT INTO precios (temporada, precio_noche, descripcion) VALUES
  ('Alta', 120, 'Julio - Agosto'),
  ('Media', 90, 'Semana Santa, Navidad, Puentes'),
  ('Baja', 70, 'Resto del año');
