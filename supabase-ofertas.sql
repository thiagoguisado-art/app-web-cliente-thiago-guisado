alter table public.productos
  add column precio_oferta integer,
  add column vendidos integer not null default 0;

update public.productos set precio_oferta = round(precio * 0.85) where id = 3;
update public.productos set precio_oferta = round(precio * 0.90) where id = 6;
update public.productos set precio_oferta = round(precio * 0.90) where id = 7;
update public.productos set precio_oferta = round(precio * 0.90) where id = 8;

update public.productos set vendidos = 120 where id = 1;
update public.productos set vendidos = 45 where id = 2;
update public.productos set vendidos = 98 where id = 3;
update public.productos set vendidos = 60 where id = 4;
update public.productos set vendidos = 150 where id = 5;
update public.productos set vendidos = 80 where id = 6;
update public.productos set vendidos = 210 where id = 7;
update public.productos set vendidos = 35 where id = 8;
update public.productos set vendidos = 175 where id = 9;
