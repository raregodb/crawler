class Bat extends Entity {
    constructor() {
        super();
        this.hp = 1;
        this.move_x = 0;
        this.move_y = 0;
        this.speed = 3;
        this.pos_x = 0;
        this.pos_y = 0;
        this.attackRadius = 10;
        this.entitiesToAttack = [];
        this.damage = 1;
        this.currentPath = [];
        this.giveScore = 25;

        this.currentFrame = 1;
        this.lastFrameTime = 0;

        this.attackCooldown = 1000;
        this.lastAttackTime = 0;
    }

    draw(ctx) {
        if (this.direction === "right") {
            switch (this.state) {
                case "IDLE":
                    spriteManager.drawSprite(ctx, `batFlyIdleDownRight${this.currentFrame}`,
                    this.pos_x, this.pos_y, "batFlyIdle");
                    break;
                case "ATTACKING":
                    spriteManager.drawSprite(ctx, `batAttackDownRight${this.currentFrame}`,
                        this.pos_x, this.pos_y, "batAttack");
                    break;
                case "DIE":
                    spriteManager.drawSprite(ctx, `batDie${this.currentFrame}`,
                        this.pos_x, this.pos_y, "batDie");
                    break;
            }
        }
        else {
            switch (this.state) {
                case "IDLE":
                    spriteManager.drawSprite(ctx, `batFlyIdleDownLeft${this.currentFrame}`,
                        this.pos_x, this.pos_y, "batFlyIdle");
                    break;
                case "ATTACKING":
                    spriteManager.drawSprite(ctx, `batAttackDownLeft${this.currentFrame}`,
                        this.pos_x, this.pos_y, "batAttack");
                    break;
                case "DIE":
                    spriteManager.drawSprite(ctx, `batDie${this.currentFrame}`,
                        this.pos_x, this.pos_y, "batDie");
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
    // - 100ms: Attack, Die and Dmg.
    //
    // - 200ms: Idle and Fly.

    update(currentTime) {
        if (this.state === "DIE") {
            spriteManager.animate(currentTime, this, 100, 9);
            return;
        }

        if(this.move_x > 0)
            this.direction = "right";
        else if (this.move_x < 0)
            this.direction = "left";

        if (this.state === "IDLE" || this.state === "WALKING") {
            spriteManager.animate(currentTime, this, 200, 2);
        }
        else if (this.state === "ATTACKING")
            spriteManager.animate(currentTime, this, 100, 4);

        //console.log(this.canAttack());
        if (this.canAttack()) {
            for (let i = 0; i < this.entitiesToAttack.length; i++) {
                if (currentTime - this.lastAttackTime > this.attackCooldown) {
                    this.attack(this.entitiesToAttack[i]);
                    this.lastAttackTime = currentTime; // Обновляем время последней атаки
                }
            }
        }

        this.move_x = movementManager.getRandomNumber();
        this.move_y = movementManager.getRandomNumber();
        movementManager.update(this);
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
                soundManager.load("audio/beastDie.mp3");
                setTimeout(() => {
                    this.kill();
                }, 900);
            }
            else {
                soundManager.load("audio/hitSound.mp3");
            }
        }

    }

    canAttack() {
        this.entitiesToAttack = [];
        let check = false;
        for (let i = 0; i < gameManager.entities.length; i++) {
            let e = gameManager.entities[i];
            if (e.name !== this.name && !e.isItem &&
                (this.pos_x + this.attackRadius > e.pos_x &&
                    this.pos_y + this.attackRadius > e.pos_y &&
                    this.pos_x - this.attackRadius < e.pos_x &&
                    this.pos_y - this.attackRadius < e.pos_y)) {
                this.entitiesToAttack.push(e);
                check = true;
            }
        }
        return check;
    }

    attack(e) {
        this.state = "ATTACKING";
        setTimeout(() => {
            if(this.state !== "DIE")
                this.state = "IDLE";
        }, 400);
        e.getDamage(this.damage, this);
    }

}