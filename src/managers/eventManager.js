let eventManager = {
    bind: [],
    action: [],
    jumpBlocked: false,
    attackBlocked: false,
    setup: function (canvas) {
        this.bind[87] = 'up';
        this.bind[65] = 'left';
        this.bind[83] = 'down';
        this.bind[68] = 'right';

        document.body.addEventListener("keydown", this.onKeyDown);
        document.body.addEventListener("keypress", this.onKeyPress);
        document.body.addEventListener("keyup", this.onKeyUp);
    },

    onKeyPress: function (event) {
        if (event.code === "KeyF") {
            if (!eventManager.jumpBlocked &&
                (gameManager.player.state === STATE.IDLE || gameManager.player.state === STATE.WALKING)) {
                gameManager.player.currentFrame = 1;
                gameManager.player.state = STATE.JUMPING;
                gameManager.player.jump();
                eventManager.jumpBlocked = true;
                setTimeout(function () {
                    if (gameManager.player.state !== STATE.DIE &&
                        gameManager.player.state !== STATE.ATTACKING &&
                        gameManager.player.state !== STATE.GETDMG)
                        gameManager.player.state = STATE.IDLE;
                    setTimeout(function () {eventManager.jumpBlocked = false;}, 600);}, 400 );
            }
        }
        if (event.code === "Space") {
            if (!eventManager.attackBlocked &&
                (gameManager.player.state === STATE.IDLE || gameManager.player.state === STATE.WALKING
                    || gameManager.player.state === STATE.JUMPING)) {
                gameManager.player.currentFrame = 1;
                gameManager.player.state = STATE.ATTACKING;
                gameManager.player.attack();
                eventManager.attackBlocked = true;
                setTimeout(function () {
                    if (gameManager.player.state !== STATE.DIE &&
                        gameManager.player.state !== STATE.GETDMG)
                        gameManager.player.state = STATE.IDLE;
                    setTimeout(function () {eventManager.attackBlocked = false;}, 600);}, 400 );
            }

        }
    },

    onKeyDown: function (event) {
        let action = eventManager.bind[event.keyCode];
        if (action && gameManager.player.state !== "DIE") {
            eventManager.action[action] = true;
        }
    },

    onKeyUp: function (event) {
        let action = eventManager.bind[event.keyCode];
        if (action && gameManager.player.state !== "DIE") {
            if (gameManager.player.state !== STATE.ATTACKING) {
                gameManager.player.state = STATE.IDLE;
            }
            eventManager.action[action] = false;
        }
    }
}