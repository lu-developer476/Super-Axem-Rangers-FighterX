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
    var fromPlayer:Bool;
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
    // Ambas motos comparten caja lógica y escala por profundidad.
    static inline var BIKE_SCALE:Float = 0.72;
    static inline var FAR_LANE_SCALE:Float = 0.56;
    static inline var MAX_LIVES:Int = 3;
    static final DISTANCES:Array<Int> = [20000, 50000];

    var player:RaceGifSprite;
    // Orange conserva siempre su GIF horizontal original al cambiar de carril.
    var opponent:RaceGifSprite;
    var opponentUp:RaceGifSprite;
    var opponentDown:RaceGifSprite;
    var opponentWhite:RaceGifSprite;
    var opponentWhiteDown:RaceGifSprite;
    var opponentSuper:RaceGifSprite;
    var opponentIsWhite:Bool = false;
    var opponentNameLabel:FlxText;
    var shootHoldMs:Float = 0;
    var shootWasPressed:Bool = false;
    var specialShotLaunched:Bool = false;
    var projectiles:Array<RaceProjectile> = [];
    var pickups:Array<RacePickup> = [];
    var lives:Int = MAX_LIVES;
    var livesLabel:FlxText;
    var playerHealth:Float = 100;
    var opponentHealth:Float = 100;
    var playerHealthFill:FlxSprite;
    var opponentHealthFill:FlxSprite;
    var collisionCooldown:Float = 0;
    var opponentShotCooldown:Float = 1.4;
    var opponentRenderX:Float = PLAYER_X;
    var opponentRenderY:Float = 0;
    var redBikeCount:Int = 0;
    var redTransformed:Bool = false;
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
    var finishDistance:Float = DISTANCES[0];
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
        progressLabel = addLabel(8, 38, 200, "0 / " + Std.int(DISTANCES[0] / 1000) + " KM", 7, FlxColor.WHITE);
        addProgressBar(8, 52, 150, FlxColor.fromRGB(255, 174, 82));
        resultLabel = addLabel(50, 118, 380, "", 12, FlxColor.YELLOW);

        player = new RaceGifSprite("/art/source/sprites/results/male/axem-orange/axem-orange-bike.gif", PLAYER_X, 0,
            BIKE_FRAME_WIDTH, BIKE_FRAME_HEIGHT, BIKE_SCALE, BIKE_SCALE, true, "player-base");
        opponent = new RaceGifSprite("/art/source/sprites/references/axem-red/axem-red-bike.gif", PLAYER_X, 0,
            BIKE_FRAME_WIDTH, BIKE_FRAME_HEIGHT, BIKE_SCALE, BIKE_SCALE, true, "opponent-base");
        opponentUp = new RaceGifSprite("/art/source/sprites/references/axem-red/axem-red-bike-up.gif", PLAYER_X, 0,
            BIKE_FRAME_WIDTH, BIKE_FRAME_HEIGHT, BIKE_SCALE, BIKE_SCALE, false, "opponent-up");
        opponentDown = new RaceGifSprite("/art/source/sprites/references/axem-red/axem-red-bike-down.gif", PLAYER_X, 0,
            BIKE_FRAME_WIDTH, BIKE_FRAME_HEIGHT, BIKE_SCALE, BIKE_SCALE, false, "opponent-down");
        opponentWhite = new RaceGifSprite("/art/source/sprites/results/male/axem-white/axem-white-bike.gif", PLAYER_X, 0,
            BIKE_FRAME_WIDTH, BIKE_FRAME_HEIGHT, BIKE_SCALE, BIKE_SCALE, false, "opponent-white");
        opponentWhiteDown = new RaceGifSprite("/art/source/sprites/results/male/axem-white/axem-white-bike-down.gif", PLAYER_X, 0,
            BIKE_FRAME_WIDTH, BIKE_FRAME_HEIGHT, BIKE_SCALE, BIKE_SCALE, false, "opponent-white-down");
        opponentSuper = new RaceGifSprite("/art/source/sprites/references/axem-red/super-red/super-red-bike.gif", PLAYER_X, 0,
            BIKE_FRAME_WIDTH, BIKE_FRAME_HEIGHT, BIKE_SCALE, BIKE_SCALE, false, "opponent-super");
        positionBikesForSelection();

        // Los GIF de carrera ya apuntan hacia la derecha. No espejar:
        // el sentido de avance de la pista es izquierda → derecha.
        player.flipX = false;
        opponent.flipX = false;
        opponentUp.flipX = false;
        opponentDown.flipX = false;

        livesLabel = addLabel(360, 38, 112, "VIDAS: " + lives, 6, FlxColor.WHITE);
        addLabel(8, 238, 92, "NARANJA", 5, FlxColor.fromRGB(255, 153, 48));
        opponentNameLabel = addLabel(250, 238, 92, "ROJO", 5, FlxColor.RED);
        var playerHealthBack = new FlxSprite(8, 248);
        playerHealthBack.makeGraphic(96, 7, FlxColor.fromRGB(35, 35, 35));
        add(playerHealthBack);
        playerHealthFill = new FlxSprite(9, 249);
        playerHealthFill.makeGraphic(94, 5, FlxColor.fromRGB(255, 137, 32));
        add(playerHealthFill);
        var opponentHealthBack = new FlxSprite(250, 248);
        opponentHealthBack.makeGraphic(96, 7, FlxColor.fromRGB(35, 35, 35));
        add(opponentHealthBack);
        opponentHealthFill = new FlxSprite(251, 249);
        opponentHealthFill.makeGraphic(94, 5, FlxColor.RED);
        add(opponentHealthFill);

        // Cada objeto tiene un comportamiento propio: vida, ralentización o daño.
        var cycles:Int = Std.int(Math.ceil(DISTANCES[1] / 34000)) + 1;
        for (cycle in 0...cycles)
        {
            var offset:Float = cycle * 34000;
            addPickup(offset + 840, "heal", 1);
            addPickup(offset + 1670, "bomb", 0);
            addPickup(offset + 2500, "slow", 1);
            addPickup(offset + 3300, "bike", 1);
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
        detail.text = "↑/↓ MAPA · C RIVAL ROJO/BLANCO · ←/→ DISTANCIA: " + Math.round(finishDistance / 1000)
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
        var pickupAsset = kind == "heal" || kind == "bike"
            ? "/art/source/minigames/effects/bike/unpiloted-bike.gif"
            : (kind == "slow" ? "/art/source/minigames/effects/bike/unpiloted-bike_x4.gif" : "/art/source/combat/pickups/bomb.png");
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
            if (FlxG.keys.justPressed.C)
            {
                opponentIsWhite = !opponentIsWhite;
                opponentNameLabel.text = opponentIsWhite ? "BLANCO" : "ROJO";
                opponentNameLabel.color = opponentIsWhite ? FlxColor.WHITE : FlxColor.RED;
                redTransformed = false;
                redBikeCount = 0;
                positionBikesForSelection();
            }

            finishDistance = DISTANCES[distanceIndex];
            if (mapChanged)
            {
                addBackground(mapAssets[mapIndex]);
                positionBikesForSelection();
            }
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

        // Todos los sistemas usan el mismo delta limitado para evitar teletransportes
        // y temporizadores que se consuman de golpe cuando el navegador pierde FPS.
        var frame = Math.min(Math.max(elapsed, 0), 0.05);
        raceTimeMs += frame * 1000;
        var accelerate = FlxG.keys.pressed.A;
        var brake = FlxG.keys.pressed.B;
        var steering = (FlxG.keys.pressed.RIGHT ? 1 : 0) - (FlxG.keys.pressed.LEFT ? 1 : 0);

        if (FlxG.keys.justPressed.UP) changeLane(-1);
        if (FlxG.keys.justPressed.DOWN) changeLane(1);
        playerLaneSwitchMs = Math.max(0, playerLaneSwitchMs - frame * 1000);
        if (playerLaneSwitchMs == 0) playerLane = playerTargetLane;

        pickupEffectMs = Math.max(0, pickupEffectMs - frame * 1000);
        if (pickupEffectMs == 0) pickupEffect = 0;
        var targetSpeed = clamp(172 + (accelerate ? 100 : 0) - (brake ? 70 : 0)
            + pickupEffect, 85, 310);
        speed += (targetSpeed - speed) * Math.min(1, frame * 3.2);
        playerOffset = clamp(playerOffset + steering * LATERAL_SPEED * frame, -150, 170);
        // El desplazamiento lateral no altera la orientación del GIF de Orange.
        player.angle = 0;
        playerDistance += speed * frame;
        opponentDistance += (196 + Math.sin(raceTimeMs / 390) * 15) * frame;
        scrollBackground(playerDistance, TRACK_SCALE);

        var playerX = clamp(PLAYER_X + playerOffset, 48, 470);
        player.x = playerX;
        var laneProgress = playerLaneSwitchMs > 0 ? 1 - playerLaneSwitchMs / LANE_SWITCH_MS : 1;
        var fromLane = playerLaneSwitchMs > 0 ? 1 - playerTargetLane : playerLane;
        var fromY = laneTopY(fromLane);
        var targetY = laneTopY(playerTargetLane);
        var laneY = fromY + (targetY - fromY) * laneProgress;

        player.x = playerX;
        player.y = laneY;
        var depthProgress = clamp((laneY - laneTopY(0)) / (laneTopY(1) - laneTopY(0)), 0, 1);
        var playerDepthScale = FAR_LANE_SCALE + (BIKE_SCALE - FAR_LANE_SCALE) * depthProgress;
        player.scaleX = playerDepthScale;
        player.scaleY = playerDepthScale;
        player.sync();

        updateShooting(frame, playerX);

        var opponentX = clamp(
            PLAYER_X + (opponentDistance - playerDistance) * TRACK_SCALE,
            48,
            470
        );
        updateOpponentLane(frame, opponentX);
        updateOpponentShooting(frame);
        updateProjectiles(frame);
        updateRacerCollisions(frame, playerX, opponentX);
        updateHealthBars();
        if (finished) return;

        updatePickups(playerX);
        if (finished) return;
        progressLabel.text = Math.round(playerDistance / 100) / 10 + " / " + Math.round(finishDistance / 1000) + " KM";
        updateProgressBar(playerDistance, finishDistance);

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
            ? "/art/source/minigames/effects/bike/bike-special-shoot.gif"
            : "/art/source/minigames/effects/bike/bike-shoot.gif";
        var scale = special ? 0.34 : 0.30;
        var startX = playerX + 42;
        var startY = player.y + 8;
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
            velocityY: 0,
            fromPlayer: true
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
            var targetX = projectile.fromPlayer ? opponentRenderX : player.x;
            var targetY = projectile.fromPlayer ? opponentRenderY : player.y;
            if (Math.abs(projectile.sprite.x - targetX) < 30
                && Math.abs(projectile.sprite.y - targetY) < 28)
            {
                if (projectile.fromPlayer)
                    opponentHealth = Math.max(0, opponentHealth - 18);
                else
                    playerHealth = Math.max(0, playerHealth - 18);
                projectile.sprite.destroy();
                projectiles.splice(index, 1);
                index--;
                continue;
            }
            projectile.sprite.sync();
            var outsideHorizontalBounds = projectile.velocityX < 0
                ? projectile.sprite.x < -50
                : projectile.sprite.x > 500;
            if (outsideHorizontalBounds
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

        var opponentY = laneTopY(opponentLane);
        var activeOpponent = opponentIsWhite ? opponentWhite : opponent;
        if (opponentLaneSwitchMs > 0)
        {
            var laneProgress = 1 - opponentLaneSwitchMs / LANE_SWITCH_MS;
            opponentY = laneTopY(opponentFromLane)
                + (laneTopY(opponentTargetLane) - laneTopY(opponentFromLane)) * laneProgress;
            activeOpponent = opponentTargetLane < opponentFromLane
                ? (opponentIsWhite ? opponentWhite : opponentUp)
                : (opponentIsWhite ? opponentWhiteDown : opponentDown);
            opponentLaneSwitchMs = Math.max(0, opponentLaneSwitchMs - frame * 1000);
            if (opponentLaneSwitchMs == 0) opponentLane = opponentTargetLane;
        }

        var depthProgress = clamp((opponentY - laneTopY(0)) / (laneTopY(1) - laneTopY(0)), 0, 1);
        var opponentDepthScale = FAR_LANE_SCALE + (BIKE_SCALE - FAR_LANE_SCALE) * depthProgress;
        opponentRenderX = opponentX;
        opponentRenderY = opponentY;
        if (redTransformed)
        {
            opponent.setVisible(false);
            opponentUp.setVisible(false);
            opponentDown.setVisible(false);
            opponentWhite.setVisible(false);
            opponentWhiteDown.setVisible(false);
            opponentSuper.setVisible(true);
            opponentSuper.x = opponentX;
            opponentSuper.y = opponentY;
            opponentSuper.scaleX = opponentDepthScale;
            opponentSuper.scaleY = opponentDepthScale;
            opponentSuper.sync();
        }
        else
        {
            opponentSuper.setVisible(false);
            opponent.setVisible(activeOpponent == opponent);
            opponentUp.setVisible(activeOpponent == opponentUp);
            opponentDown.setVisible(activeOpponent == opponentDown);
            opponentWhite.setVisible(activeOpponent == opponentWhite);
            opponentWhiteDown.setVisible(activeOpponent == opponentWhiteDown);
            activeOpponent.x = opponentX;
            activeOpponent.y = opponentY;
            activeOpponent.scaleX = opponentDepthScale;
            activeOpponent.scaleY = opponentDepthScale;
            activeOpponent.sync();
        }
    }

    function laneDepthScale(lane:Int):Float
    {
        return lane == 0 ? FAR_LANE_SCALE : BIKE_SCALE;
    }

    function laneTopY(lane:Int):Float
    {
        var map = mapAssets.length > 0 ? mapAssets[mapIndex] : "";
        return laneGroundLine("racing", map, lane) - BIKE_FRAME_HEIGHT * laneDepthScale(lane);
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
            pickup.sprite.y = laneGroundLine("racing", mapAssets[mapIndex], pickup.lane)
                - (pickup.kind == "bomb" ? 24 : 48);
            pickup.sprite.visible = pickup.active && x > -34 && x < 514;
            pickup.sprite.sync();

            var collisionWidth = pickup.kind == "bomb" ? 20 : 24;
            if (pickup.active && pickup.kind == "bike" && !opponentIsWhite
                && pickup.lane == opponentLane
                && Math.abs(pickup.distance - opponentDistance) < 2400)
            {
                pickup.active = false;
                pickup.sprite.setVisible(false);
                redBikeCount++;
                if (redBikeCount >= 5) redTransformed = true;
                continue;
            }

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

    function positionBikesForSelection():Void
    {
        player.x = PLAYER_X;
        player.y = laneTopY(0);
        opponent.x = PLAYER_X;
        opponent.y = laneTopY(1);
        opponentUp.x = PLAYER_X;
        opponentUp.y = laneTopY(1);
        opponentDown.x = PLAYER_X;
        opponentDown.y = laneTopY(1);
        opponentSuper.x = PLAYER_X;
        opponentSuper.y = laneTopY(1);
        opponentWhite.x = PLAYER_X;
        opponentWhite.y = laneTopY(1);
        opponentWhiteDown.x = PLAYER_X;
        opponentWhiteDown.y = laneTopY(1);
        player.sync();
        opponent.sync();
        opponentUp.sync();
        opponentDown.sync();
        opponentWhite.sync();
        opponentWhiteDown.sync();
        opponentSuper.sync();
    }

    function updateOpponentShooting(elapsed:Float):Void
    {
        opponentShotCooldown -= elapsed;
        if (opponentShotCooldown > 0) return;
        opponentShotCooldown = 1.8 + Math.abs(Math.sin(raceTimeMs / 510)) * 1.1;
        var shot = new RaceGifSprite(
            "/art/source/minigames/effects/bike/bike-shoot.gif",
            opponentRenderX - 42,
            opponentRenderY + 8,
            150,
            100,
            0.30,
            0.30,
            true,
            "opponent-projectile"
        );
        projectiles.push({ sprite: shot, velocityX: -400, velocityY: 0, fromPlayer: false });
    }

    function updateRacerCollisions(elapsed:Float, playerX:Float, opponentX:Float):Void
    {
        collisionCooldown = Math.max(0, collisionCooldown - elapsed);
        if (collisionCooldown > 0) return;
        if (playerLane == opponentLane && Math.abs(playerX - opponentX) < 34)
        {
            playerHealth = Math.max(0, playerHealth - 12);
            opponentHealth = Math.max(0, opponentHealth - 12);
            collisionCooldown = 0.8;
        }
    }

    function updateHealthBars():Void
    {
        playerHealthFill.scale.x = Math.max(0.01, playerHealth / 100);
        playerHealthFill.updateHitbox();
        opponentHealthFill.scale.x = Math.max(0.01, opponentHealth / 100);
        opponentHealthFill.updateHitbox();
        if (playerHealth <= 0 || opponentHealth <= 0)
        {
            finished = true;
            playerWon = playerHealth > opponentHealth;
            showResult();
        }
    }

    function showResult():Void
    {
        for (projectile in projectiles) projectile.sprite.destroy();
        projectiles = [];
        for (pickup in pickups) pickup.sprite.setVisible(false);
        if (lives <= 0)
        {
            status.text = "¡TE QUEDASTE SIN VIDAS!";
            detail.text = "R PARA REPETIR · ENTER / ESC PARA VOLVER AL MENÚ";
            resultLabel.text = "UNA BOMBA TE DEJÓ FUERA";
            return;
        }
        var rivalName = opponentIsWhite ? "AXEM WHITE" : (redTransformed ? "SÚPER RED" : "AXEM RED");
        status.text = playerWon ? "¡GANASTE LA CARRERA!" : "¡GANA " + rivalName + "!";
        detail.text = "R PARA REPETIR · ENTER / ESC PARA VOLVER AL MENÚ";
        resultLabel.text = playerWon ? "1.º · AXEM NARANJA" : "INTENTÁ OTRA VEZ";
    }
}
