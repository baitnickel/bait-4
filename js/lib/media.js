/**
 * The Media superclass is similar to the Widget superclass. Obvious extensions
 * are Video and Audio. My immediate goal is to get an Audio Panel that can
 * replace the lame Audio "controls", as well as robust Play methods that can be
 * fed one or more audio files and play them in a sequence (sorted,
 * shuffled...).
 */
const SVG = 'http://www.w3.org/2000/svg';
const presentation = '\ufe0e'; /** Text: '\ufe0e', Emoji: '\ufe0f' */
export const EjectSymbol = '\u23cf' + presentation;
export const FastBackwardSymbol = '\u23ea' + presentation;
export const FastForwardSymbol = '\u23e9' + presentation;
export const InformationSymbol = '\u2139' + presentation;
export const PauseSymbol = '\u23f8' + presentation;
export const PlayPauseSymbol = '\u23ef' + presentation;
export const PlaySymbol = '\u23f5' + presentation;
export const RecordSymbol = '\u23fa' + presentation;
export const RefreshSymbol = '\u1f504' + presentation;
export const ReloadSymbol = '\u1f503' + presentation;
export const RepeatOnceSymbol = '\u1f502' + presentation;
export const RepeatSymbol = '\u1f501' + presentation;
export const ReverseSymbol = '\u23f4' + presentation;
export const ShuffleSymbol = '\u1f500' + presentation;
export const StopSymbol = '\u23f9' + presentation;
export const ToEndSymbol = '\u23ed' + presentation;
export const ToStartSymbol = '\u23ee' + presentation;
export class Media {
    static odometer = 0;
    static idBase = 'Media';
    constructor(element, id = '') {
        element.id = (id) ? id : Media.nextID();
    }
    static nextID() {
        Media.odometer += 1;
        const base = Media.idBase;
        const suffix = Media.odometer.toString();
        return `${base}-${suffix}`;
    }
}
export class AudioMedia extends Media {
    element;
    skip;
    panel;
    constructor(id = '', test = false) {
        const element = document.createElement('audio');
        super(element, id);
        this.element = element;
        this.skip = 20;
        this.panel = document.createElement('div');
        /** define internal section to hold controls (Play, Pause, etc.) */
        const controlsSection = document.createElement('div');
        controlsSection.style.position = 'absolute';
        controlsSection.style.top = (test) ? '14px' : '22px'; // '25px';
        controlsSection.style.left = (test) ? '35px' : '58px'; // '35px';
        const playIcon = PlaySymbol; // '▶️'; // '▶︎'
        const pauseIcon = PauseSymbol; // '⏸️'; // '⏸';
        // const playPauseIcon = PlayPauseSymbol; // '⏯';
        const rewindIcon = ToStartSymbol; // '⏮️'; // '⏮';
        const backIcon = FastBackwardSymbol; // '⏪'; // 
        const forwardIcon = FastForwardSymbol; // = '⏩'; // 
        const endIcon = ToEndSymbol; // '⏭️'; // '⏭';
        const stopIcon = StopSymbol;
        '⏹️'; // '⏹';
        // const locationIcon = '\u2316'; // 🔆 \u2316 📌 🔖
        //TEST
        const svgImageNames = ['play-skip-back', 'play-back', 'play', 'pause', 'play-forward', 'play-skip-forward', 'stop'];
        const svgImages = [];
        const svgButtons = [];
        for (let i = 0; i < svgImageNames.length; i += 1) {
            const label = svgImageNames[i];
            const svgImage = document.createElement('img');
            // svgImage.style.color = '#0f0'; // how to set color??
            // svgImage.setAttribute('fill', '#f00'); // how to set color??
            svgImage.setAttribute('src', `images/icons/${label}-gray-circle-outline.svg`);
            svgImage.width = (label == 'play' || label == 'pause') ? 44 : 32; // a width seems to be required?
            svgImages.push(svgImage);
            const button = document.createElement('button');
            button.style.padding = '4px';
            button.style.border = 'none'; //'1px solid gray';
            button.style.backgroundColor = 'transparent';
            button.append(svgImage);
            svgButtons.push(button);
        }
        //EOT
        /** these are the elements that will be placed into this.panel (the controlsSection) */
        const playPause = document.createElement('span');
        const rewind = document.createElement('span');
        const back = document.createElement('span');
        const forward = document.createElement('span');
        const end = document.createElement('span');
        const stop = document.createElement('span');
        //TEST
        const playButton = svgButtons[svgImageNames.indexOf('play')];
        playButton.addEventListener('click', () => {
            if (this.element.paused) {
                playButton.innerHTML = '';
                playButton.append(svgImages[svgImageNames.indexOf('pause')]);
                this.element.play();
            }
            else {
                playButton.innerHTML = '';
                playButton.append(svgImages[svgImageNames.indexOf('play')]);
                this.element.pause();
            }
        });
        // const pauseButton = svgButtons[svgImages.indexOf('pause')];
        const rewindButton = svgButtons[svgImageNames.indexOf('play-skip-back')];
        const backButton = svgButtons[svgImageNames.indexOf('play-back')];
        const forwardButton = svgButtons[svgImageNames.indexOf('play-forward')];
        const endButton = svgButtons[svgImageNames.indexOf('play-skip-forward')];
        const stopButton = svgButtons[svgImageNames.indexOf('stop')];
        rewindButton.addEventListener('click', () => {
            this.element.currentTime = this.newCurrentTime(0);
        });
        backButton.addEventListener('click', () => {
            this.element.currentTime = this.newCurrentTime(this.skip);
        });
        forwardButton.addEventListener('click', () => {
            this.element.currentTime = this.newCurrentTime(this.skip, false);
        });
        endButton.addEventListener('click', () => {
            this.element.currentTime = this.newCurrentTime(0, false);
        });
        stopButton.addEventListener('click', () => {
            if (!this.element.paused)
                this.element.pause();
            this.element.currentTime = 0;
            // playPause.textContent = playIcon;
            playButton.innerHTML = '';
            playButton.append(svgImages[svgImageNames.indexOf('play')]);
        });
        //EOT
        const progressBar = document.createElement('div');
        const progressBarFill = document.createElement('div');
        const progressBarOverlay = document.createElement('div'); /** transparent bar for clicking on */
        const time = document.createElement('span');
        const duration = document.createElement('span');
        playPause.textContent = playIcon;
        rewind.textContent = rewindIcon;
        back.textContent = backIcon;
        forward.textContent = forwardIcon;
        end.textContent = endIcon;
        stop.textContent = stopIcon;
        time.textContent = formatTime(0);
        duration.textContent = formatTime(0);
        /** Event Handling */
        // time.addEventListener('click', () => {
        // 	navigator.clipboard.writeText(formatTime(this.element.currentTime));
        // });
        playPause.addEventListener('click', () => {
            if (this.element.paused) {
                playPause.textContent = pauseIcon;
                this.element.play();
            }
            else {
                playPause.textContent = playIcon;
                this.element.pause();
            }
        });
        rewind.addEventListener('click', () => {
            this.element.currentTime = this.newCurrentTime(0);
        });
        back.addEventListener('click', () => {
            this.element.currentTime = this.newCurrentTime(this.skip);
        });
        forward.addEventListener('click', () => {
            this.element.currentTime = this.newCurrentTime(this.skip, false);
        });
        end.addEventListener('click', () => {
            this.element.currentTime = this.newCurrentTime(0, false);
        });
        stop.addEventListener('click', () => {
            if (!this.element.paused)
                this.element.pause();
            this.element.currentTime = 0;
            playPause.textContent = playIcon;
        });
        /** reset currentTime when clicking on progress bar */
        progressBarOverlay.addEventListener('click', (e) => {
            const barWidth = progressBarOverlay.offsetWidth;
            const clickPoint = e.offsetX; /** returns 0 ... barWidth-1 */
            let newTime = clickPoint / barWidth * this.element.duration;
            if (newTime < 0)
                newTime = 0;
            else if (newTime > this.element.duration)
                newTime = this.element.duration;
            this.element.currentTime = newTime;
        });
        this.element.addEventListener('timeupdate', () => {
            time.textContent = formatTime(this.element.currentTime);
            const barWidth = progressBar.offsetWidth;
            progressBarFill.style.width = `${this.element.currentTime / this.element.duration * barWidth}px`;
        });
        this.element.addEventListener('loadedmetadata', () => {
            duration.textContent = formatTime(this.element.duration);
        });
        this.element.addEventListener('ended', () => {
            this.element.currentTime = 0;
            playPause.textContent = playIcon;
        });
        /** Styling */
        this.panel.style.position = 'relative';
        this.panel.style.height = (test) ? '44px' : '38px';
        this.panel.style.width = '295px';
        this.panel.style.backgroundColor = 'rgb(210,227,247)';
        this.panel.style.border = '1px solid rgb(0,0,255)';
        this.panel.style.borderRadius = '10px';
        this.panel.style.padding = '10px';
        const absolute = 'absolute';
        const timeTop = '5px';
        const barTop = '8px';
        const barLeft = '57px';
        const barHeight = '8px';
        const barWidth = '200px';
        const fontFamily = 'Verdana, Geneva, Tahoma, sans-serif';
        const timesFontSize = '11px'; // '8pt';
        const timesColor = 'rgb(0,0,0)';
        const barBorderRadius = '20px';
        const pointer = 'pointer';
        const controlFontSize = '18px'; // '14pt';
        const controlColor = 'rgb(90,90,90)';
        const controlBackground = 'none';
        const controlPaddingLeft = '16px'; // 1rem
        time.style.position = absolute;
        time.style.top = timeTop;
        time.style.left = '0px';
        time.style.width = '50px';
        time.style.fontFamily = fontFamily;
        time.style.fontSize = timesFontSize;
        time.style.textAlign = 'right';
        time.style.color = timesColor;
        // time.style.cursor = pointer;
        duration.style.position = absolute;
        duration.style.top = timeTop;
        duration.style.left = '265px';
        duration.style.fontFamily = fontFamily;
        duration.style.fontSize = timesFontSize;
        duration.style.color = timesColor;
        for (const element of [progressBar, progressBarFill, progressBarOverlay]) {
            element.style.position = absolute;
            element.style.top = barTop;
            element.style.left = barLeft;
            element.style.height = barHeight;
            element.style.borderRadius = barBorderRadius;
        }
        progressBar.style.width = barWidth;
        progressBar.style.backgroundColor = 'rgb(255,255,255)';
        progressBarFill.style.width = '0px';
        progressBarFill.style.backgroundColor = 'rgb(153,153,153)';
        progressBarOverlay.style.width = barWidth;
        progressBarOverlay.style.opacity = '0';
        progressBarOverlay.style.cursor = pointer;
        if (!test) {
            /** Style controls and load them into the controlsSection */
            for (const element of [rewind, back, playPause, forward, end, stop]) {
                element.style.fontSize = (element === playPause) ? '28px' : controlFontSize;
                element.style.color = controlColor;
                element.style.background = controlBackground;
                element.style.paddingLeft = controlPaddingLeft;
                element.style.cursor = pointer;
                controlsSection.append(element);
            }
        }
        else {
            /** Style controls and load them into the controlsSection */
            for (const element of [rewindButton, backButton, playButton, forwardButton, endButton, stopButton]) {
                element.style.border = 'none';
                // element.style.color = 'rgb(150,150,150)';
                element.style.backgroundColor = 'transparent';
                element.style.cursor = pointer;
                controlsSection.append(element);
            }
        }
        /** Load all elements into this.panel */
        for (const element of [time, progressBar, progressBarFill, progressBarOverlay, duration, controlsSection]) {
            this.panel.append(element);
        }
    }
    newCurrentTime(seconds, backwards = true) {
        let newCurrentTime = 0;
        if (!seconds && backwards)
            newCurrentTime = 0;
        else if (!seconds)
            newCurrentTime = this.element.duration - this.skip;
        else if (backwards) {
            const beforeStart = this.element.currentTime < seconds;
            newCurrentTime = (beforeStart) ? 0 : this.element.currentTime - seconds;
        }
        else {
            const afterEnd = this.element.currentTime + seconds > this.element.duration;
            newCurrentTime = (afterEnd) ? this.element.duration - this.skip : this.element.currentTime + seconds;
        }
        return newCurrentTime;
    }
}
export function audioDuration(uri) {
    return new Promise((resolve) => {
        const audio = new Audio();
        audio.preload = 'metadata';
        audio.src = uri;
        audio.onloadedmetadata = () => {
            const duration = Math.round(audio.duration);
            audio.remove();
            resolve(duration);
        };
        audio.onerror = () => resolve(0);
    });
}
/**
 * Given a number of seconds, return a formatted time string ('HH:MM:SS').
 * Return an empty string if seconds is a negative number, or if seconds is zero
 * and show0 is false.
 */
export function formatTime(seconds, show0 = true) {
    let formattedTime = '';
    seconds = Math.round(seconds);
    if (seconds > 0 || (show0 && seconds >= 0)) {
        const hours = Math.floor(seconds / 3600);
        seconds -= (hours * 3600);
        const minutes = Math.floor(seconds / 60);
        seconds -= (minutes * 60);
        formattedTime = (hours) ? `${hours}:` + `${minutes}`.padStart(2, '0') : `${minutes}`;
        formattedTime += ':' + `${seconds}`.padStart(2, '0');
    }
    return formattedTime;
}
function svgText(text) {
    // let svg = document.createElementNS(SVG, 'svg');
    // svg.setAttribute('x', coordinates.x.toString());
    // svg.setAttribute('y', coordinates.y.toString());
    // svg.setAttribute('width', coordinates.width.toString());
    // svg.setAttribute('height', coordinates.height.toString());
    let svgText = document.createElementNS(SVG, 'text');
    // svgText.setAttribute('x', Math.round(coordinates.width * .5).toString());
    // svgText.setAttribute('y', Math.round(coordinates.height * .7).toString());
    svgText.setAttribute('text-anchor', 'middle');
    svgText.setAttribute('font-family', text.fontFamily);
    svgText.setAttribute('font-size', text.fontSize.toString());
    // svgText.innerHTML = PrettyChord(text.value);
    // svg.appendChild(svgText);
    return svgText;
}
