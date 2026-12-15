class Entity {
    constructor() {
        this.pos_x = 0;
        this.pos_y = 0;
        this.size_x = 0;
        this.size_y = 0;
        this.speed = 0;
        this.attackRadius = 0;
        this.state = STATE.IDLE;
        this.direction = "right";
        this.immortal = false;
        this.damage = 0;
        this.giveScore = 0;
    }

}