CREATE TABLE IF NOT EXISTS links (
  codigo     text PRIMARY KEY CHECK (codigo ~ '^[a-z0-9-]{3,30}$'),
  destino    text NOT NULL,
  -- Identificador aleatório guardado no navegador de quem criou
  dono       uuid NOT NULL,
  -- IP embaralhado, usado só para limitar a criação em massa
  origem     text NOT NULL,
  criado_em  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS links_dono ON links (dono, criado_em DESC);
CREATE INDEX IF NOT EXISTS links_origem ON links (origem, criado_em DESC);

-- Um total por dia, em vez de uma linha por clique: ocupa pouco e não guarda dados de quem clicou
CREATE TABLE IF NOT EXISTS cliques (
  codigo  text NOT NULL REFERENCES links ON DELETE CASCADE,
  dia     date NOT NULL,
  total   integer NOT NULL DEFAULT 1,
  PRIMARY KEY (codigo, dia)
);
