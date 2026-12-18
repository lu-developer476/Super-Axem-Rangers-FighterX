# Recursos gráficos de Axem Rangers

Este árbol conserva los recursos originales versionados. Los GIF son la fuente de las animaciones: el juego los carga directamente y no los sustituye por capturas PNG ni reescribe sus cuadros.

## Carpetas de personajes

- Axem Orange: `results/male/axem-orange/` (idle, run, dash, jump, moto, ataques, carga, teleport, hit, hurt, derrota y battle pose).
- Axem White: `results/male/axem-white/`; su transformación Super White está en `results/male/axem-white/super-white/`.
- Axem Red: `references/axem-red/`; su transformación Super Red está en `references/axem-red/super-red/`. Los GIF de movimiento base con aura usan el prefijo `axem-red-aura-channelling-`.
- Axem Violet: `results/female/violet/`. Los recursos se conservan y validan aunque Violet todavía no forme parte de las variantes jugables.
- Axem Pink: `references/axem-pink/`.
- Los artwork adicionales Brown y Gray están en `results/male/super-brown.png` y `results/male/super-gray.png`.

Los spritesheets de referencia se registran en `asset-standards.json`. Los GIF de efectos de combate permanecen en `art/source/combat/effects/`; los efectos genéricos de motos (disparos y motos sin piloto) están en `art/source/minigames/effects/bike/`. La animación de la moto de Orange pertenece al personaje y permanece exclusivamente en `results/male/axem-orange/axem-orange-bike.gif`.

## Minijuegos

Las animaciones de las carreras se copian desde sus fuentes versionadas hacia `public/minigames/assets/races/` durante `npm run build:haxe`. El GIF de la moto Orange se toma de `art/source/sprites/results/male/axem-orange/axem-orange-bike.gif`; las motos y los movimientos de Red se toman de `references/axem-red/`, y los efectos compartidos de moto desde `art/source/minigames/effects/bike/`.

## Validación

`npm run validate:assets` inspecciona recursivamente los PNG y GIF de Orange, White, Red, Violet y Pink, así como los spritesheets y efectos manuales. Verifica formato, dimensiones, decodificación y cuadros animados sin modificar archivos.

`npm test` y `npm run build` tampoco regeneran ni normalizan los recursos fuente. La compilación de HaxeFlixel reconstruye el bundle de los minijuegos y copia las animaciones originales; nunca convierte GIF en PNG.
