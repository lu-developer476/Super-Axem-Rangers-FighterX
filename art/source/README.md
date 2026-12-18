# Organización de recursos fuente

Los recursos de `art/source/` están separados por modalidad. Los archivos de interfaz global y las fuentes de personajes permanecen en la raíz.

```text
art/source/
├── favicon.gif
├── favicon.png
├── title.png
├── sprites/                         # Personajes y hojas de sprites; se conserva su ubicación
├── combat/
│   ├── audio/
│   │   ├── effects/                 # Audio de auras y transformaciones
│   │   └── music/                   # Música del menú y del combate
│   ├── effects/
│   │   ├── axem/
│   │   ├── canon/
│   │   ├── dragon-ball/
│   │   ├── miscellaneous/
│   │   └── sparks/
│   ├── environments/maps/
│   │   ├── combat/
│   │   └── training/
│   └── pickups/
├── minigames/
│   ├── audio/music/                 # Música de Carrera Axem y Carrera Terrestre
│   ├── effects/bike/                # Efectos genéricos: disparos y motos sin piloto
│   └── environments/maps/
│       ├── racing/
│       └── terrestrial/

```

## Criterio de clasificación

- `combat/` contiene recursos usados por Phaser durante las peleas: efectos de impacto y aura, mapas de combate y entrenamiento, audio de combate y objetos recolectables.
- `minigames/` contiene recursos exclusivos de HaxeFlixel: mapas de las dos carreras, efectos gráficos genéricos de motos y música de cada carrera. Las animaciones de personajes y sus vehículos permanecen dentro de la carpeta de cada personaje en `sprites/`.
- `shared/` contiene recursos transversales, como la música del menú.
- `sprites/`, `favicon.gif`, `favicon.png` y `title.png` mantienen sus rutas originales.

## Mapas

Vite descubre los mapas de `combat/environments/maps/combat/` y `combat/environments/maps/training/` para el selector de escenarios de combate. HaxeFlixel incorpora los mapas de `minigames/environments/maps/racing/` y `minigames/environments/maps/terrestrial/` a los selectores de las carreras.

El archivo `subway.png` se conserva una sola vez en `minigames/environments/maps/terrestrial/`: la copia de Carrera Axem era idéntica y se eliminó para evitar duplicación.

## Música y efectos

El catálogo de Phaser reúne las pistas desde `combat/audio/music/` (menú y combate) y `minigames/audio/music/` (carreras). Los MP3 de aura se almacenan en `combat/audio/effects/` y no se mezclan con el catálogo musical.

Las rutas de carga de los manifiestos, las pruebas y el proyecto HaxeFlixel deben apuntar a esta clasificación. Los builds pueden copiar recursos a sus carpetas de salida para servirlos en el navegador, pero la única fuente editable/versionada es `art/source/`; no se mueven ni duplican los originales.
