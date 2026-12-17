package;

#if html5
import js.Browser;
#end

/**
 * Animated character view for the HaxeFlixel minigames.
 * The browser decodes the source GIF directly; only its DOM position is driven
 * by the race simulation, so no static PNG frame is substituted.
 */
class RaceGifSprite
{
    static var layer:Dynamic;

    public var x:Float;
    public var y:Float;
    public var angle:Float = 0;
    public var scaleX:Float;
    public var scaleY:Float;
    public var flipX:Bool = false;
    public var visible:Bool = true;

    var source:String;
    var frameWidth:Float;
    var frameHeight:Float;
    var element:Dynamic;

    public function new(
        assetPath:String,
        x:Float,
        y:Float,
        frameWidth:Float = 150,
        frameHeight:Float = 100,
        scaleX:Float = 1,
        scaleY:Float = 1,
        visible:Bool = true,
        viewId:String = ""
    )
    {
        this.source = assetPath;
        this.x = x;
        this.y = y;
        this.frameWidth = frameWidth;
        this.frameHeight = frameHeight;
        this.scaleX = scaleX;
        this.scaleY = scaleY;
        this.visible = visible;

        #if html5
        ensureLayer();
        if (layer != null)
        {
            element = Browser.document.createElement("img");
            element.setAttribute("alt", "");
            element.setAttribute("draggable", "false");
            if (viewId != "") element.setAttribute("data-race-view", viewId);
            element.src = source;
            element.style.position = "absolute";
            element.style.left = "0";
            element.style.top = "0";
            element.style.width = "0";
            element.style.height = "0";
            element.style.objectFit = "fill";
            element.style.filter = "none";
            element.style.imageRendering = "crisp-edges";
            element.style.pointerEvents = "none";
            element.style.userSelect = "none";
            element.style.transformOrigin = "50% 50%";
            element.style.willChange = "left, top, width, height, transform";
            layer.appendChild(element);
        }
        #end

        sync();
    }

    public static function resetLayer():Void
    {
        #if html5
        layer = null;
        ensureLayer();
        if (layer != null)
        {
            while (layer.firstChild != null)
                layer.removeChild(layer.firstChild);
        }
        #end
    }

    static function ensureLayer():Void
    {
        #if html5
        if (layer != null) return;
        var host:Dynamic = Browser.document.getElementById("openfl-content");
        if (host == null) return;

        layer = Browser.document.getElementById("axem-gif-overlay");
        if (layer == null)
        {
            layer = Browser.document.createElement("div");
            layer.id = "axem-gif-overlay";
            host.appendChild(layer);
        }

        layer.style.position = "absolute";
        layer.style.left = "0";
        layer.style.top = "0";
        layer.style.width = "100%";
        layer.style.height = "100%";
        layer.style.overflow = "hidden";
        layer.style.pointerEvents = "none";
        layer.style.zIndex = "2";
        #end
    }

    public function setVisible(value:Bool):Void
    {
        if (value && !visible) restart();
        visible = value;
        sync();
    }

    public function restart():Void
    {
        #if html5
        if (element != null)
        {
            element.removeAttribute("src");
            element.src = source;
        }
        #end
    }

    public function sync():Void
    {
        #if html5
        if (element == null) return;
        element.style.left = Std.string((x / 480) * 100) + "%";
        element.style.top = Std.string((y / 270) * 100) + "%";
        element.style.width = Std.string((frameWidth * scaleX / 480) * 100) + "%";
        element.style.height = Std.string((frameHeight * scaleY / 270) * 100) + "%";
        var transform = flipX ? "scaleX(-1)" : "";
        if (angle != 0) transform += " rotate(" + Std.string(angle) + "deg)";
        element.style.transform = transform == "" ? "none" : transform;
        element.style.display = visible ? "block" : "none";
        #end
    }

    public function destroy():Void
    {
        #if html5
        if (element != null && element.parentNode != null)
            element.parentNode.removeChild(element);
        element = null;
        #end
    }
}
