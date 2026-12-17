package;

import flixel.FlxG;
import flixel.FlxSprite;
import flixel.text.FlxText;
import flixel.util.FlxColor;
import openfl.utils.Assets;

typedef RacePickup = {
    var distance:Float;
    var lane:Int;
    var kind:String;
    var sprite:RaceGifSprite;
    var active:Bool;
}

typedef RaceProjectile = {
    var sprite:RaceGifSprite;
    var velocityX:Float;
    var velocityY:Float;
}

class AxemRaceState extends RaceBaseState
{
    // La salida del jugador queda en el tercio izquierdo de la pista.
    static inline var PLAYER_X:Float = RaceBaseState.START_LINE_X;
    static inline var TRACK_SCALE:Float = 0.14;
    static inline var PLAYER_BASE_SPEED:Float = 172;
    static inline var LATERAL_SPEED:Float = 280;
    static inline var LANE_SWITCH_MS:Float = 380;
    static inline var BIKE_FRAME_WIDTH:Float = 150;
    static inline var BIKE_FRAME_HEIGHT:Float = 100;
    // El GIF fuente de Orange es 1620×784 (4×); se representa con proporción 405×196.
    static inline var ORANGE_BIKE_FRAME_WIDTH:Float = 405;
    static inline var ORANGE_BIKE_FRAME_HEIGHT:Float = 196;
    static inline var BIKE_SCALE:Float = 0.56;
    static inline var FAR_LANE_SCALE:Float = 0.46;
    static inline var MAX_LIVES:Int = 3;
    static final DISTANCES:Array<Int> = [750000, 2500000];
    static final LANE_Y:Array<Float> = [173, 233];

    var player:RaceGifSprite;
    // Orange conserva siempre su GIF horizontal original al cambiar de carril.
    var opponent:RaceGifSprite;
    var opponentUp:RaceGifSprite;
    var opponentDown:RaceGifSprite;
    var shootHoldMs:Float = 0;
    var shootWasPressed:Bool = false;
    var specialShotLaunched:Bool = false;
    var projectiles:Array<RaceProjectile> = [];
    var pickups:Array<RacePickup> = [];
    var lives:Int = MAX_LIVES;
    var livesLabel:FlxText;
    var mapAssets:Array<String> = [];
    var mapIndex:Int = 0;
    var playerDistance:Float = 0;
    var opponentDistance:Float = 0;
    var raceTimeMs:Float = 0;
    var playerLane:Int = 0;
    var playerTargetLane:Int = 0;
    var playerLaneSwitchMs:Float = 0;
    var opponentLane:Int = 1;
    var opponentFromLane:Int = 1;
    var opponentTargetLane:Int = 1;
    var opponentLaneSwitchMs:Float = 0;
    var opponentLaneTimer:Float = 2200;
    var playerOffset:Float = 0;
    var distanceIndex:Int = 0;
    var finishDistance:Float = 750000;
    var countdown:Float = 3;
    var speed:Float = PLAYER_BASE_SPEED;
    var pickupEffect:Float = 0;
    var pickupEffectMs:Float = 0;
    var started:Bool = false;
    var finished:Bool = false;
    var playerWon:Bool = false;
    var progressLabel:FlxText;
    var resultLabel:FlxText;

    override public function create():Void
    {
        super.create();
        mapAssets = discoverMapAssets("racing");
        notifyMinigameReady("axem", mapAssets.length);
        if (mapAssets.length > 0) addBackground(mapAssets[mapIndex]);
        FlxG.sound.playMusic(Assets.getMusic("assets/audio/axem-race.wav"));
        addHeader("CARRERA AXEM", "A ACELERAR · B FRENAR · S DISPARAR / MANTENER S: ESPECIAL · ↑ SUBIR / ↓ BAJAR · ←/→ DESPLAZAMIENTO LATERAL · P PAUSA · ESC MENÚ");
        updateSelectionLabels();
        progressLabel = addLabel(8, 38, 200, "0 / 750 KM", 7, FlxColor.WHITE);
        resultLabel = addLabel(50, 118, 380, "", 12, FlxColor.YELLOW);

        // Todos los carriles y variantes usan exactamente la misma caja y escala.
        // Escala por altura para igualar la dimensión vertical de la moto rival
        // sin deformar la proporción nativa del GIF de Orange.
        var orangeBikeScale = BIKE_SCALE * BIKE_FRAME_HEIGHT / ORANGE_BIKE_FRAME_HEIGHT;
        player = new RaceGifSprite("assets/races/axem-orange-bike.gif", PLAYER_X, LANE_Y[0],
            ORANGE_BIKE_FRAME_WIDTH, ORANGE_BIKE_FRAME_HEIGHT,
            orangeBikeScale, orangeBikeScale, true, "player-base");
        opponent = new RaceGifSprite("assets/races/axem-red-bike.gif", PLAYER_X, LANE_Y[1],
            BIKE_FRAME_WIDTH, BIKE_FRAME_HEIGHT, BIKE_SCALE, BIKE_SCALE, true, "opponent-base");
        opponentUp = new RaceGifSprite("assets/races/axem-red-bike-up.gif", PLAYER_X, LANE_Y[1],
            BIKE_FRAME_WIDTH, BIKE_FRAME_HEIGHT, BIKE_SCALE, BIKE_SCALE, false, "opponent-up");
        opponentDown = new RaceGifSprite("assets/races/axem-red-bike-down.gif", PLAYER_X, LANE_Y[1],
            BIKE_FRAME_WIDTH, BIKE_FRAME_HEIGHT, BIKE_SCALE, BIKE_SCALE, false, "opponent-down");

        // Los GIF de carrera ya apuntan hacia la derecha. No espejar:
        // el sentido de avance de la pista es izquierda → derecha.
        player.flipX = false;
        opponent.flipX = false;
        opponentUp.flipX = false;
        opponentDown.flipX = false;

        livesLabel = addLabel(360, 38, 112, "VIDAS: " + lives, 6, FlxColor.WHITE);

        // Cada objeto tiene un comportamiento propio: vida, ralentización o daño.
        var cycles:Int = Std.int(Math.ceil(2500000 / 34000)) + 1;
        for (cycle in 0...cycles)
        {
            var offset:Float = cycle * 34000;
            addPickup(offset + 840, "heal", 1);
            addPickup(offset + 1670, "bomb", 0);
            addPickup(offset + 2500, "slow", 1);
        }
    }

    function updateSelectionLabels():Void
    {
        if (mapAssets.length == 0)
        {
            status.text = "SIN MAPAS EN MINIGAMES/RACING";
            detail.text = "AGREGÁ UNA IMAGEN A LA CARPETA PARA HABILITAR ESCENARIOS";
            return;
        }

        var mapName = displayMapName(mapAssets[mapIndex], "racing");
        status.text = "MAPA: " + mapName + " (" + (mapIndex + 1) + "/" + mapAssets.length + ")";
        detail.text = "↑/↓ MAPA · ←/→ DISTANCIA: " + Math.round(finishDistance / 1000)
            + " KM · ENTER COMENZAR";
    }

    function loadStaticSprite(assetPath:String, x:Float, y:Float):FlxSprite
    {
        var sprite = new FlxSprite(x, y);
        sprite.loadGraphic(Assets.getBitmapData(assetPath));
        sprite.antialiasing = false;
        add(sprite);
        return sprite;
    }

    function addPickup(distance:Float, kind:String, lane:Int):Void
    {
        var isBomb = kind == "bomb";
        var pickupAsset = kind == "heal"
            ? "assets/races/unpiloted-bike.gif"
            : (kind == "slow" ? "assets/races/unpiloted-bike_x4.gif" : "assets/races/bomb.png");
        var pickup = new RaceGifSprite(
            pickupAsset,
            0,
            0,
            isBomb ? 32 : 150,
            isBomb ? 32 : 100,
            isBomb ? 0.64 : 0.24,
            isBomb ? 0.64 : 0.24,
            false,
            "race-pickup-" + Std.string(pickups.length)
        );
        pickup.visible = false;
        pickups.push({
            distance: distance,
            lane: lane,
            kind: kind,
            sprite: pickup,
            active: distance < finishDistance - 80
        });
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
            for (pickup in pickups) pickup.active = pickup.distance < finishDistance - 80;
            updateSelectionLabels();

            if (FlxG.keys.justPressed.ENTER && mapAssets.length > 0)
            {
                started = true;
                notifyMinigameStarted("axem");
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

        raceTimeMs += elapsed * 1000;
        var frame = Math.min(elapsed, 0.05);
        var accelerate = FlxG.keys.pressed.A;
        var brake = FlxG.keys.pressed.B;
        var steering = (FlxG.keys.pressed.RIGHT ? 1 : 0) - (FlxG.keys.pressed.LEFT ? 1 : 0);

        if (FlxG.keys.justPressed.UP) changeLane(-1);
        if (FlxG.keys.justPressed.DOWN) changeLane(1);
        playerLaneSwitchMs = Math.max(0, playerLaneSwitchMs - elapsed * 1000);
        if (playerLaneSwitchMs == 0) playerLane = playerTargetLane;

        pickupEffectMs = Math.max(0, pickupEffectMs - elapsed * 1000);
        if (pickupEffectMs == 0) pickupEffect = 0;
        var targetSpeed = clamp(172 + (accelerate ? 100 : 0) - (brake ? 70 : 0)
            + pickupEffect, 85, 310);
        speed += (targetSpeed - speed) * Math.min(1, frame * 3.2);
        playerOffset = clamp(playerOffset + steering * LATERAL_SPEED * elapsed, -78, 78);
        // El desplazamiento lateral no altera la orientación del GIF de Orange.
        player.angle = 0;
        playerDistance += speed * frame;
        opponentDistance += (196 + Math.sin(raceTimeMs / 390) * 15) * frame;
        scrollBackground(playerDistance, TRACK_SCALE);

        var playerX = clamp(PLAYER_X + playerOffset, 48, 432);
        player.x = playerX;
        var laneProgress = playerLaneSwitchMs > 0 ? 1 - playerLaneSwitchMs / LANE_SWITCH_MS : 1;
        var fromLane = playerLaneSwitchMs > 0 ? 1 - playerTargetLane : playerLane;
        var laneY = LANE_Y[fromLane] + (LANE_Y[playerTargetLane] - LANE_Y[fromLane]) * laneProgress;

        player.x = playerX;
        player.y = laneY;
        var playerDepthScale = laneDepthScale(laneY) * BIKE_FRAME_HEIGHT / ORANGE_BIKE_FRAME_HEIGHT;
        player.scaleX = playerDepthScale;
        player.scaleY = playerDepthScale;
        player.sync();

        updateShooting(elapsed, playerX);
        updateProjectiles(frame);

        var opponentX = clamp(
            PLAYER_X + (opponentDistance - playerDistance) * TRACK_SCALE,
            48,
            432
        );
        updateOpponentLane(frame, opponentX);

        updatePickups(playerX);
        if (finished) return;
        progressLabel.text = Math.round(playerDistance / 100) / 10 + " / " + Math.round(finishDistance / 1000) + " KM";

        if (playerDistance >= finishDistance || opponentDistance >= finishDistance)
        {
            finished = true;
            playerWon = playerDistance >= opponentDistance;
            showResult();
        }
    }

    function updateShooting(elapsed:Float, playerX:Float):Void
    {
        var pressed = FlxG.keys.pressed.S;
        if (pressed)
        {
            if (!shootWasPressed)
            {
                shootWasPressed = true;
                shootHoldMs = 0;
                specialShotLaunched = false;
            }
            shootHoldMs += elapsed * 1000;
            if (shootHoldMs >= 180 && !specialShotLaunched)
            {
                launchProjectile(true, playerX);
                specialShotLaunched = true;
            }
            return;
        }

        if (shootWasPressed)
        {
            if (!specialShotLaunched) launchProjectile(false, playerX);
            shootHoldMs = 0;
            shootWasPressed = false;
            specialShotLaunched = false;
        }
    }

    function launchProjectile(special:Bool, playerX:Float):Void
    {
        var source = special
            ? "assets/races/bike-special-shoot.gif"
            : "assets/races/bike-shoot.gif";
        var scale = special ? 0.34 : 0.30;
        var startX = playerX + 42;
        var startY = player.y + 8;
        var targetY = LANE_Y[opponentLane] + 8;
        var flightSeconds = 0.58;
        var projectile = new RaceGifSprite(
            source,
            startX,
            startY,
            150,
            100,
            scale,
            scale,
            true,
            special ? "special-projectile" : "projectile"
        );
        projectiles.push({
            sprite: projectile,
            velocityX: 400,
            velocityY: (targetY - startY) / flightSeconds
        });
    }

    function updateProjectiles(elapsed:Float):Void
    {
        var index = projectiles.length - 1;
        while (index >= 0)
        {
            var projectile = projectiles[index];
            projectile.sprite.x += projectile.velocityX * elapsed;
            projectile.sprite.y += projectile.velocityY * elapsed;
            projectile.sprite.sync();
            if (projectile.sprite.x > 500
                || projectile.sprite.y < -40
                || projectile.sprite.y > 310)
            {
                projectile.sprite.destroy();
                projectiles.splice(index, 1);
            }
            index--;
        }
    }

    function updateOpponentLane(frame:Float, opponentX:Float):Void
    {
        if (opponentLaneSwitchMs <= 0)
        {
            opponentLaneTimer -= frame * 1000;
            if (opponentLaneTimer <= 0)
            {
                opponentFromLane = opponentLane;
                opponentTargetLane = 1 - opponentLane;
                opponentLaneSwitchMs = LANE_SWITCH_MS;
                opponentLaneTimer = 2700 + Math.abs(Math.sin(raceTimeMs / 730)) * 1300;
            }
        }

        var opponentY = LANE_Y[opponentLane];
        var activeOpponent = opponent;
        if (opponentLaneSwitchMs > 0)
        {
            var laneProgress = 1 - opponentLaneSwitchMs / LANE_SWITCH_MS;
            opponentY = LANE_Y[opponentFromLane]
                + (LANE_Y[opponentTargetLane] - LANE_Y[opponentFromLane]) * laneProgress;
            activeOpponent = opponentTargetLane < opponentFromLane ? opponentUp : opponentDown;
            opponentLaneSwitchMs = Math.max(0, opponentLaneSwitchMs - frame * 1000);
            if (opponentLaneSwitchMs == 0) opponentLane = opponentTargetLane;
        }

        opponent.setVisible(activeOpponent == opponent);
        opponentUp.setVisible(activeOpponent == opponentUp);
        opponentDown.setVisible(activeOpponent == opponentDown);
        activeOpponent.x = opponentX;
        activeOpponent.y = opponentY;
        var opponentDepthScale = laneDepthScale(opponentY);
        activeOpponent.scaleX = opponentDepthScale;
        activeOpponent.scaleY = opponentDepthScale;
        activeOpponent.sync();
    }

    function laneDepthScale(laneY:Float):Float
    {
        var progress = clamp((laneY - LANE_Y[0]) / (LANE_Y[1] - LANE_Y[0]), 0, 1);
        return FAR_LANE_SCALE + (BIKE_SCALE - FAR_LANE_SCALE) * progress;
    }

    function changeLane(direction:Int):Void
    {
        if (playerLaneSwitchMs > 0) return;
        playerTargetLane = Std.int(clamp(playerLane + direction, 0, 1));
        if (playerTargetLane != playerLane) playerLaneSwitchMs = LANE_SWITCH_MS;
    }

    function updatePickups(playerX:Float):Void
    {
        for (pickup in pickups)
        {
            var x = PLAYER_X + (pickup.distance - playerDistance) * TRACK_SCALE;
            pickup.sprite.x = x;
            pickup.sprite.y = pickup.kind == "bomb"
                ? LANE_Y[pickup.lane] + 3
                : LANE_Y[pickup.lane] - 12;
            pickup.sprite.visible = pickup.active && x > -34 && x < 514;
            pickup.sprite.sync();

            var collisionWidth = pickup.kind == "bomb" ? 20 : 24;
            if (pickup.active && pickup.lane == playerLane && Math.abs(x - playerX) < collisionWidth)
            {
                pickup.active = false;
                pickup.sprite.setVisible(false);
                switch (pickup.kind)
                {
                    case "heal":
                        lives = Std.int(Math.min(MAX_LIVES, lives + 1));
                    case "slow":
                        pickupEffect = -75;
                        pickupEffectMs = 1900;
                    case "bomb":
                        lives = Std.int(Math.max(0, lives - 1));
                    default:
                }
                livesLabel.text = "VIDAS: " + lives;
                if (lives <= 0)
                {
                    finished = true;
                    playerWon = false;
                    showResult();
                    return;
                }
            }
        }
    }

    function showResult():Void
    {
        for (projectile in projectiles) projectile.sprite.destroy();
        projectiles = [];
        if (lives <= 0)
        {
            status.text = "¡TE QUEDASTE SIN VIDAS!";
            detail.text = "R PARA REPETIR · ENTER / ESC PARA VOLVER AL MENÚ";
            resultLabel.text = "UNA BOMBA TE DEJÓ FUERA";
            return;
        }
        status.text = playerWon ? "¡GANASTE LA CARRERA!" : "¡GANA AXEM RED!";
        detail.text = "R PARA REPETIR · ENTER / ESC PARA VOLVER AL MENÚ";
        resultLabel.text = playerWon ? "1.º · AXEM NARANJA" : "INTENTÁ OTRA VEZ";
    }
}
