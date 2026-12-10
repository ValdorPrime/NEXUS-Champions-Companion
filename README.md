# NEXUS — Champions Companion

Companion web no oficial para Pokémon Champions, con enfoque en construcción de equipos, Singles y Doubles.

## Versión 0.4.0

### Funciones disponibles
- Dashboard responsive con navegación por módulos.
- Team Builder de seis espacios.
- Guardar, cargar, eliminar, importar y exportar equipos en JSON mediante almacenamiento local.
- Campos de especie, apodo, objeto, habilidad, alineación, cuatro movimientos y distribución de puntos SP.
- Distribución SP con máximo de 66 puntos totales y 32 por atributo.
- Sugerencias de habilidades y movimientos a partir de los datos comunitarios cargados.
- Pokédex de referencia con búsqueda por nombre, número y tipo; muestra tipos, habilidades y estadísticas base cuando existen en el snapshot.
- Análisis defensivo por tipos para detectar debilidades compartidas.
- Calculadora de efectividad de tipos, STAB e índice orientativo de potencia.
- Panel de regulación M-D con fechas, temporizadores y enlace a la noticia oficial.

## Datos y limitaciones importantes

La aplicación carga archivos JSON públicos de `otterlyclueless/pokemon-champions-data`. Su README identifica el snapshot como versión 1.1.0, actualizado el 16 de abril de 2026, con 258 entradas de Pokémon, 900 movimientos de los cuales 494 aparecen marcados como disponibles en Champions, 191 habilidades, 583 objetos y 258 learnsets.

**Este snapshot no está actualizado a la regulación M-D de diciembre de 2026 y no representa el roster completo actual.** Se añadieron manualmente algunas incorporaciones M-D como referencias, pero no tienen necesariamente tipos, estadísticas, habilidades o learnsets cargados. Los objetos del archivo son sugerencias de referencia, no una lista de objetos legales confirmada para M-D.

La calculadora actual calcula efectividad de tipos, STAB e índice de potencia; no calcula PS de daño reales. El análisis de equipo solo contempla tipos defensivos y no simula habilidades, objetos, clima ni efectos de combate. La distribución SP respeta los límites conocidos (66 totales y 32 por atributo), pero no estima estadísticas finales. Las alineaciones se dejan como campo editable porque su correspondencia exacta debe verificarse en el juego.

La legalidad de Pokémon, movimientos y objetos debe contrastarse con el juego y las reglas oficiales vigentes. No se eliminan equipos guardados al cambiar de regulación.

## Fuentes y atribución
- Datos comunitarios: [otterlyclueless/pokemon-champions-data](https://github.com/otterlyclueless/pokemon-champions-data), licencia CC BY 4.0. El proyecto debe conservar esta atribución.
- Reglamento M-D oficial: [Pokémon Champions News](https://champions-news.pokemon-home.com/en/page/878.html).

Pokémon y Pokémon Champions son marcas de sus respectivos titulares. NEXUS es un proyecto de fans no oficial y no está afiliado ni respaldado por Nintendo, The Pokémon Company o GAME FREAK.

## Desarrollo
Instala dependencias con `npm install`, inicia el servidor con `npm run dev` y ejecuta `npm run build` para comprobar tipos y generar la versión de producción.
