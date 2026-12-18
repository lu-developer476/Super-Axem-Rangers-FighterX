package;

import flixel.FlxG;
import flixel.FlxState;
import flixel.FlxSprite;
import flixel.text.FlxText;
import flixel.util.FlxColor;
import openfl.utils.Assets;
#if html5
import js.Browser;
#end

class RaceBaseState extends FlxState
{
    public static inline var START_LINE_X:Float = 72;

    public var paused:Bool = false;
    public var status:FlxText;
    public var detail:FlxText;
    var controlsHint:String = "";
    var backgroundA:FlxSprite;
    var backgroundB:FlxSprite;
    var backgroundWidth:Float = 480;
    var backgroundAssetPath:String = "";
    var backgroundCategory:String = "";
    var laneMarkerOffset:Float = 0;
    var laneMarkers:Array<FlxSprite> = [];
    var laneRails:Array<FlxSprite> = [];
    var progressBarTrack:FlxSprite = null;
    var progressBarFill:FlxSprite = null;

    override public function create():Void
    {
        super.create();
        RaceGifSprite.resetLayer();
        FlxG.mouse.visible = false;
    }

    /** Devuelve todos los mapas embebidos de una modalidad, ordenados por ruta. */
    public function discoverMapAssets(category:String):Array<String>
    {
        var prefix = "assets/maps/minigames/" + category + "/";
        var images = Assets.list().filter(function(assetPath:String):Bool
        {
            var normalized = assetPath.toLowerCase();
            return StringTools.startsWith(normalized, prefix)
                && (StringTools.endsWith(normalized, ".png")
                    || StringTools.endsWith(normalized, ".webp")
                    || StringTools.endsWith(normalized, ".jpg")
                    || StringTools.endsWith(normalized, ".jpeg"));
        });
        images.sort(function(left:String, right:String):Int
        {
            return Reflect.compare(left.toLowerCase(), right.toLowerCase());
        });
        return images;
    }

    /** Convierte la ruta relativa del mapa en un rótulo para la pantalla de selección. */
    /** Línea de suelo por carril, ajustada al límite pared/piso del mapa activo. */
    public function laneGroundLine(category:String, assetPath:String, lane:Int):Float
    {
        var map = assetPath.toLowerCase();
        if (category == "racing")
        {
            if (map.indexOf("castle") >= 0) return lane == 0 ? 207 : 244;
            return lane == 0 ? 194 : 238;
        }
        if (map.indexOf("subway") >= 0) return lane == 0 ? 178 : 214;
        return lane == 0 ? 215 : 246;
    }

    public function displayMapName(assetPath:String, category:String):String
    {
        var prefix = "assets/maps/minigames/" + category + "/";
        var label = StringTools.startsWith(assetPath, prefix)
            ? assetPath.substr(prefix.length)
            : assetPath;
        var extensionIndex = label.lastIndexOf(".");
        if (extensionIndex >= 0) label = label.substr(0, extensionIndex);
        label = StringTools.replace(label, "/", " · ");
        label = StringTools.replace(label, "-", " ");
        label = StringTools.replace(label, "_", " ");
        return label.toUpperCase();
    }

    /** Crea el fondo la primera vez y reutiliza ambos sprites al cambiar de mapa. */
    public function addBackground(assetPath:String):Void
    {
        if (backgroundA == null)
        {
            backgroundA = new FlxSprite(0, 0);
            backgroundB = new FlxSprite(FlxG.width, 0);
            add(backgroundA);
            add(backgroundB);
        }

        backgroundA.loadGraphic(Assets.getBitmapData(assetPath));
        backgroundB.loadGraphic(Assets.getBitmapData(assetPath));
        // Conserva la proporción de los mapas panorámicos y ajusta por altura.
        var fitScale = Math.max(FlxG.width / backgroundA.width, FlxG.height / backgroundA.height);
        backgroundA.scale.set(fitScale, fitScale);
        backgroundB.scale.set(fitScale, fitScale);
        backgroundA.updateHitbox();
        backgroundB.updateHitbox();
        backgroundA.antialiasing = false;
        backgroundB.antialiasing = false;
        backgroundWidth = backgroundA.width;
        var verticalOffset = (FlxG.height - backgroundA.height) * 0.5;
        backgroundA.y = verticalOffset;
        backgroundB.y = verticalOffset;
        backgroundA.x = 0;
        backgroundB.x = backgroundWidth;

        backgroundAssetPath = assetPath;
        backgroundCategory = StringTools.startsWith(assetPath, "assets/maps/minigames/racing/")
            ? "racing"
            : "terrestrial";
        if (laneMarkers.length == 0)
        {
            var markerColor = backgroundCategory == "racing"
                ? FlxColor.fromRGB(255, 174, 82)
                : FlxColor.fromRGB(78, 214, 235);
            for (lane in 0...2)
            {
                // Dos guías discretas por carril separan el suelo del fondo y
                // hacen más legible la profundidad sin tapar el arte del mapa.
                for (railIndex in 0...2)
                {
                    var rail = new FlxSprite(0, 0);
                    rail.makeGraphic(480, 1, markerColor);
                    rail.alpha = railIndex == 0 ? 0.18 : 0.09;
                    rail.antialiasing = false;
                    rail.scrollFactor.set(0, 0);
                    laneRails.push(rail);
                    add(rail);
                }

                for (_ in 0...14)
                {
                    var marker = new FlxSprite(0, 0);
                    marker.makeGraphic(lane == 0 ? 12 : 20, lane == 0 ? 1 : 2, markerColor);
                    marker.alpha = lane == 0 ? 0.34 : 0.52;
                    marker.antialiasing = false;
                    marker.scrollFactor.set(0, 0);
                    laneMarkers.push(marker);
                    add(marker);
                }
            }
        }
        updateLaneMarkers();
    }

    function updateLaneMarkers():Void
    {
        if (backgroundAssetPath == "" || laneMarkers.length == 0) return;
        for (index in 0...laneRails.length)
        {
            var lane = Std.int(index / 2);
            var railIndex = index % 2;
            var rail = laneRails[index];
            rail.x = 0;
            rail.y = laneGroundLine(backgroundCategory, backgroundAssetPath, lane)
                - (railIndex == 0 ? 12 : 7);
        }
        for (index in 0...laneMarkers.length)
        {
            var lane = Std.int(index / 14);
            var markerIndex = index % 14;
            var marker = laneMarkers[index];
            marker.x = markerIndex * 38 - laneMarkerOffset - 8;
            marker.y = laneGroundLine(backgroundCategory, backgroundAssetPath, lane)
                - (lane == 0 ? 5 : 8);
        }
    }

    public function scrollBackground(distance:Float, factor:Float = 0.14):Void
    {
        var offset = (distance * factor) % backgroundWidth;
        backgroundA.x = -offset;
        backgroundB.x = backgroundWidth - offset;
        laneMarkerOffset = (distance * factor * 2.6) % 38;
        updateLaneMarkers();
    }

    /** Indicador horizontal común para ambas carreras. */
    public function addProgressBar(x:Float, y:Float, width:Int, color:FlxColor):Void
    {
        var glow = new FlxSprite(x - 2, y - 2);
        glow.makeGraphic(width + 4, 8, color);
        glow.alpha = 0.16;
        glow.scrollFactor.set(0, 0);
        add(glow);

        progressBarTrack = new FlxSprite(x, y - 1);
        progressBarTrack.makeGraphic(width, 6, FlxColor.fromRGB(7, 12, 23));
        progressBarTrack.alpha = 0.96;
        progressBarTrack.scrollFactor.set(0, 0);
        add(progressBarTrack);

        progressBarFill = new FlxSprite(x, y + 1);
        progressBarFill.makeGraphic(width, 2, color);
        progressBarFill.origin.set(0, 0);
        progressBarFill.scrollFactor.set(0, 0);
        add(progressBarFill);
    }

    public function updateProgressBar(current:Float, total:Float):Void
    {
        if (progressBarFill == null || total <= 0) return;
        progressBarFill.scale.x = clamp(current / total, 0, 1);
        progressBarFill.updateHitbox();
    }

    public function addLabel(x:Float, y:Float, width:Float, value:String, size:Int = 8, color:FlxColor = FlxColor.WHITE):FlxText
    {
        // Evita que una indicación larga se salga del ancho reservado.
        var longestLine = 0;
        for (line in value.split("\n"))
        {
            if (line.length > longestLine) longestLine = line.length;
        }

        var fittedSize = size;
        while (fittedSize > 5 && longestLine * fittedSize * 0.78 > width - 12)
        {
            fittedSize -= 1;
        }

        var label = new FlxText(x, y, width, value, fittedSize, false);
        label.setFormat(
            "Press Start 2P",
            fittedSize,
            color,
            "center",
            FlxTextBorderStyle.OUTLINE,
            FlxColor.fromRGB(7, 9, 18),
            false
        );
        label.antialiasing = false;
        label.scrollFactor.set(0, 0);
        add(label);
        return label;
    }

    public function addHeader(title:String, controls:String):Void
    {
        controlsHint = controls;

        var accent = backgroundCategory == "racing"
            ? FlxColor.fromRGB(255, 165, 91)
            : FlxColor.fromRGB(78, 214, 235);
        var panel = new FlxSprite(0, 0);
        panel.makeGraphic(480, 35, FlxColor.fromRGB(4, 9, 19));
        panel.alpha = 0.84;
        panel.scrollFactor.set(0, 0);
        add(panel);

        var accentBar = new FlxSprite(7, 8);
        accentBar.makeGraphic(3, 19, accent);
        accentBar.alpha = 0.95;
        accentBar.scrollFactor.set(0, 0);
        add(accentBar);

        var topEdge = new FlxSprite(0, 0);
        topEdge.makeGraphic(480, 1, accent);
        topEdge.alpha = 0.72;
        topEdge.scrollFactor.set(0, 0);
        add(topEdge);

        var bottomEdge = new FlxSprite(0, 34);
        bottomEdge.makeGraphic(480, 1, accent);
        bottomEdge.alpha = 0.52;
        bottomEdge.scrollFactor.set(0, 0);
        add(bottomEdge);

        status = addLabel(8, 7, 464, title, 10, FlxColor.WHITE);
        detail = addLabel(8, 20, 464, controlsHint, 7, FlxColor.fromRGB(210, 220, 232));
    }

    public function commonInput():Bool
    {
        if (FlxG.keys.justPressed.ESCAPE)
        {
            exitToMenu();
            return true;
        }
        if (FlxG.keys.justPressed.P)
        {
            paused = !paused;
            detail.text = paused ? "PAUSA · P PARA CONTINUAR · ESC PARA SALIR" : controlsHint;
            if (FlxG.sound.music != null)
            {
                if (paused) FlxG.sound.music.pause();
                else FlxG.sound.music.resume();
            }
        }
        return paused;
    }

    public function exitToMenu():Void
    {
        #if html5
        Browser.window.parent.postMessage({ type: "axem-minigame-exit" }, Browser.window.location.origin);
        #else
        FlxG.switchState(new AxemRaceState());
        #end
    }

    /** Notifica al contenedor que HaxeFlixel arrancó y cuántos mapas encontró. */
    public function notifyMinigameReady(mode:String, mapCount:Int):Void
    {
        #if html5
        Browser.window.parent.postMessage({
            type: "axem-minigame-ready",
            mode: mode,
            mapCount: mapCount
        }, Browser.window.location.origin);
        #end
    }

    /** Confirma que el usuario inició la carrera tras recibir ENTER en el canvas. */
    public function notifyMinigameStarted(mode:String):Void
    {
        #if html5
        Browser.window.parent.postMessage({
            type: "axem-minigame-started",
            mode: mode
        }, Browser.window.location.origin);
        #end
    }

    public function clamp(value:Float, minimum:Float, maximum:Float):Float
    {
        return Math.max(minimum, Math.min(maximum, value));
    }
}
