INSERT INTO cooperatives (id, name, slug)
VALUES
  ('a0000000-0000-4000-8000-000000000001', 'Manos de la Quebrada', 'manos-de-la-quebrada'),
  ('a0000000-0000-4000-8000-000000000002', 'Tejedoras del Valle', 'tejedoras-del-valle')
ON CONFLICT DO NOTHING;

INSERT INTO users (id, email, name, role, cooperative_id)
VALUES
  (
    'b0000000-0000-4000-8000-000000000001',
    'rosa@manosdelaquebrada.org',
    'Rosa Vilte',
    'cooperative',
    'a0000000-0000-4000-8000-000000000001'
  ),
  (
    'b0000000-0000-4000-8000-000000000002',
    'clara@tejedorasdelvalle.org',
    'Clara Mamani',
    'cooperative',
    'a0000000-0000-4000-8000-000000000002'
  ),
  (
    'b0000000-0000-4000-8000-000000000003',
    'buyer@feriaandina.org',
    'Lucía Fernández',
    'buyer',
    NULL
  )
ON CONFLICT DO NOTHING;

INSERT INTO products (id, cooperative_id, name, description, price, stock, active)
VALUES
  (
    'c0000000-0000-4000-8000-000000000001',
    'a0000000-0000-4000-8000-000000000001',
    'Poncho de llama',
    'Poncho tejido a mano en telar tradicional con fibra de llama.',
    45000.00,
    5,
    TRUE
  ),
  (
    'c0000000-0000-4000-8000-000000000002',
    'a0000000-0000-4000-8000-000000000001',
    'Manta andina multicolor',
    'Manta de lana de oveja teñida con tintes naturales.',
    32000.00,
    8,
    TRUE
  ),
  (
    'c0000000-0000-4000-8000-000000000003',
    'a0000000-0000-4000-8000-000000000001',
    'Vasija de cerámica negra',
    'Pieza artesanal modelada y bruñida a mano.',
    18500.00,
    12,
    TRUE
  ),
  (
    'c0000000-0000-4000-8000-000000000004',
    'a0000000-0000-4000-8000-000000000002',
    'Chal de alpaca natural',
    'Chal liviano hilado a mano con lana de alpaca.',
    38000.00,
    6,
    TRUE
  ),
  (
    'c0000000-0000-4000-8000-000000000005',
    'a0000000-0000-4000-8000-000000000002',
    'Camino de mesa en telar',
    'Camino de mesa artesanal con guarda geométrica andina.',
    24000.00,
    10,
    TRUE
  ),
  (
    'c0000000-0000-4000-8000-000000000006',
    'a0000000-0000-4000-8000-000000000002',
    'Gorro tejido con orejeras',
    'Gorro abrigado de lana merino tejido a dos agujas.',
    12500.00,
    15,
    TRUE
  )
ON CONFLICT DO NOTHING;
