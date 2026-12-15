let spriteManager = {
    image: [],
    sprites: [],
    imgLoaded: false,
    jsonLoaded: false,

    loadAtlas: function (atlasJson, atlasImg) {
        let request = new XMLHttpRequest();
        request.onreadystatechange = function () {
            if (request.readyState === 4 && request.status === 200) {
                console.log("Успешно получили атлас");
                spriteManager.parseAtlas(request.responseText);
            }
        };
        request.open("GET", atlasJson, true);
        request.send();
        this.loadImg(atlasImg);
    },

    loadImg: function (imgName) {
        let i = new Image();
        i.onload = function () {
            console.log("изображение загружено");
            spriteManager.imgLoaded = true;
        };
        i.src = imgName;
        this.image.push(i);
    },

    parseAtlas: function (atlasJSON) {
        let atlas = JSON.parse(atlasJSON);
        console.log(atlas);

        for (let i = 0; i < atlas.length; i++) {
            let frame = atlas[i];
            this.sprites.push({name: frame.name, x: frame.x, y: frame.y, w: frame.width, h: frame.height});
        }
        console.log(this.sprites);
        this.jsonLoaded = true;
    },

    drawSprite: function (ctx, name, x, y, imgName) {
        if (!this.imgLoaded || !this.jsonLoaded) {
            setTimeout(function () { spriteManager.drawSprite(ctx, name, x, y, imgName); }, 100);
        }
        else {
            let sprite = this.getSprite(name);
            let image = this.getImage(imgName);
            //console.log(sprite.name);
            if (!mapManager.isVisible(x, y, sprite.w, sprite.h)) {
                return;
            }

            x -= mapManager.view.x;
            y -= mapManager.view.y;
            ctx.drawImage(image,
                sprite.x, sprite.y,
                sprite.w, sprite.h,
                x * 4, y * 4,
                sprite.w*4, sprite.h*4);
        }
    },

    getSprite: function (name) {
        for (let i = 0; i < this.sprites.length; i++) {
            let s = this.sprites[i];
            if (s.name === name)
                return s;
        }
        console.log("спрайт не был найден");
        return null;
    },

    getImage: function (imgName) {
        switch (imgName) {
            case "idle":
                return this.image[0];
            case "playerAttack":
                return this.image[1];
            case "playerWalk":
                return this.image[2];
            case "playerJump":
                return this.image[3];
            case "playerDmg":
                return this.image[4];
            case "batFlyIdle":
                return this.image[5];
            case "batAttack":
                return this.image[6];
            case "skeletonIdle":
                return this.image[7];
            case "skeletonAttack":
                return this.image[8];
            case "skeletonDmg":
                return this.image[9];
            case "skeletonWalk":
                return this.image[10];
            case "wildfireDie":
                return this.image[11];
            case "wildfireGetDmg":
                return this.image[12];
            case "wildfireIdle":
                return this.image[13];
            case "items":
                return this.image[14];
            case "playerDie":
                return this.image[15];
            case "batDie":
                return this.image[16];
            case "skeletonDie":
                return this.image[17];
        }
    },

    animate(currentTime, obj, animationSpeed, amountOfSprites) {
        if (currentTime - obj.lastFrameTime > animationSpeed) {
            obj.currentFrame++;
            if (obj.currentFrame > amountOfSprites) {
                obj.currentFrame = 1;
            }
            obj.lastFrameTime = currentTime; // Обновляем время последнего кадра
        }
    }
}
