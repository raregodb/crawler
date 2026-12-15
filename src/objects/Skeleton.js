class Skeleton extends Entity {
    constructor() {
        super();
        this.hp = 6;
        this.move_x = 0;
        this.move_y = 0;
        this.speed = 1;
        this.pos_x = 0;
        this.pos_y = 0;
        this.inChase = false;
        this.rageRadius = 100;
        this.attackRadius = 10;
        this.entitiesToAttack = [];
        this.damage = 1;
        this.currentPath = [];
        this.lastPathUpdateTime = 0;
        this.giveScore = 50;
        this.isDead = false;

        this.currentFrame = 1;
        this.lastFrameTime = 0;


        this.attackCooldown = 1000;
        this.lastAttackTime = 0;
    }

    draw(ctx) {
        if (this.direction === "right") {
            switch (this.state) {
                case "IDLE":
                    spriteManager.drawSprite(ctx, `skeletonIdle${this.currentFrame}`,
                        this.pos_x, this.pos_y, "skeletonIdle");
                    break;
                case "ATTACKING":
                    spriteManager.drawSprite(ctx, `skeletonAttackDownRight${this.currentFrame}`,
                        this.pos_x, this.pos_y, "skeletonAttack");
                    break;
                case "GETDMG":
                    spriteManager.drawSprite(ctx, `skeletonGetDmgDownRight${this.currentFrame}`,
                        this.pos_x, this.pos_y, "skeletonDmg");
                    break;
                case "WALKING":
                    spriteManager.drawSprite(ctx, `skeletonWalkDownRight${this.currentFrame}`,
                        this.pos_x, this.pos_y, "skeletonWalk");
                    break;
                case "DIE":
                    spriteManager.drawSprite(ctx, `skeletonDie${this.currentFrame}`,
                        this.pos_x, this.pos_y, "skeletonDie");
                    break;
            }
        }
        else {
            switch (this.state) {
                case "IDLE":
                    spriteManager.drawSprite(ctx, `skeletonIdle${this.currentFrame}`,
                        this.pos_x, this.pos_y, "skeletonIdle");
                    break;
                case "ATTACKING":
                    spriteManager.drawSprite(ctx, `skeletonAttackDownLeft${this.currentFrame}`,
                        this.pos_x, this.pos_y, "skeletonAttack");
                    break;
                case "GETDMG":
                    spriteManager.drawSprite(ctx, `skeletonGetDmgDownLeft${this.currentFrame}`,
                        this.pos_x, this.pos_y, "skeletonDmg");
                    break;
                case "WALKING":
                    spriteManager.drawSprite(ctx, `skeletonWalkDownLeft${this.currentFrame}`,
                        this.pos_x, this.pos_y, "skeletonWalk");
                    break;
                case "DIE":
                    spriteManager.drawSprite(ctx, `skeletonDie${this.currentFrame}`,
                        this.pos_x, this.pos_y, "skeletonDie");
                    break;
            }
        }
    }

    //     *Frame size*
    //
    // - 32x32px: For all the animations.
    //
    //
    //     *Frame Duration*
    //
    // - 100ms: Attack, Jump, Die and Dmg.
    //
    // - 200ms: Idle and Walk.
    update(currentTime) {
        if (this.state === "DIE" || this.isDead) {
            spriteManager.animate(currentTime, this, 100, 9);
            return;
        }

        console.log(this.state);
        if(this.move_x > 0)
            this.direction = "right";
        else
            this.direction = "left";

        if (this.state === "IDLE") {
            spriteManager.animate(currentTime, this, 200, 10);
        }
        else if (this.state === "WALKING") {
            spriteManager.animate(currentTime, this, 200, 2);
        }
        else if (this.state === "ATTACKING") {
            spriteManager.animate(currentTime, this, 100, 5);
        }
        else if (this.state === "GETDMG") {
             spriteManager.animate(currentTime, this, 100, 4);
        }

        if (this.canAttack() && (this.state !== "DIE" && this.state !== "GETDMG")) {
            if (currentTime - this.lastAttackTime > this.attackCooldown) {
                this.attack(gameManager.player);
                this.lastAttackTime = currentTime;
            }
        }

        if (this.state !== "DIE") {
            movementManager.update(this);
            this.findPlayer();
            this.chase(currentTime);
        }
    }

    findPlayer() {
        let dx = gameManager.player.pos_x - this.pos_x;
        let dy = gameManager.player.pos_y - this.pos_y;
        let distanceSquared = dx * dx + dy * dy; // Квадрат расстояния

        if (distanceSquared <= this.rageRadius * this.rageRadius) {
            //console.log("player was found");
            this.inChase = true;
        }
        else {
            this.inChase = false;
            this.state = "IDLE";
        }

        //console.log(this.enemiesThatCanBeAttacked);
    }

    chase(currentTime) {
        if (this.inChase && currentTime - this.lastPathUpdateTime > 2000) {
            // console.log("try to find");
            // console.log("p on walkable tile: ", movementManager.isWalkable(this, gameManager.player.pos_x, gameManager.player.pos_y),
            //     gameManager.player.pos_x, gameManager.player.pos_y,
            //     "cords of skeleton: ", this.pos_x,this.pos_y);
            this.currentPath = movementManager.pathfindingAStar(this, Math.floor(this.pos_x), Math.floor(this.pos_y),
                Math.floor(gameManager.player.pos_x), Math.floor(gameManager.player.pos_y) );
            if (this.currentPath.length !== 0) {
                //console.log("path was found to player");
                //console.log(this.currentPath);
            }
            this.lastPathUpdateTime = currentTime;
        }
        if (this.inChase && this.currentPath.length !== 0) {
            if (this.state === "IDLE" && this.state !== "DIE" && this.state !== "GETDMG") {
                this.currentFrame = 1;
                this.state = "WALKING";
            }


            //console.log(this.currentPath);
            let cords = this.currentPath.pop();
            //console.log("try move", cords.x, cords.y, "from", this.pos_x, this.pos_y);
            let directionToMove = {
                x: (cords.x - this.pos_x) / this.speed,
                y: (cords.y - this.pos_y) / this.speed,
            }
            this.move_x = directionToMove.x;
            this.move_y = directionToMove.y;
        }
    }

    kill() {
        gameManager.kill(this);
    }

    getDamage(dmg, obj) {
        if (!this.immortal && this.state !== "DIE") {
            console.log("ouch!");
            this.hp -= dmg;
            if (this.hp <= 0) {
                this.currentFrame = 1;
                this.state = "DIE";
                this.isDead = true;
                soundManager.load("audio/beastDie.mp3");
                setTimeout(() => {
                    this.kill();
                }, 900);
            }
            else {
                this.currentFrame = 1;
                this.state = "GETDMG";
                soundManager.load("audio/skeletonHit.mp3");
                setTimeout(() => {
                    this.state = "IDLE";
                }, 400);
            }
        }
    }

    canAttack() {
        return (this.pos_x + this.attackRadius > gameManager.player.pos_x &&
            this.pos_y + this.attackRadius > gameManager.player.pos_y &&
            this.pos_x - this.attackRadius < gameManager.player.pos_x &&
            this.pos_y - this.attackRadius < gameManager.player.pos_y);
    }

    attack(e) {
        this.currentFrame = 1;
        this.state = "ATTACKING";
        setTimeout(() => {
            if(this.state !== "GETDMG" && this.state !== "DIE")
                this.state = "IDLE";
        }, 500);
        e.getDamage(this.damage, this);
    }

}