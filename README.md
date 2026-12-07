# Sales Lab & Portfolio · Gian Franco Oliva

**E-commerce, análisis de datos y desarrollo de software en un proyecto explorable.**

[Ver portfolio](https://gian-oliva-datos-desarrollo.gianoliva9.chatgpt.site/) · [Probar dashboard](https://gian-oliva-datos-desarrollo.gianoliva9.chatgpt.site/#dashboard) · [LinkedIn](https://www.linkedin.com/in/gian-franco-oliva-0617a818b/)

## Qué resuelve

Convierte registros comerciales en una vista consistente de ventas, pedidos, ticket promedio y contribución. La experiencia combina un dashboard funcional, un panel demostrativo de publicidad y escenas 3D que presentan el recorrido entre operación, datos y software.

## Funcionalidades

- Filtros combinados por país, canal y fechas; reinicio, paginación y exportación CSV.
- Indicadores y gráficos recalculados según los filtros, con estados sin resultados.
- Panel de Ads: revenue, spend, ROAS y ACOS por campaña.
- Pipeline reproducible en Python, almacenamiento SQLite y conciliación SQL/Python.
- Escenas procedurales con Three.js y adaptación a movimiento reducido.
- Sitio estático sin backend, cuentas de usuario ni conexión a sistemas de clientes.

## Stack

Python 3 · SQLite · JavaScript · HTML · CSS · Three.js.
El pipeline utiliza únicamente la biblioteca estándar de Python. Three.js se incluye localmente con su licencia en `dist/vendor/`.

## Ejecutar localmente

Requisitos: Python 3; Node.js para ejecutar las pruebas del dashboard.

```sh
git clone https://github.com/gian114709/portfolio-data-ecommerce.git
cd portfolio-data-ecommerce
python pipeline.py
python -m http.server 8765 --directory dist
```

Abrir http://localhost:8765. Los archivos de datos ya están incluidos; ejecutar el pipeline permite regenerarlos con la misma semilla.

## Validación

```sh
python pipeline.py
node test-dashboard.cjs
```

El pipeline comprueba pedidos únicos, contribución por registro y conciliación de ventas entre SQL y Python. Las pruebas del dashboard cubren carga, filtros combinados, rangos inválidos, resultados vacíos, reinicio y paginación. Son pruebas de lógica con DOM simulado, no sustituyen la revisión visual del navegador.

## Estructura

```text
pipeline.py             Generación, SQLite, controles y exportaciones
test-dashboard.cjs      Pruebas de lógica del dashboard
dist/
  index.html            Portfolio y dashboard
  app.js                Filtros, indicadores, tabla y exportación
  ads.js                Campañas demostrativas y métricas publicitarias
  motion.js, scenes.js   Escenas 3D y recorrido principal
  domains.js            Escenas de e-commerce, datos y software
  *.css                 Estilos y adaptación de la interfaz
  data/                 CSV y JSON sintéticos
  vendor/               Three.js y licencia de terceros
```

## Modelo y decisiones

El generador produce 2.249 pedidos de enero a junio de 2026 para cuatro países, tres canales y seis productos ficticios. Cada fila es un pedido de un producto con una o más unidades. Los mismos registros se exportan a CSV y se insertan en SQLite; las consultas se concilian antes de generar el JSON del dashboard.

Los importes se guardan en centavos enteros. Todos los precios se generan directamente en USD de demostración; no se mezclan monedas locales ni se simulan conversiones cambiarias.

- Venta neta = importe bruto − descuento.
- Contribución = venta neta − costo − comisión − envío. No equivale a utilidad neta contable: no incluye impuestos ni gastos fijos.
- Las cancelaciones se excluyen de los indicadores económicos y se conservan en tabla/exportaciones.
- ROAS = revenue / spend; ACOS = spend / revenue × 100. Las campañas son una demo independiente del dataset de ventas.

## Datos y alcance

Todos los datos son sintéticos y reproducibles. No contiene información de empleadores, clientes, Sheets privados, credenciales ni conexiones a cuentas de marketplaces.

Proyecto de portfolio desarrollado con asistencia de IA a partir de experiencia operativa y de reporting de Gian Franco Oliva. El código y las reglas están disponibles para inspección. Pixel Place Web se enlaza como proyecto separado y su código no forma parte de este repositorio.

## Contacto

[Gian Franco Oliva](https://github.com/gian114709) · [LinkedIn](https://www.linkedin.com/in/gian-franco-oliva-0617a818b/) · [Portfolio público](https://gian-oliva-datos-desarrollo.gianoliva9.chatgpt.site/)
