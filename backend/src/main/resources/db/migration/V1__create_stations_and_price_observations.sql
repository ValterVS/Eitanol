-- EiTanol - schema inicial: postos e observacoes historicas de preco.

CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE stations (
    id                UUID PRIMARY KEY,
    name              VARCHAR(200) NOT NULL,
    cnpj              CHAR(14),
    address_line      VARCHAR(300),
    municipality      VARCHAR(120) NOT NULL,
    state             CHAR(2)      NOT NULL,
    -- geography (e nao geometry): distancias em metros sobre o elipsoide WGS 84.
    location          GEOGRAPHY(POINT, 4326),
    location_quality  VARCHAR(16),
    demo              BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT stations_name_not_blank CHECK (btrim(name) <> ''),
    CONSTRAINT stations_municipality_not_blank CHECK (btrim(municipality) <> ''),
    CONSTRAINT stations_cnpj_format CHECK (cnpj IS NULL OR cnpj ~ '^[0-9]{14}$'),
    CONSTRAINT stations_state_valid CHECK (state IN (
        'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA',
        'PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO')),
    CONSTRAINT stations_location_quality_valid CHECK (
        location_quality IS NULL OR location_quality IN ('VERIFIED', 'REPORTED', 'ESTIMATED')),
    -- Coordenada e qualidade andam juntas: nao existe coordenada "sem qualidade".
    CONSTRAINT stations_location_quality_consistent CHECK ((location IS NULL) = (location_quality IS NULL))
);

-- Um CNPJ identifica um unico estabelecimento (quando conhecido).
CREATE UNIQUE INDEX stations_cnpj_uq ON stations (cnpj) WHERE cnpj IS NOT NULL;
-- Indice espacial usado por ST_DWithin nas buscas por proximidade.
CREATE INDEX stations_location_gix ON stations USING GIST (location);

CREATE TABLE price_observations (
    id           UUID PRIMARY KEY,
    station_id   UUID          NOT NULL REFERENCES stations (id),
    fuel_type    VARCHAR(32)   NOT NULL,
    price        NUMERIC(7, 3) NOT NULL,
    unit         VARCHAR(16)   NOT NULL,
    source       VARCHAR(32)   NOT NULL,
    observed_at  TIMESTAMPTZ   NOT NULL,
    received_at  TIMESTAMPTZ   NOT NULL,
    confidence   VARCHAR(16)   NOT NULL,

    CONSTRAINT price_observations_price_positive CHECK (price > 0),
    CONSTRAINT price_observations_fuel_type_valid CHECK (fuel_type IN (
        'GASOLINE_REGULAR', 'GASOLINE_ADDITIVATED', 'ETHANOL', 'DIESEL', 'DIESEL_S10', 'CNG')),
    CONSTRAINT price_observations_unit_valid CHECK (unit IN ('LITER', 'CUBIC_METER')),
    CONSTRAINT price_observations_unit_matches_fuel CHECK ((fuel_type = 'CNG') = (unit = 'CUBIC_METER')),
    CONSTRAINT price_observations_source_valid CHECK (source IN (
        'ANP', 'SEFAZ_NFCE', 'STATION_PARTNER', 'COMMUNITY')),
    CONSTRAINT price_observations_confidence_valid CHECK (confidence IN ('LOW', 'MEDIUM', 'HIGH', 'VERY_HIGH')),
    CONSTRAINT price_observations_received_after_observed CHECK (received_at >= observed_at)
);

-- Atende "ultimo preco de cada combustivel de um posto" e o historico por posto.
CREATE INDEX price_observations_latest_idx
    ON price_observations (station_id, fuel_type, observed_at DESC, received_at DESC);

-- Observacoes sao fatos historicos: nunca sao alteradas. Um novo preco e
-- sempre uma nova linha. O trigger garante isso mesmo contra SQL manual.
CREATE FUNCTION price_observations_forbid_update() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'price_observations is append-only: observation % cannot be updated', OLD.id
        USING ERRCODE = 'restrict_violation';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER price_observations_append_only
    BEFORE UPDATE ON price_observations
    FOR EACH ROW EXECUTE FUNCTION price_observations_forbid_update();
