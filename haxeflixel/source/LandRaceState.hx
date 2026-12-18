package;

import flixel.FlxG;
import flixel.FlxSprite;
import flixel.text.FlxText;
import flixel.util.FlxColor;
import openfl.utils.Assets;

typedef RaceBombPickup = {
    var distance:Float;
    var sprite:RaceGifSprite;
    var active:Bool;
};

class LandRaceState extends RaceBaseState
{
    static final DISTANCES:Array<Int> = [20000, 50000];
    static inline var MAX_STAMINA:Float = 100;
    static inline var MAX_LIVES:Int = 3;
    static inline var BOMB_SPACING:Float = 5000;
    static inline var PLAYER_START_X:Float = RaceBaseState.START_LINE_X;
    // Escalas de profundidad; el suelo se calcula según el mapa activo.
    static inline var FAR_RUNNER_SCALE:Float = 0.48;
    static inline var NEAR_RUNNER_SCALE:Float = 0.58;
    static inline var TRACK_SCALE:Float = 0.14;

    var playerModes:Map<String, RaceGifSprite>;
    var rivalModes:Map<String, RaceGifSprite>;
    var mapAssets:Array<String> = [];
    var mapIndex:Int = 0;
    var finishDistance:Float = DISTANCES[0];
    var distanceIndex:Int = 0;
    var playerDistance:Float = 0;
    var rivalDistance:Float = 0;
    var stamina:Float = MAX_STAMINA;
    var lives:Int = MAX_LIVES;
    var livesLabel:FlxText;
    var bombs:Array<RaceBombPickup> = [];
    var countdown:Float = 3;
    var started:Bool = false;
    var finished:Bool = false;
    var staminaFill:FlxSprite;
    var progressLabel:FlxText;
    var resultLabel:FlxText;
    var playerActionMode:String = "";
    var playerActionMs:Float = 0;
    var playerActionDurationMs:Float = 0;
    var playerFacing:Int = 1;
    var playerPositionX:Float = PLAYER_START_X;
    var rivalAnimationPhase:Float = 0;

    override public function create():Void
    {
        super.create();
        mapAssets = discoverMapAssets("terrestrial");
        notifyMinigameReady("land", mapAssets.length);
        if (mapAssets.length > 0) addBackground(mapAssets[mapIndex]);
        FlxG.sound.playMusic(Assets.getMusic("assets/audio/land-race.wav"));
        addHeader("CARRERA TERRESTRE", "→ AVANZAR · ← RETROCEDER · ↑ SALTAR · ↓ RODAR · D DASH (CONSUME RESISTENCIA) · P PAUSA · ESC MENÚ");
        updateSelectionLabels();
        playerModes = createRunnerModes(true, PLAYER_START_X, runnerTopY(0));
        rivalModes = createRunnerModes(false, PLAYER_START_X, runnerTopY(1));
        progressLabel = addLabel(8, 38, 200, "0 / " + Std.int(DISTANCES[0] / 1000) + " KM", 7, FlxColor.WHITE);
        addProgressBar(8, 52, 150, FlxColor.fromRGB(77, 214, 235));
        livesLabel = addLabel(360, 38, 112, "VIDAS: " + lives, 6, FlxColor.WHITE);
        addLabel(12, 244, 88, "RESISTENCIA", 6, FlxColor.CYAN);
        var staminaBack = new FlxSprite(16, 258);
        staminaBack.makeGraphic(96, 5, FlxColor.fromRGB(20, 35, 48));
        add(staminaBack);
        staminaFill = new FlxSprite(18, 259);
        staminaFill.makeGraphic(92, 3, FlxColor.CYAN);
        add(staminaFill);
        resultLabel = addLabel(48, 118, 384, "", 12, FlxColor.YELLOW);

        var bombCount:Int = Std.int(Math.ceil(DISTANCES[1] / BOMB_SPACING)) + 1;
        for (index in 0...bombCount)
            addBomb(1100 + index * BOMB_SPACING);
    }

    function addBomb(distance:Float):Void
    {
        var sprite = new RaceGifSprite(
            "/art/source/combat/pickups/bomb.png",
            0,
            0,
            32,
            32,
            0.64,
            0.64,
            false,
            "land-bomb-" + Std.string(bombs.length)
        );
        bombs.push({
            distance: distance,
            sprite: sprite,
            active: distance < finishDistance - 80
        });
    }

    function updateBombs(playerX:Float):Void
    {
        for (bomb in bombs)
        {
            var x = PLAYER_START_X + (bomb.distance - playerDistance) * TRACK_SCALE;
            bomb.sprite.x = x;
            bomb.sprite.y = laneGroundLine("terrestrial", mapAssets[mapIndex], 0) - 21;
            bomb.sprite.visible = bomb.active && x > -34 && x < 514;
            bomb.sprite.sync();

            if (bomb.active && Math.abs(x - playerX) < 22)
            {
                bomb.active = false;
                bomb.sprite.setVisible(false);
                // Saltar o rodar permite atravesar una bomba sin perder una vida.
                if (playerActionMs > 0) continue;
                lives = Std.int(Math.max(0, lives - 1));
                livesLabel.text = "VIDAS: " + lives;
                if (lives <= 0)
                {
                    finished = true;
                    status.text = "¡TE QUEDASTE SIN VIDAS!";
                    detail.text = "R PARA REPETIR · ENTER / ESC PARA VOLVER AL MENÚ";
                    resultLabel.text = "UNA BOMBA TE DEJÓ FUERA";
                    return;
                }
            }
        }
    }

    function updateSelectionLabels():Void
    {
        if (mapAssets.length == 0)
        {
            status.text = "SIN MAPAS EN MINIGAMES/TERRESTRIAL";
            detail.text = "AGREGÁ UNA IMAGEN A LA CARPETA PARA HABILITAR ESCENARIOS";
            return;
        }

        var mapName = displayMapName(mapAssets[mapIndex], "terrestrial");
        status.text = "MAPA: " + mapName + " (" + (mapIndex + 1) + "/" + mapAssets.length + ")";
        detail.text = "↑/↓ MAPA · ←/→ DISTANCIA: " + Math.round(finishDistance / 1000)
            + " KM · ENTER COMENZAR";
    }

    function createRunnerModes(isPlayer:Bool, x:Float, y:Float):Map<String, RaceGifSprite>
    {
        var prefix = isPlayer ? "axem-orange-" : "axem-red-aura-channelling-";
        var actions = isPlayer
            ? ["idle", "run", "dash", "jump"]
            : ["idle", "run", "dash", "jump"];
        var result = new Map<String, RaceGifSprite>();
        var scale = runnerDepthScale(isPlayer ? 0 : 1);
        for (action in actions)
        {
            var assetPath = isPlayer
                ? "/art/source/sprites/results/male/axem-orange/" + prefix + action + ".gif"
                : "/art/source/sprites/references/axem-red/" + prefix + action + ".gif";
            var sprite = new RaceGifSprite(
                assetPath,
                x,
                y,
                150,
                100,
                scale,
                scale,
                action == "idle",
                "runner-" + (isPlayer ? "player-" : "rival-") + action
            );
            result.set(action, sprite);
        }
        return result;
    }

    function runnerDepthScale(lane:Int):Float
    {
        return lane == 0 ? FAR_RUNNER_SCALE : NEAR_RUNNER_SCALE;
    }

    function runnerTopY(lane:Int):Float
    {
        var map = mapAssets.length > 0 ? mapAssets[mapIndex] : "";
        return laneGroundLine("terrestrial", map, lane) - 100 * runnerDepthScale(lane);
    }

    function resolvePlayerMode(requestedMode:String):String
    {
        if (playerModes.exists(requestedMode)) return requestedMode;
        // Orange no tiene un GIF de caminata separado: se reutiliza su GIF de carrera.
        if ((requestedMode == "walk" || requestedMode == "jump") && playerModes.exists("run"))
            return "run";
        if (requestedMode == "roll" && playerModes.exists("dash"))
            return "dash";
        return "idle";
    }

    function beginPlayerAction(mode:String):Void
    {
        var assetMode = mode;
        if (!playerModes.exists(assetMode))
            assetMode = mode == "roll" ? "dash" : "run";

        var sprite = playerModes.get(assetMode);
        if (sprite == null) return;
        sprite.restart();
        playerActionMode = mode;
        // El salto y la rodada usan una ventana visual breve; no requieren
        // hojas de sprites adicionales ni agregan dependencias al build.
        playerActionDurationMs = mode == "jump" ? 620 : 520;
        playerActionMs = playerActionDurationMs;
    }

    function syncRunnerModes(
        modes:Map<String, RaceGifSprite>,
        activeMode:String,
        x:Float,
        y:Float,
        visualAction:String = "",
        facing:Int = 1,
        nativeFacing:Int = 1
    ):Void
    {
        for (mode in modes.keys())
        {
            var sprite = modes.get(mode);
            if (sprite == null) continue;
            var isActive = mode == activeMode;
            sprite.setVisible(isActive);
            sprite.x = x;
            sprite.y = y;
            sprite.shadowOffsetY = 0;
            sprite.angle = 0;
            sprite.flipX = facing != nativeFacing;

            if (isActive && visualAction == "jump" && playerActionDurationMs > 0)
            {
                var progress = Math.max(0, Math.min(1, 1 - playerActionMs / playerActionDurationMs));
                var lift = Math.sin(progress * Math.PI) * 24;
                sprite.y = y - lift;
                sprite.shadowOffsetY = -lift;
            }
            else if (isActive && visualAction == "roll")
            {
                sprite.y = y + 8;
                sprite.shadowOffsetY = 8;
            }
            // ↓ activa el dash/rodada, pero el GIF conserva su orientación nativa.
            sprite.sync();
        }
    }

    override public function update(elapsed:Float):Void
    {
        super.update(elapsed);
        if (commonInput()) return;
        if (!started)
        {
            var mapChanged = false;
            if (mapAssets.length > 0 && FlxG.keys.justPressed.UP)
            {
                mapIndex = (mapIndex + mapAssets.length - 1) % mapAssets.length;
                mapChanged = true;
            }
            else if (mapAssets.length > 0 && FlxG.keys.justPressed.DOWN)
            {
                mapIndex = (mapIndex + 1) % mapAssets.length;
                mapChanged = true;
            }

            if (FlxG.keys.justPressed.LEFT || FlxG.keys.justPressed.RIGHT)
                distanceIndex = 1 - distanceIndex;

            finishDistance = DISTANCES[distanceIndex];
            if (mapChanged) addBackground(mapAssets[mapIndex]);
            for (bomb in bombs) bomb.active = bomb.distance < finishDistance - 80;
            updateSelectionLabels();

            if (FlxG.keys.justPressed.ENTER && mapAssets.length > 0)
            {
                started = true;
                notifyMinigameStarted("land");
                countdown = 3;
                status.text = "3";
                detail.text = "PREPARADOS...";
            }
            return;
        }
        if (finished)
        {
            if (FlxG.keys.justPressed.R) FlxG.resetState();
            if (FlxG.keys.justPressed.ENTER) exitToMenu();
            return;
        }
        if (countdown > 0)
        {
            countdown = Math.max(0, countdown - elapsed);
            status.text = countdown > 0 ? Std.string(Math.ceil(countdown)) : "¡YA!";
            return;
        }

        // Limita los pasos de simulación para evitar saltos grandes tras caídas de FPS.
        var frame = Math.min(Math.max(elapsed, 0), 0.05);
        var run = FlxG.keys.pressed.RIGHT;
        var retreat = FlxG.keys.pressed.LEFT && !run;
        var dash = FlxG.keys.pressed.D && stamina > 0;
        if (run) playerFacing = 1;
        else if (retreat) playerFacing = -1;
        // Movimiento horizontal independiente de salto y dash.
        if (run) playerPositionX += 115 * frame;
        if (retreat) playerPositionX -= 115 * frame;
        playerPositionX = clamp(playerPositionX, 38, 432);
        var playerSpeed:Float;

        if (dash)
        {
            playerSpeed = 248;
            stamina = Math.max(0, stamina - 42 * frame);
        }
        else if (retreat)
        {
            playerSpeed = 88;
            stamina = Math.min(MAX_STAMINA, stamina + 21 * frame);
        }
        else if (run)
        {
            playerSpeed = 190;
            stamina = Math.min(MAX_STAMINA, stamina + 12 * frame);
        }
        else
        {
            playerSpeed = 143;
            stamina = Math.min(MAX_STAMINA, stamina + 21 * frame);
        }

        var rivalSpeed = 164 + Math.sin(playerDistance / 510) * 5;
        playerDistance = Math.min(finishDistance, playerDistance + playerSpeed * frame);
        rivalDistance = Math.min(finishDistance, rivalDistance + rivalSpeed * frame);
        scrollBackground(playerDistance, 0.14);
        var playerMode = dash ? "dash" : (run && !retreat ? "run" : "walk");

        // Las acciones verticales funcionan también al retroceder o hacer dash.
        if (playerActionMs <= 0)
        {
            if (FlxG.keys.justPressed.UP)
                beginPlayerAction("jump");
            else if (FlxG.keys.justPressed.DOWN)
                beginPlayerAction("roll");
        }
        if (playerActionMs > 0)
        {
            playerActionMs = Math.max(0, playerActionMs - frame * 1000);
            if (playerActionMs > 0) playerMode = playerActionMode;
            else
            {
                playerActionMode = "";
                playerActionDurationMs = 0;
            }
        }
        playerMode = resolvePlayerMode(playerMode);

        var playerX = clamp(playerPositionX + Math.sin(playerDistance / 20) * 2, 38, 432);
        var rivalX = clamp(
            PLAYER_START_X
                + (rivalDistance - playerDistance) * TRACK_SCALE
                + Math.sin(rivalDistance / 20) * 2,
            48,
            432
        );
        syncRunnerModes(playerModes, playerMode, playerX, runnerTopY(0), playerActionMode, playerFacing, 1);
        rivalAnimationPhase = (rivalAnimationPhase + frame) % 6.0;
        var rivalMode = rivalAnimationPhase < 4.2 ? "run"
            : (rivalAnimationPhase < 4.7 ? "idle"
            : (rivalAnimationPhase < 5.5 ? "dash" : "jump"));
        syncRunnerModes(rivalModes, rivalMode, rivalX, runnerTopY(1), "", 1, 1);
        updateBombs(playerX);
        if (finished) return;
        staminaFill.scale.x = Math.max(0.01, stamina / MAX_STAMINA);
        staminaFill.updateHitbox();
        progressLabel.text = Math.round(playerDistance / 100) / 10 + " / " + Math.round(finishDistance / 1000) + " KM";
        updateProgressBar(playerDistance, finishDistance);

        if (playerDistance >= finishDistance || rivalDistance >= finishDistance)
        {
            finished = true;
            var won = playerDistance >= rivalDistance;
            status.text = won ? "¡J1 GANA LA CARRERA!" : "¡GANA AXEM RED!";
            detail.text = "R PARA REPETIR · ENTER / ESC PARA VOLVER AL MENÚ";
            resultLabel.text = won ? "LLEGASTE PRIMERO" : "EL RIVAL CRUZÓ ANTES";
        }
    }
}
