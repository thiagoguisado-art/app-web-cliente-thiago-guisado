const URL_PRODUCTOS = SUPABASE_URL + '/rest/v1/productos?select=*&order=id.asc';
const ORDEN_CATEGORIAS = ['Celulares', 'Audio', 'Informática', 'Gaming', 'Smartwatch', 'Accesorios'];
const IMAGENES_PRODUCTOS = {
  5: 'https://commons.wikimedia.org/wiki/Special:FilePath/RGB_gaming_headset_on_desk_with_ambient_lighting.jpg?width=600',
  6: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mechanical_Keyboard.jpg?width=600',
  7: 'https://commons.wikimedia.org/wiki/Special:FilePath/Logitech_M310_Wireless_Mouse.jpg?width=600',
  8: 'https://commons.wikimedia.org/wiki/Special:FilePath/Computer_monitor_samsung.jpg?width=600',
  9: 'https://commons.wikimedia.org/wiki/Special:FilePath/Logitech_Brio_301_webcam_HS1.jpg?width=600'
};

function obtenerImagenProducto(producto) {
  const imagen = producto.imagen;
  const esPlaceholder = !imagen || imagen.includes('placehold.co');

  if (esPlaceholder && IMAGENES_PRODUCTOS[producto.id]) {
    return IMAGENES_PRODUCTOS[producto.id];
  }

  return imagen;
}

let productosCompletos = [];
let productosCargados = false;

const estadoFiltros = {
  categoria: '',
  busqueda: '',
  precio: 'todos',
  soloStock: false
};

function formatearPrecioProducto(valor) {
  return '$' + Number(valor).toLocaleString('es-AR');
}

function precioFinal(producto) {
  if (producto.precio_oferta !== null && producto.precio_oferta !== undefined) {
    return Number(producto.precio_oferta);
  }

  return Number(producto.precio);
}

function normalizarTexto(texto) {
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function dibujarProductos(productos, opciones = {}) {
  const contenedor = document.getElementById(opciones.contenedorId || 'contenedor-productos');

  if (!contenedor) {
    return;
  }

  const mostrarVendidos = Boolean(opciones.mostrarVendidos);
  const fragmento = document.createDocumentFragment();

  productos.forEach((producto) => {
    const enOferta = producto.precio_oferta !== null && producto.precio_oferta !== undefined;
    const contenedorProducto = document.createElement('div');
    contenedorProducto.className = 'contenedor-producto';

    const tarjeta = document.createElement('article');
    tarjeta.className = 'tarjeta-producto';
    tarjeta.dataset.id = producto.id;

    if (enOferta) {
      const descuento = Math.round(((Number(producto.precio) - Number(producto.precio_oferta)) / Number(producto.precio)) * 100);
      const etiquetaDescuento = document.createElement('span');
      etiquetaDescuento.className = 'badge badge--descuento';
      etiquetaDescuento.textContent = '-' + descuento + '%';
      tarjeta.appendChild(etiquetaDescuento);
    }

    if (mostrarVendidos) {
      const etiquetaVendidos = document.createElement('span');
      etiquetaVendidos.className = 'badge';
      etiquetaVendidos.textContent = Number(producto.vendidos) + ' vendidos';
      tarjeta.appendChild(etiquetaVendidos);
    }

    const enlace = document.createElement('div');
    enlace.className = 'tarjeta-enlace';

    const figura = document.createElement('figure');
    const imagen = document.createElement('img');
    imagen.src = obtenerImagenProducto(producto);
    imagen.alt = 'Imagen de ' + producto.nombre;
    imagen.width = 300;
    imagen.height = 200;
    figura.appendChild(imagen);

    const titulo = document.createElement('h3');
    titulo.textContent = producto.nombre;

    const categoria = document.createElement('p');
    categoria.textContent = producto.categoria;

    enlace.appendChild(figura);
    enlace.appendChild(titulo);
    enlace.appendChild(categoria);

    const precio = document.createElement('p');
    precio.className = 'precio';
    precio.textContent = formatearPrecioProducto(precioFinal(producto));

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.dataset.id = producto.id;
    boton.dataset.nombre = producto.nombre;
    boton.dataset.precio = precioFinal(producto);
    boton.textContent = 'Agregar al carrito';

    let aviso = null;

    if (producto.stock === false) {
      aviso = document.createElement('p');
      aviso.className = 'sin-stock';
      aviso.textContent = 'Sin stock';
      boton.disabled = true;
    }

    tarjeta.appendChild(enlace);

    if (enOferta) {
      const precioAnterior = document.createElement('p');
      precioAnterior.className = 'precio-previo';
      precioAnterior.textContent = formatearPrecioProducto(producto.precio);
      tarjeta.appendChild(precioAnterior);
    }

    tarjeta.appendChild(precio);

    if (aviso) {
      tarjeta.appendChild(aviso);
    }

    tarjeta.appendChild(boton);
    contenedorProducto.appendChild(tarjeta);
    fragmento.appendChild(contenedorProducto);
  });

  contenedor.replaceChildren(fragmento);
}

function hayFiltrosActivos() {
  return Boolean(estadoFiltros.categoria) ||
    Boolean(estadoFiltros.busqueda.trim()) ||
    estadoFiltros.precio !== 'todos' ||
    estadoFiltros.soloStock;
}

function mostrarSinResultados() {
  const sinResultados = document.getElementById('sin-resultados');

  if (!sinResultados) {
    return;
  }

  sinResultados.hidden = false;
  sinResultados.className = 'estado-productos';
  sinResultados.replaceChildren();

  const mensaje = document.createElement('p');
  mensaje.textContent = 'No se encontraron productos con esos filtros';
  sinResultados.appendChild(mensaje);

  if (hayFiltrosActivos()) {
    const limpiar = document.createElement('button');
    limpiar.type = 'button';
    limpiar.textContent = 'Limpiar filtros';
    limpiar.addEventListener('click', limpiarFiltros);
    sinResultados.appendChild(limpiar);
  }
}

function aplicarFiltros() {
  if (!productosCargados) {
    return;
  }

  const busqueda = normalizarTexto(estadoFiltros.busqueda);

  const productosFiltrados = productosCompletos.filter((producto) => {
    if (estadoFiltros.categoria && producto.categoria !== estadoFiltros.categoria) {
      return false;
    }

    if (busqueda && !normalizarTexto(producto.nombre).includes(busqueda)) {
      return false;
    }

    const precio = Number(producto.precio);

    if (estadoFiltros.precio === '0-500000' && precio > 500000) {
      return false;
    }

    if (estadoFiltros.precio === '500000+' && precio <= 500000) {
      return false;
    }

    if (estadoFiltros.soloStock && producto.stock !== true) {
      return false;
    }

    return true;
  });

  const sinResultados = document.getElementById('sin-resultados');

  if (productosFiltrados.length === 0) {
    dibujarProductos([]);
    mostrarSinResultados();
    return;
  }

  if (sinResultados) {
    sinResultados.hidden = true;
    sinResultados.replaceChildren();
  }

  dibujarProductos(productosFiltrados);
}

function dibujarOfertasYMasVendidos() {
  if (!productosCargados) {
    return;
  }

  const ofertas = productosCompletos.filter((producto) =>
    producto.precio_oferta !== null && producto.precio_oferta !== undefined
  );
  dibujarProductos(ofertas, { contenedorId: 'contenedor-ofertas' });

  const masVendidos = productosCompletos
    .filter((producto) => Number.isFinite(Number(producto.vendidos)))
    .sort((a, b) => Number(b.vendidos) - Number(a.vendidos))
    .slice(0, 4);
  dibujarProductos(masVendidos, { contenedorId: 'contenedor-mas-vendidos', mostrarVendidos: true });
}

function limpiarFiltros() {
  estadoFiltros.categoria = '';
  estadoFiltros.busqueda = '';
  estadoFiltros.precio = 'todos';
  estadoFiltros.soloStock = false;

  const selector = document.getElementById('selector-categoria');
  const buscador = document.getElementById('buscar-producto');
  const precioTodos = document.getElementById('precio-todos');
  const soloStock = document.getElementById('solo-stock');

  if (selector) {
    selector.value = '';
  }

  if (buscador) {
    buscador.value = '';
  }

  if (precioTodos) {
    precioTodos.checked = true;
  }

  if (soloStock) {
    soloStock.checked = false;
  }

  aplicarFiltros();
}

function generarOpcionesCategoria(productos) {
  const selector = document.getElementById('selector-categoria');

  if (!selector) {
    return;
  }

  const categorias = [...new Set(productos.map((producto) => producto.categoria).filter(Boolean))];

  categorias.sort((a, b) => {
    const indiceA = ORDEN_CATEGORIAS.indexOf(a);
    const indiceB = ORDEN_CATEGORIAS.indexOf(b);

    if (indiceA === -1 && indiceB === -1) {
      return a.localeCompare(b, 'es');
    }

    if (indiceA === -1) {
      return 1;
    }

    if (indiceB === -1) {
      return -1;
    }

    return indiceA - indiceB;
  });

  const fragmento = document.createDocumentFragment();
  const opcionTodas = document.createElement('option');
  opcionTodas.value = '';
  opcionTodas.textContent = 'Todas las categorías';
  fragmento.appendChild(opcionTodas);

  categorias.forEach((categoria) => {
    const opcion = document.createElement('option');
    opcion.value = categoria;
    opcion.textContent = categoria;
    fragmento.appendChild(opcion);
  });

  selector.replaceChildren(fragmento);
  selector.value = estadoFiltros.categoria;
}

function inicializarFiltros() {
  const selector = document.getElementById('selector-categoria');
  const formBuscador = document.querySelector('.buscador');
  const inputBusqueda = document.getElementById('buscar-producto');
  const formFiltros = document.querySelector('.filtros form');
  const grillaCategorias = document.querySelector('.grilla-categorias');

  if (selector) {
    selector.addEventListener('change', () => {
      estadoFiltros.categoria = selector.value;
      aplicarFiltros();
    });
  }

  if (formBuscador && inputBusqueda) {
    inputBusqueda.addEventListener('input', () => {
      estadoFiltros.busqueda = inputBusqueda.value;
      aplicarFiltros();
    });

    formBuscador.addEventListener('submit', (evento) => {
      evento.preventDefault();
      estadoFiltros.busqueda = inputBusqueda.value;
      aplicarFiltros();
    });
  }

  if (formFiltros) {
    formFiltros.addEventListener('submit', (evento) => {
      evento.preventDefault();

      const precioSeleccionado = formFiltros.querySelector('input[name="precio"]:checked');
      const soloStock = document.getElementById('solo-stock');

      estadoFiltros.precio = precioSeleccionado ? precioSeleccionado.value : 'todos';
      estadoFiltros.soloStock = Boolean(soloStock && soloStock.checked);
      aplicarFiltros();
    });
  }

  if (grillaCategorias) {
    grillaCategorias.addEventListener('click', (evento) => {
      const enlace = evento.target.closest('.tarjeta-categoria');

      if (!enlace) {
        return;
      }

      evento.preventDefault();

      const categoria = enlace.dataset.categoria;

      if (!categoria) {
        return;
      }

      estadoFiltros.categoria = categoria;

      if (selector) {
        selector.value = categoria;
      }

      aplicarFiltros();

      const seccion = document.querySelector('.productos-destacados');

      if (seccion) {
        const encabezado = document.querySelector('.encabezado');
        const alturaEncabezado = encabezado ? encabezado.offsetHeight : 0;
        const destino = seccion.getBoundingClientRect().top + window.scrollY - alturaEncabezado - 16;
        window.scrollTo({ top: destino, behavior: 'smooth' });
      }
    });
  }
}

async function cargarProductos() {
  const estado = document.getElementById('estado-productos');
  const contenedor = document.getElementById('contenedor-productos');
  const sinResultados = document.getElementById('sin-resultados');

  if (!estado || !contenedor) {
    return;
  }

  productosCargados = false;
  estado.hidden = false;
  estado.className = 'estado-productos';
  estado.replaceChildren();

  if (sinResultados) {
    sinResultados.hidden = true;
    sinResultados.replaceChildren();
  }

  const mensajeCarga = document.createElement('p');
  mensajeCarga.textContent = 'Cargando productos...';
  estado.appendChild(mensajeCarga);
  contenedor.replaceChildren();

  try {
    const res = await fetch(URL_PRODUCTOS, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: 'Bearer ' + SUPABASE_KEY
      }
    });

    if (!res.ok) {
      throw new Error(res.status);
    }

    const productos = await res.json();
    productosCompletos = productos;
    productosCargados = true;
    estado.hidden = true;
    estado.replaceChildren();
    generarOpcionesCategoria(productosCompletos);
    aplicarFiltros();
    dibujarOfertasYMasVendidos();
    return productos;
  } catch (error) {
    productosCompletos = [];
    productosCargados = false;
    estado.hidden = false;
    estado.className = 'estado-productos estado-productos--error';
    estado.replaceChildren();

    const mensajeError = document.createElement('p');
    mensajeError.textContent = 'No se pudieron cargar los productos. Código: ' + error.message;

    const reintentar = document.createElement('button');
    reintentar.type = 'button';
    reintentar.textContent = 'Reintentar';
    reintentar.addEventListener('click', cargarProductos);

    estado.appendChild(mensajeError);
    estado.appendChild(reintentar);
    return [];
  }
}

let modalProducto = null;
let productoModalActual = null;

function crearModalProducto() {
  const modal = document.createElement('div');
  modal.className = 'detalle-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'detalle-titulo');

  const fondo = document.createElement('div');
  fondo.className = 'detalle-fondo';

  const caja = document.createElement('div');
  caja.className = 'detalle-modal__caja';

  const cerrar = document.createElement('button');
  cerrar.type = 'button';
  cerrar.className = 'detalle-cerrar';
  cerrar.textContent = 'Cerrar';

  const figura = document.createElement('figure');
  const imagen = document.createElement('img');
  figura.appendChild(imagen);

  const info = document.createElement('div');
  info.className = 'detalle-modal__info';

  const titulo = document.createElement('h3');
  titulo.id = 'detalle-titulo';

  const categoria = document.createElement('p');
  categoria.className = 'detalle-categoria';

  const precio = document.createElement('p');
  precio.className = 'detalle-precio';

  const descripcion = document.createElement('p');
  descripcion.className = 'detalle-descripcion';

  const avisoStock = document.createElement('p');
  avisoStock.className = 'sin-stock';
  avisoStock.textContent = 'Sin stock';
  avisoStock.hidden = true;

  const agregar = document.createElement('button');
  agregar.type = 'button';
  agregar.className = 'detalle-comprar';
  agregar.textContent = 'Agregar al carrito';

  info.appendChild(titulo);
  info.appendChild(categoria);
  info.appendChild(precio);
  info.appendChild(descripcion);
  info.appendChild(avisoStock);
  info.appendChild(agregar);

  caja.appendChild(cerrar);
  caja.appendChild(figura);
  caja.appendChild(info);

  modal.appendChild(fondo);
  modal.appendChild(caja);

  document.body.appendChild(modal);

  cerrar.addEventListener('click', cerrarModalProducto);
  fondo.addEventListener('click', cerrarModalProducto);

  agregar.addEventListener('click', () => {
    if (!productoModalActual || productoModalActual.stock === false) {
      return;
    }

    agregarAlCarrito(
      Number(productoModalActual.id),
      productoModalActual.nombre,
      Number(precioFinal(productoModalActual))
    );
    cerrarModalProducto();
  });

  modalProducto = { modal, imagen, titulo, categoria, precio, descripcion, avisoStock, agregar };
  return modalProducto;
}

function abrirModalProducto(producto) {
  const referencias = modalProducto || crearModalProducto();
  const sinStock = producto.stock === false;
  const descripcion = producto.descripcion ? String(producto.descripcion).trim() : '';

  productoModalActual = producto;

  referencias.imagen.src = obtenerImagenProducto(producto);
  referencias.imagen.alt = 'Imagen de ' + producto.nombre;
  referencias.titulo.textContent = producto.nombre;
  referencias.categoria.textContent = producto.categoria;
  referencias.precio.textContent = formatearPrecioProducto(precioFinal(producto));
  referencias.descripcion.textContent = descripcion || 'Sin descripción disponible';
  referencias.avisoStock.hidden = !sinStock;
  referencias.agregar.disabled = sinStock;
  referencias.modal.classList.add('detalle-modal--abierto');
}

function cerrarModalProducto() {
  if (modalProducto) {
    modalProducto.modal.classList.remove('detalle-modal--abierto');
  }

  productoModalActual = null;
}

function inicializarModalProducto() {
  const zonaProductos = document.querySelector('main');

  if (zonaProductos) {
    zonaProductos.addEventListener('click', (evento) => {
      if (evento.target.closest('button')) {
        return;
      }

      const tarjeta = evento.target.closest('.tarjeta-producto');

      if (!tarjeta) {
        return;
      }

      const producto = productosCompletos.find((item) => Number(item.id) === Number(tarjeta.dataset.id));

      if (producto) {
        abrirModalProducto(producto);
      }
    });
  }

  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || !modalProducto) {
      return;
    }

    if (modalProducto.modal.classList.contains('detalle-modal--abierto')) {
      cerrarModalProducto();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  inicializarFiltros();
  inicializarModalProducto();
  cargarProductos();
});
