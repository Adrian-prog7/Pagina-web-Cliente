-- Permite al role anon leer fechas de reservas confirmadas
-- (necesario para mostrar días ocupados en el calendario público)
CREATE POLICY "select_anon_confirmadas" ON reservaciones
  FOR SELECT TO anon
  USING (estado = 'confirmada');
