-- Cada visitante da demonstração ganha uma loja só dele.
create table if not exists lojas (
  id uuid primary key,
  criada_em timestamptz not null default now()
);

create table if not exists vendedores (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references lojas (id) on delete cascade,
  nome text not null check (length(nome) between 1 and 40),
  unique (loja_id, nome),
  unique (id, loja_id)
);

create table if not exists metas (
  loja_id uuid not null references lojas (id) on delete cascade,
  mes date not null check (extract(day from mes) = 1),
  valor_centavos bigint not null check (valor_centavos > 0),
  primary key (loja_id, mes)
);

create table if not exists vendas (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references lojas (id) on delete cascade,
  vendedor_id uuid not null,
  dia date not null,
  valor_centavos integer not null check (valor_centavos > 0),
  pecas integer not null check (pecas > 0),
  criada_em timestamptz not null default clock_timestamp(),
  -- As duas colunas juntas: o banco recusa a venda de uma loja no nome do vendedor de outra.
  foreign key (vendedor_id, loja_id) references vendedores (id, loja_id) on delete cascade
);

create index if not exists vendas_por_loja_e_dia on vendas (loja_id, dia);
create index if not exists lojas_por_idade on lojas (criada_em);
