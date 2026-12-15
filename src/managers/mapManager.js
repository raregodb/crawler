let mapManager = {
    mapData: null,
    tLayer: [],
    xCount: 0,
    yCount: 0,
    tSize: {x: 8, y: 8},
    mapSize: {x: 32, y: 32},
    tileSets: [],
    imgLoadCount: 0,
    imgLoaded: false,
    jsonLoaded: false,
    view: {x: 0, y: 0, w: 180, h: 180},

    parseMap: function (tilesJSON) {
        this.mapData = JSON.parse(tilesJSON);

        this.xCount = this.mapData.width;
        this.yCount = this.mapData.height;
        this.tSize.x = this.mapData.tilewidth;
        this.tSize.y = this.mapData.tileheight;
        this.mapSize.x = this.xCount * this.tSize.x;
        this.mapSize.y = this.yCount * this.tSize.y;

        console.log(this.mapData);
        let count = 0;
        for (let i = 0; i < this.mapData.tilesets.length; i++) {

            let img = new Image();
            img.onload = function () {
                mapManager.imgLoadCount++;
                console.log(`Изображение загружено: ${img.src}`);
                console.log(mapManager.imgLoadCount);
                if (mapManager.imgLoadCount === mapManager.mapData.tilesets.length) {
                    mapManager.imgLoaded = true;
                    console.log("all images loaded");
                }
            };

            if(count === 0) {
                img.src = "sprites/Minifantasy_Dungeon_Assets/Tileset/Tileset.png";
                count++;
                //console.log(img.src);
                let t = this.mapData.tilesets[i];
                let ts = {
                    firstgid: t.firstgid,
                    image: img,
                    name: t.name,
                    xCount: Math.floor(184 / mapManager.tSize.x),
                    yCount: Math.floor(112 / mapManager.tSize.y),
                };
                this.tileSets.push(ts);
            }
            else if (count === 1) {
                img.src = "sprites/Minifantasy_Dungeon_Assets/Props/Props.png"
                count++;
                let t = this.mapData.tilesets[i];
                let ts = {
                    firstgid: t.firstgid,
                    image: img,
                    name: t.name,
                    xCount: Math.floor(232 / mapManager.tSize.x),
                    yCount: Math.floor(88 / mapManager.tSize.y),
                };
                this.tileSets.push(ts);
               // console.log(this.tileSets);
            }
            else if (count === 2) {
                img.src = "sprites/Minifantasy_ForgottenPlains_Assets/Tileset/Minifantasy_ForgottenPlainsTiles.png"
                count++;
                let t = this.mapData.tilesets[i];
                let ts = {
                    firstgid: t.firstgid,
                    image: img,
                    name: t.name,
                    xCount: Math.floor(232 / mapManager.tSize.x),
                    yCount: Math.floor(88 / mapManager.tSize.y),
                };
                this.tileSets.push(ts);
                // console.log(this.tileSets);
            }
        }
        this.jsonLoaded = true;
        console.log("jsonloaded");
    },

    loadMap: function (path) {
        let request = new XMLHttpRequest();
        request.onreadystatechange = function () {
            if (request.readyState === 4 && request.status === 200) {
                mapManager.parseMap(request.responseText);
            }
        };

        request.open("GET", path, true);
        request.send();
    },

    isVisible: function (x, y, width, height) {
        return !(x + width < this.view.x || y + height < this.view.y
            || x > this.view.w + this.view.x || y > this.view.h + this.view.y);
    },

    draw: function (ctx) {
        //console.log("drawing");
        if(!mapManager.imgLoaded || !mapManager.jsonLoaded) {
            //console.log(mapManager.imgLoaded);
            //console.log(mapManager.jsonLoaded);
            setTimeout(function() {mapManager.draw(ctx); }, 100);
        }
        else {
            this.tLayer = [];

            for (let id = 0; id < this.mapData.layers.length; id++) {
                let layer = this.mapData.layers[id];
                if (layer.type === "tilelayer") {
                    this.tLayer.push(layer);
                    //console.log(this.tLayer);
                }
            }
            for (let i = 0; i < this.tLayer.length; i++) {
                let layer = this.tLayer[i];
                //console.log(layer);
                for (let j = 0; j < layer.data.length; j++ ) {

                    if (layer.data[j] !== 0) {
                        let tile = this.getTile(layer.data[j]);
                        if (!tile.img) {
                            console.error("Tile image is not loaded");
                            continue;
                        }
                        let pX = (j % this.xCount) * this.tSize.x;
                        let pY = Math.floor(j / this.xCount) * this.tSize.y;
                        if (!this.isVisible(pX, pY, this.tSize.x, this.tSize.y))
                            continue;
                        pX -= this.view.x;
                        pY -= this.view.y;
                        //console.log("draw");
                        ctx.drawImage(
                            tile.img,
                            tile.px, tile.py,
                            this.tSize.x, this.tSize.y,
                            pX * 4, pY * 4,
                            this.tSize.x * 4, this.tSize.y * 4);
                        //console.log(`Image: ${tile.img}, px: ${tile.px}, py: ${tile.py}`);
                    }
                }
            }
        }
    },

    centerAt: function (x, y) {
        if (x < this.view.w / 2) {
            this.view.x = 0
        }
        else if (x > this.mapSize.x - this.view.w / 2)
            this.view.x = this.mapSize.x - this.view.w;
        else
            this.view.x = x - (this.view.w / 2);

        if (y < this.view.h / 2) {
            this.view.y = 0
        }
        else if (y > this.mapSize.y - this.view.h / 2)
            this.view.y = this.mapSize.y - this.view.h;
        else
            this.view.y = y - (this.view.h / 2);
    },

    drawLayer: function (ctx, layerName) {
        if(!mapManager.imgLoaded || !mapManager.jsonLoaded) {
            setTimeout(function() {mapManager.drawWalls(ctx); }, 100);
        }
        else {
            for (let i = 0; i < this.tLayer.length; i++) {
                let layer = this.tLayer[i];
                console.log(layer.name);
                if (layer.name === layerName) {
                    for (let j = 0; j < layer.data.length; j++ ) {
                        if (layer.data[j] !== 0) {
                            let tile = this.getTile(layer.data[j]);
                            if (!tile.img) {
                                console.error("Tile image is not loaded");
                                continue;
                            }
                            let pX = (j % this.xCount) * this.tSize.x;
                            let pY = Math.floor(j / this.xCount) * this.tSize.y;
                            // if (!this.isVisible(pX, pY, this.tSize.x, this.tSize.y))
                            //     continue;
                            // pX -= this.view.x;
                            // pY -= this.view.y;
                            //console.log("draw");
                            ctx.drawImage(
                                tile.img,
                                tile.px, tile.py,
                                this.tSize.x, this.tSize.y,
                                pX * 4, pY * 4,
                                this.tSize.x * 4, this.tSize.y * 4);
                            //console.log(`Image: ${tile.img}, px: ${tile.px}, py: ${tile.py}`);
                        }
                    }
                }

            }
        }
    },

    getTile: function (tileIndex) {
        //console.log("getting tile");
        let tile = {
            img: null,
            px: 0,
            py: 0
        };
        let tileset = this.getTileset(tileIndex);
        tile.img = tileset.image;
        let id = tileIndex - tileset.firstgid;
        let x = id % tileset.xCount;
        let y = Math.floor(id / tileset.xCount);
        tile.px = x * mapManager.tSize.x;
        tile.py = y * mapManager.tSize.y;
        return tile;
    },

    getTileset: function (tileIndex) {
        for (let i = mapManager.tileSets.length - 1; i >= 0; i--) {
            if (mapManager.tileSets[i].firstgid <= tileIndex) {
                return mapManager.tileSets[i];
            }
        }
        return null;
    },

    getTilesByCords: function (x, y) {
        let tilesetsData = [];
        let wX = x;
        let wY = y;
        let idx = Math.floor(wY / this.tSize.y) * this.xCount + Math.floor(wX / this.tSize.x);
        //console.log(idx);
        for (let i = 0; i < this.tLayer.length; i++) {
            let layer = this.tLayer[i];
            if (layer.type === "tilelayer") {
                tilesetsData.push(this.tLayer[i].data[idx]);
            }
        }
        //console.log(tilesetsData);
        return tilesetsData;
    },

    parseEntities: function () {
        if (!mapManager.imgLoaded || !mapManager.jsonLoaded)
            setTimeout(function () {mapManager.parseEntities(); }, 100 );
        else {
            for (let j = 0; j < this.mapData.layers.length; j++) {
                if (this.mapData.layers[j].type === 'objectgroup') {
                    let entities = this.mapData.layers[j];
                    console.log(entities);
                    for (let i = 0; i < entities.objects.length; i++) {
                        let e = entities.objects[i];
                        try {
                            let obj = new gameManager.factory[e.type];
                            obj.name = e.name;
                            obj.pos_x = e.x;
                            obj.pos_y = e.y;
                            obj.size_x = e.width;
                            obj.size_y = e.height;

                            gameManager.entities.push(obj);
                            //console.log(gameManager.entities);
                            if (e.name === 'player') {
                                gameManager.initPlayer(obj);
                            }
                        }
                        catch (ex) {
                            console.log(ex);
                        }
                    }
                    //console.log(gameManager.factory);
                }
            }
        }
    }
};