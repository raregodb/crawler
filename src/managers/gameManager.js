let gameManager = {
    factory: {},
    entities: [],
    player: null,
    laterKill: [],
    level: 1,

    initPlayer: function(obj) {
        if (this.player !== null && !this.player.isDead) {
            let hp = this.player.hp;
            let dmg = this.player.damage;
            let score = this.player.score;
            let attackRadius = this.player.attackRadius;
            this.player = obj;
            this.player.hp = hp;
            this.player.damage = dmg;
            this.player.score = score;
            this.player.attackRadius = attackRadius;
        }
        else
            this.player = obj;


        console.log("init player");
        console.log(this.player);
    },

    kill: function (obj) {
        this.laterKill.push(obj);
    },

    update: function () {
        let canvas = document.getElementById("canvasId");
        let ctx = canvas.getContext("2d");


        if (this.player === null)
            return;
        if (this.player.isDead) {
            saveScore(localStorage.getItem("username"), this.player.score);
            displayLeaderboard();
            location.reload();
        }
        this.player.move_x = 0;
        this.player.move_y = 0;

        if(mapManager.getTilesByCords(
            this.player.pos_x + this.player.size_x / 2,
            this.player.pos_y + this.player.size_y / 2)[0] === 133) {
            if (this.level === 1) {
                this.player.score += 500;
                saveScore(localStorage.getItem('username'), this.player.score);
                this.loadLevel(2, "level2.json");
            }
            else if (this.level === 2) {
                this.player.score += 1000;
                saveScore(localStorage.getItem('username'), this.player.score);
                return alert("Поздравляю! Мега крутой босс в разработке. Перезагрузите страницу");
            }
        }



        this.updateUI();


        if (eventManager.action["up"]) {
            if (this.player.state !== "ATTACKING" && this.player.state !== "GETDMG"
                && this.player.state !== "JUMPING" && this.player.state !== "DIE") {
                if (this.player.state === "IDLE")
                    this.player.currentFrame = 1;
                this.player.move_y = -1;
                this.player.state = STATE.WALKING;
            }
        }
        if (eventManager.action["down"]) {
            if (this.player.state !== "ATTACKING" && this.player.state !== "GETDMG"
                && this.player.state !== "JUMPING" && this.player.state !== "DIE") {
                if (this.player.state === "IDLE")
                    this.player.currentFrame = 1;
                this.player.move_y = 1;
                this.player.state = STATE.WALKING;
            }
        }
        if (eventManager.action["right"]) {
            if (this.player.state !== "ATTACKING" && this.player.state !== "GETDMG" && this.player.state !== "DIE") {
                if (this.player.state === "IDLE")
                    this.player.currentFrame = 1;
                this.player.move_x = 1;
                this.player.direction = "right";
                this.player.state = STATE.WALKING;
            }
        }
        if (eventManager.action["left"]) {
            if (this.player.state !== "ATTACKING" && this.player.state !== "GETDMG" && this.player.state !== "DIE") {
                if (this.player.state === "IDLE")
                    this.player.currentFrame = 1;
                this.player.move_x = -1;
                this.player.direction = "left";
                this.player.state = STATE.WALKING;
            }
        }

        this.entities.forEach(function (e) {
            try {
                if (mapManager.isVisible(e.pos_x, e.pos_y, e.size_x, e.size_y))
                    e.update(performance.now());
            } catch (ex) {
                console.log(ex);
            }
        });

        for (let i = 0; i < this.laterKill.length; i++) {
            let idx = this.entities.indexOf(this.laterKill[i]);
            if (idx > -1)
                this.entities.splice(idx, 1);
        }
        if (this.laterKill.length > 0) {
            this.laterKill.length = 0;
        }

        mapManager.centerAt(this.player.pos_x, this.player.pos_y);
        mapManager.draw(ctx);

        gameManager.draw(ctx);
    },

    updateUI: function () {
        document.getElementById("hp").innerText = "HP: " + this.player.hp;
        document.getElementById("dmg").innerText = "Damage: " + this.player.damage;
        document.getElementById("score").innerText = "Score: " + this.player.score;
        document.getElementById("attackRadius").innerText = "Attack radius: " + this.player.attackRadius;
        document.getElementById("level").innerText = "Level: " + this.level;
    },

    loadLevel: function (level, levelNameJson) {
        this.level = level;
        mapManager.mapData = null;
        mapManager.tLayer = [];
        mapManager.xCount = 0;

        mapManager.yCount = 0;
        mapManager.tSize = {x: 8, y: 8};
        mapManager.mapSize = {x: 32, y: 32};
        mapManager.tileSets = [];
        mapManager.imgLoadCount = 0;
        mapManager.imgLoaded = false;
        mapManager.jsonLoaded = false;
        mapManager.view = {x: 0, y: 0, w: 180, h: 180};

        this.kill(this.player);

        this.entities = [];

        this.loadAll(levelNameJson);

        console.log("go to: ", level);
    },

    draw: function (ctx) {
        this.entities.forEach(function (e) {
            try {
                e.draw(ctx);

            } catch (ex) {
                console.log(ex);
            }
        });
    },

    loadAll: function (lvl) {
        mapManager.loadMap(lvl);
        spriteManager.loadAtlas("sprites/animations/idle.json",
            "sprites/Minifantasy_Dungeon_Assets/Characters/Human/Idle.png");
        spriteManager.loadAtlas("sprites/animations/playerAttack.json",
            "sprites/Minifantasy_Dungeon_Assets/Characters/Human/Attack.png");
        spriteManager.loadAtlas("sprites/animations/playerWalk.json",
            "sprites/Minifantasy_Dungeon_Assets/Characters/Human/Walk.png");
        spriteManager.loadAtlas("sprites/animations/playerJump.json",
            "sprites/Minifantasy_Dungeon_Assets/Characters/Human/Jump.png");
        spriteManager.loadAtlas("sprites/animations/playerDmg.json",
            "sprites/Minifantasy_Dungeon_Assets/Characters/Human/Dmg.png");
        spriteManager.loadAtlas("sprites/animations/batFlyIdle.json",
            "sprites/Minifantasy_Creatures_v3.2_Free_Version/Minifantasy_Creatures_Assets/Beasts/Bat/BatFlyIdle.png");
        spriteManager.loadAtlas("sprites/animations/batAttack.json",
            "sprites/Minifantasy_Creatures_v3.2_Free_Version/Minifantasy_Creatures_Assets/Beasts/Bat/BatAttack.png");
        spriteManager.loadAtlas("sprites/animations/skeletonIdle.json",
            "sprites/Minifantasy_Creatures_v3.2_Free_Version/Minifantasy_Creatures_Assets/Undead/Skeleton/SkeletonIdle.png");
        spriteManager.loadAtlas("sprites/animations/skeletonAttack.json",
            "sprites/Minifantasy_Creatures_v3.2_Free_Version/Minifantasy_Creatures_Assets/Undead/Skeleton/SkeletonAttack.png");
        spriteManager.loadAtlas("sprites/animations/skeletonGetDmg.json",
            "sprites/Minifantasy_Creatures_v3.2_Free_Version/Minifantasy_Creatures_Assets/Undead/Skeleton/SkeletonDmg.png");
        spriteManager.loadAtlas("sprites/animations/skeletonWalk.json",
            "sprites/Minifantasy_Creatures_v3.2_Free_Version/Minifantasy_Creatures_Assets/Undead/Skeleton/SkeletonWalk.png");
        spriteManager.loadAtlas("sprites/animations/wildfireDie.json",
            "sprites/Minifantasy_Creatures_v3.2_Free_Version/Minifantasy_Creatures_Assets/Undead/Wildfire/WildfireDie.png");
        spriteManager.loadAtlas("sprites/animations/wildfireDmg.json",
            "sprites/Minifantasy_Creatures_v3.2_Free_Version/Minifantasy_Creatures_Assets/Undead/Wildfire/WildfireDmg.png");
        spriteManager.loadAtlas("sprites/animations/wildfireIdle.json",
            "sprites/Minifantasy_Creatures_v3.2_Free_Version/Minifantasy_Creatures_Assets/Undead/Wildfire/WildfireIdle.png");
        spriteManager.loadAtlas("sprites/items.json",
            "sprites/Ironchests_RPG_items_pico8_transparentbg_v1.png");
        spriteManager.loadAtlas("sprites/animations/playerDie.json",
            "sprites/Minifantasy_Dungeon_Assets/Characters/Human/SoulDie.png");
        spriteManager.loadAtlas("sprites/animations/batDie.json",
            "sprites/Minifantasy_Creatures_v3.2_Free_Version/Minifantasy_Creatures_Assets/Beasts/Bat/BatDie.png");
        spriteManager.loadAtlas("sprites/animations/skeletonDie.json",
            "sprites/Minifantasy_Creatures_v3.2_Free_Version/Minifantasy_Creatures_Assets/Undead/Skeleton/SkeletonDie.png");

        gameManager.factory['Player'] = Player;
        gameManager.factory['Skeleton'] = Skeleton;
        gameManager.factory['Bat'] = Bat;
        gameManager.factory['Wildfire'] = Wildfire;
        gameManager.factory['SmallHealPotion'] = SmallHealPotion;
        gameManager.factory['OldSword'] = OldSword;
        gameManager.factory['Money'] = Money;
        gameManager.factory['GoodSword'] = GoodSword;
        gameManager.factory['AwesomeSword'] = AwesomeSword;

        let canvas = document.getElementById("canvasId");
        mapManager.parseEntities();
        eventManager.setup(canvas);
        mapManager.draw(ctx);
    },

    play: function () {
        console.log("play")
        setInterval(updateWorld, 100);
    }

}

function updateWorld () {
    gameManager.update();
}

function saveScore(username, score) {
    if (!username)
        username = "Гость";
    const scores = JSON.parse(localStorage.getItem("scores")) || [];
    let check = false;
    for (let i = 0; i < scores.length; i++) {
        if (scores[i].username === username) {
            if (scores[i].score < score)
                scores[i].score = score;
            check = true;
            break;
        }
    }
    if (!check)
        scores.push({ username, score });

    scores.sort((a, b) => b.score - a.score); // Сортируем по убыванию очков
    localStorage.setItem("scores", JSON.stringify(scores.slice(0, 10))); // Сохраняем только топ 10

    check = false;
}