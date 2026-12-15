class Money extends Item {
    constructor() {
        super();
        this.pos_x = 0;
        this.pos_y = 0;
        this.pickUpRadius = 5;
    }

    draw(ctx) {
        spriteManager.drawSprite(ctx, "sprite1168", this.pos_x, this.pos_y, "items");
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
        soundManager.load("audio/moneySound.mp3");
        gameManager.player.score += 100;
        this.kill();
    }

    kill() {
        gameManager.kill(this);
    }
}