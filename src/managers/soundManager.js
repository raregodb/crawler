let soundManager = {
    clips: {},
    context: new AudioContext(),
    gainNode: null,
    loaded: false,

    load: function (url) {
        let request = new XMLHttpRequest();
        request.open('GET', url, true);
        request.responseType = 'arraybuffer';
        request.onload = () => {
            this.context.decodeAudioData(request.response,
                (buffer) => {
                    this.play(buffer);
                });
        };
        request.send();
    },

    play: function (buffer) {
        let sound = this.context.createBufferSource();
        sound.buffer = buffer;
        sound.connect(this.context.destination);

        sound.start(0);
    }
}
