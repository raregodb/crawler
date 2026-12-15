class Wildfire extends Entity {
    constructor() {
        super();
        this.hp = 5;
        this.move_x = 0;
        this.move_y = 0;
        this.speed = 0;
        this.pos_x = 0;
        this.pos_y = 0;
        this.attackRadius = 15;
        this.damage = 1;
        this.giveScore = 10;

        this.currentFrame = 1;
        this.lastFrameTime = 0;

        this.attackCooldown = 1000;
        this.lastAttackTime = 0;
    }

    draw(ctx) {
        switch (this.state) {
            case "IDLE":
                spriteManager.drawSprite(ctx, `wildfireIdle${this.currentFrame}`,
                    this.pos_x, this.pos_y, "wildfireIdle");
                break;
            case "GETDMG":
                spriteManager.drawSprite(ctx, `wildfireDmg${this.currentFrame}`,
                    this.pos_x, this.pos_y, "wildfireGetDmg");
                break;
            case "DIE":
                spriteManager.drawSprite(ctx, `wildfireDie${this.currentFrame}`,
                    this.pos_x, this.pos_y, "wildfireDie");
                break;
        }

    }


    //     *Frame size*
    //
    // - 32x32px: For all the animations.
    //
    //
    //     *Frame Duration*
    //
    // - 100ms: Die and Dmg.
    //
    // - 200ms: Idle and Fly.

    update(currentTime) {
        if (this.state === "DIE") {
            spriteManager.animate(currentTime, this, 100, 12);
            return;
        }

        if (this.state === "IDLE") {
            spriteManager.animate(currentTime, this, 200, 4);
        }
        else if (this.state === "GETDMG")
            spriteManager.animate(currentTime, this, 100, 4);


        if (this.canAttack()) {
            for (let i = 0; i < this.entitiesToAttack.length; i++) {
                if (currentTime - this.lastAttackTime > this.attackCooldown) {
                    this.attack(this.entitiesToAttack[i]);
                    this.lastAttackTime = currentTime; // Обновляем время последней атаки
                }
            }
        }
    }

    onTouchEntity(obj) {}

    kill() {
        gameManager.kill(this);
    }

    getDamage(dmg, obj) {
        if (!this.immortal) {
            console.log("ouch!");
            this.hp -= dmg;
            if (this.hp <= 0) {
                this.state = "DIE";
                setTimeout(() => {
                    this.kill();
                }, 1200);
            }
            else {
                this.state = "GETDMG";
                soundManager.load("audio/hit2.mp3");
                setTimeout(() => {
                    if (this.state !== "DIE")
                        this.state = "IDLE";
                }, 400);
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
        e.getDamage(this.damage, this);
    }

}