class GoodSword extends Item {
    constructor() {
        super();
        this.pos_x = 0;
        this.pos_y = 0;
    }

    draw(ctx) {
        spriteManager.drawSprite(ctx, "goodSword", this.pos_x, this.pos_y, "items");
    }

    update(currentTime) {
        this.canBePickedUp();
    }

    onTouchEntity(obj) {}

    canBePickedUp() {
        let dx = gameManager.player.pos_x - this.pos_x + this.size_x / 2;
        let dy = gameManager.player.pos_y - this.pos_y + this.size_x / 2;
        let distanceSquared = dx * dx + dy * dy; // Квадрат расстояния

        if (distanceSquared <= this.pickUpRadius * this.pickUpRadius) {
            console.log("pickUp");
            this.pickedUp();
        }

    }

    pickedUp() {
        gameManager.player.damage = 5;
        gameManager.player.attackRadius = 15;
        this.kill();
    }

    kill() {
        gameManager.kill(this);
    }
}