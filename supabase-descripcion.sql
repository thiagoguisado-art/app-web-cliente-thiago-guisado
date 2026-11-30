alter table public.productos
  add column descripcion text;

update public.productos set descripcion = 'Teléfono inteligente de Samsung con pantalla táctil, pensado para comunicarse, navegar y usar aplicaciones del día a día. Ofrece buen rendimiento y una cámara versátil para fotos y videos.' where id = 1;

update public.productos set descripcion = 'Notebook de Lenovo para estudiar, trabajar y navegar con comodidad. Su formato portátil permite llevarla fácilmente de un lugar a otro.' where id = 2;

update public.productos set descripcion = 'Auriculares inalámbricos de Sony con cancelación de ruido, ideales para escuchar música o trabajar sin distracciones. Ofrecen un sonido de calidad y comodidad para uso prolongado.' where id = 3;

update public.productos set descripcion = 'Reloj inteligente de Xiaomi que permite ver notificaciones, controlar la actividad física y revisar la hora de forma práctica. Se conecta al teléfono para acompañar el día a día.' where id = 4;

update public.productos set descripcion = 'Audífonos pensados para jugar, con micrófono para comunicarte con tu equipo y sonido claro durante las partidas. Su iluminación RGB aporta un estilo gamer al escritorio.' where id = 5;

update public.productos set descripcion = 'Teclado mecánico de Redragon para jugar y escribir con una respuesta táctil precisa. Está pensado para quienes buscan durabilidad y comodidad en el uso diario.' where id = 6;

update public.productos set descripcion = 'Mouse inalámbrico de Logitech que brinda libertad de movimiento sin cables en el escritorio. Es ideal para trabajar, estudiar y navegar de forma cómoda.' where id = 7;

update public.productos set descripcion = 'Monitor Samsung de 27 pulgadas con alta tasa de refresco, pensado para juegos fluidos y tareas diarias. Ofrece una imagen amplia y cómoda para trabajar o entretenerse.' where id = 8;

update public.productos set descripcion = 'Cámara web para videollamadas, clases y transmisiones con imagen nítida en Full HD. Se conecta a la computadora y es fácil de usar en el escritorio.' where id = 9;
