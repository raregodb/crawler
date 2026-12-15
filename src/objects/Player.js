class Player extends Entity {
    constructor() {
        super();
        this.hp = 3;
        this.move_x = 0;
        this.move_y = 0;
        this.speed = 3;
        this.pos_x = 0;
        this.pos_y = 0;
        this.attackRadius = 5;
        this.enemiesThatCanBeAttacked = [];
        this.damage = 1;
        this.score = 0;
        this.isDead = false;

        this.currentFrame = 1;
        this.lastFrameTime = 0;
    }

    draw(ctx) {
        if (this.direction === "right") {
            switch (this.state) {
                case "IDLE":
                    spriteManager.drawSprite(ctx, `idleRight${this.currentFrame}`,
                        this.pos_x, this.pos_y, "idle");
                    break;
                case "ATTACKING":
                    spriteManager.drawSprite(ctx, `playerAttackDownRight${this.currentFrame}`, this.pos_x, this.pos_y,
                        "playerAttack");
                    break;
                case "WALKING":
                    spriteManager.drawSprite(ctx, `walkDownRight${this.currentFrame}`, this.pos_x, this.pos_y,
                        "playerWalk");
                    break;
                case "JUMPING":
                    spriteManager.drawSprite(ctx, `playerJumpDownRight${this.currentFrame}`, this.pos_x, this.pos_y,
                        "playerJump");
                    break;
                case "GETDMG":
                    spriteManager.drawSprite(ctx, `playerDmgDownRight${this.currentFrame}`, this.pos_x, this.pos_y,
                        "playerDmg");
                    break;
                case "DIE":
                    spriteManager.drawSprite(ctx, `playerDie${this.currentFrame}`, this.pos_x, this.pos_y,
                        "playerDie");
                    break;
            }
        }
        else {
            switch (this.state) {
                case "IDLE":
                    spriteManager.drawSprite(ctx, `idleLeft${this.currentFrame}`, this.pos_x, this.pos_y,
                        "idle");
                    break;
                case "ATTACKING":
                    spriteManager.drawSprite(ctx, `playerAttackDownLeft${this.currentFrame}`, this.pos_x, this.pos_y,
                        "playerAttack");
                    break;
                case "WALKING":
                    spriteManager.drawSprite(ctx, `walkDownLeft${this.currentFrame}`, this.pos_x, this.pos_y,
                        "playerWalk");
                    break;
                case "JUMPING":
                    spriteManager.drawSprite(ctx, `playerJumpDownLeft${this.currentFrame}`, this.pos_x, this.pos_y,
                        "playerJump");
                    break;
                case "GETDMG":
                    spriteManager.drawSprite(ctx, `playerDmgDownLeft${this.currentFrame}`, this.pos_x, this.pos_y,
                        "playerDmg");
                    break;
                case "DIE":
                    spriteManager.drawSprite(ctx, `playerDie${this.currentFrame}`, this.pos_x, this.pos_y,
                        "playerDie");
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
        if (this.state === "DIE") {
            spriteManager.animate(currentTime, this, 100, 12);
            return;
        }
        switch (this.state) {
            case "IDLE": spriteManager.animate(currentTime, this, 200, 16); break;
            case "WALKING": spriteManager.animate(currentTime, this, 200, 4); break;
            case "ATTACKING": spriteManager.animate(currentTime, this, 100, 4); break;
            case "GETDMG": spriteManager.animate(currentTime, this, 100, 4); break;

        }

        movementManager.update(this);
        this.checkForEnemiesToAttack();
    }

    checkForEnemiesToAttack() {
        this.enemiesThatCanBeAttacked = [];
        for (let i = 0; i < gameManager.entities.length; i++) {
            let e = gameManager.entities[i];
            if (e.name !== this.name && !e.isItem) {
                if (this.direction === "right") {
                    // Проверяем, находится ли враг справа и в пределах радиуса атаки
                    if (e.pos_x + e.size_x / 2 > this.pos_x + this.size_x / 2
                        && e.pos_x + e.size_x / 2 < this.pos_x  + this.size_x / 2 + this.attackRadius &&
                        e.pos_y + e.size_y / 2 > this.pos_y + this.size_y / 2 - this.attackRadius/2 &&
                        e.pos_y + e.size_y / 2 < this.pos_y + this.size_y / 2 + this.attackRadius/2) {
                        this.enemiesThatCanBeAttacked.push(e);
                    }
                } else {
                    // Проверяем, находится ли враг слева и в пределах радиуса атаки
                    if (e.pos_x + e.size_x / 2 < this.pos_x + this.size_x / 2
                        && e.pos_x + e.size_x / 2 > this.pos_x + this.size_x / 2 - this.attackRadius &&
                        e.pos_y + e.size_y / 2 > this.pos_y + this.size_y / 2 - this.attackRadius/2 &&
                        e.pos_y + e.size_y / 2 < this.pos_y + this.size_y / 2  + this.attackRadius/2) {
                        this.enemiesThatCanBeAttacked.push(e);
                    }
                }
            }
        }

        //console.log(this.enemiesThatCanBeAttacked);
    }


    getDamage(dmg, attacker) {
        if (!this.immortal) {
            console.log("ouch!");
            if (attacker.pos_x < this.pos_x) {
                movementManager.tryToMove(this, this.pos_x + 10, this.pos_y);
            }
            else
                movementManager.tryToMove(this, this.pos_x - 10, this.pos_y);
            this.hp -= dmg;
            if (this.hp <= 0) {
                eventManager.attackBlocked = true;
                eventManager.jumpBlocked = true;
                soundManager.load("audio/loseSound.mp3");
                this.kill();
            }
            else {
                this.currentFrame = 1;
                this.state = STATE.GETDMG;
                eventManager.attackBlocked = true;
                eventManager.jumpBlocked = true;
                soundManager.load("audio/damage.wav");
                setTimeout(function () {
                    gameManager.player.currentFrame = 1;
                    if (gameManager.player.state !== STATE.DIE)
                        gameManager.player.state = STATE.IDLE;
                    setTimeout(function () {
                        eventManager.attackBlocked = false;
                        eventManager.jumpBlocked = false;
                        }, 800);}, 400 );
            }
        }
    }

    onTouchEntity(obj) {}

    kill() {
        this.state = "DIE";
        gameManager.player.currentFrame = 1;
        setTimeout(() => {
            this.isDead = true;
            gameManager.kill(this);
        }, 1100);
        //this.isDead = true;
        //gameManager.kill(this);
    }

    attack() {
        this.state = "ATTACKING";
        console.log("attack");
        soundManager.load("audio/swordSound.mp3");
        this.currentFrame = 1;
        for (let i = 0; i < this.enemiesThatCanBeAttacked.length; i++) {
            let e = this.enemiesThatCanBeAttacked[i];
            e.getDamage(this.damage, this);
            if (e.hp <= 0)
                this.score += e.giveScore;
        }
    }

    jump() {
        this.immortal = true;
        if (this.direction === "right")
            movementManager.tryToMove(this, this.pos_x + 5, this.pos_y);
        else
            movementManager.tryToMove(this, this.pos_x - 5, this.pos_y);
        console.log("Im immortal")
        setTimeout(() => {
            this.immortal = false;
            console.log("im not immortal (");
            }, 1000);
    }

}