/**
 * The Media superclass is similar to the Widget superclass. Obvious extensions
 * are Video and Audio. My immediate goal is to get an Audio Panel that can
 * replace the lame Audio "controls", as well as robust Play methods that can be
 * fed one or more audio files and play them in a sequence (sorted,
 * shuffled...).
 */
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
    constructor(id = '') {
        const element = document.createElement('audio');
        super(element, id);
        this.element = element;
        this.skip = 20;
        this.panel = document.createElement('div');
        /** define internal section to hold controls (Play, Pause, etc.) */
        const controlsSection = document.createElement('div');
        controlsSection.style.position = 'absolute';
        controlsSection.style.top = '22px';
        controlsSection.style.left = '58px';
        // controlsSection.style.top = (test) ? '14px' : '22px'; // '25px';
        // controlsSection.style.left = (test) ? '35px': '58px'; // '35px';
        const playIcon = PlaySymbol;
        const pauseIcon = PauseSymbol;
        // const playPauseIcon = PlayPauseSymbol;
        const rewindIcon = ToStartSymbol;
        const backIcon = FastBackwardSymbol;
        const forwardIcon = FastForwardSymbol;
        const endIcon = ToEndSymbol;
        const stopIcon = StopSymbol;
        /** these are the elements that will be placed into this.panel (the controlsSection) */
        const playPause = document.createElement('span');
        const rewind = document.createElement('span');
        const back = document.createElement('span');
        const forward = document.createElement('span');
        const end = document.createElement('span');
        const stop = document.createElement('span');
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
        this.panel.style.height = '38px';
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
        /** Style controls and load them into the controlsSection */
        for (const element of [rewind, back, playPause, forward, end, stop]) {
            element.style.fontSize = (element === playPause) ? '28px' : controlFontSize;
            element.style.color = controlColor;
            element.style.background = controlBackground;
            element.style.paddingLeft = controlPaddingLeft;
            element.style.cursor = pointer;
            controlsSection.append(element);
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
/**
 * ----------------------------------------------------------------------------
 * Below code is from `play-media.ts`
 * ----------------------------------------------------------------------------
 */
/** define events */
export const PlaylistLoaded = 'bait:playlist-started'; // used in wedding.ts
export const TrackPlaying = 'bait:track-started'; // used in wedding.ts
export const PlaylistEnded = 'bait:playlist-ended'; // used in wedding.ts
/**
 * Given an array of T.Playlist Objects (which may be an array with a single
 * T.Playlist object), return an array of PlaylistTracks, flattened Tracks that
 * can be combined and played in sequence.
 */
export function playlistTracks(playlists) {
    const playlistTracks = [];
    for (const playlist of playlists) {
        for (const sequencedTrack of playlist.sequence) {
            const playlistTrack = { folder: playlist.folder.toLowerCase(), file: sequencedTrack.toLowerCase() };
            playlistTracks.push(playlistTrack);
        }
    }
    return playlistTracks;
}
;
/**
 * Given a `folder` and a `file`, concatenate these two strings, separated by a
 * forward slash, to be used as a Map key in the TrackMap.
 */
export function trackMapKey(folder, file) {
    /**
     * Note: we initially tried to use a T.PlaylistTrack object as the TrackMap
     * key, but found that it was error-prone when trying to do map.get(key).
     */
    return `${folder.toLowerCase()}/${file.toLowerCase()}`;
}
/**
 * T.Playlist.sequence contains an array of audio file names to be played, whereas
 * T.Playlist.tracks contains an array of T.Track objects holding information about
 * the tracks. Not every sequenced file has a corresponding T.Track object. Here,
 * we will create a pseudo T.Track object for each file that is not included in
 * T.Playlist.tracks, to ensure that every sequenced track has at least a minimal
 * T.Track object.
 */
export function sequencedTracks(playlist) {
    const sequencedTracks = [];
    const tracksMap = new Map();
    for (const track of playlist.tracks) {
        const trackKey = track.file.toLowerCase();
        tracksMap.set(trackKey, track);
    }
    for (const sequencedTrack of playlist.sequence) {
        const file = sequencedTrack.toLowerCase();
        let track = tracksMap.get(file);
        if (!track)
            track = { file: file, title: '', performers: [], composers: [], date: '', notes: '' };
        // if (!track.title) track.title = fileTitle(sequencedTrack);
        if (!track.title)
            track.title = sequencedTrack.slice(0, sequencedTrack.lastIndexOf('.')); // remove file extension
        sequencedTracks.push(track);
    }
    return sequencedTracks;
}
/**
 * Given an array of `playlists`, return a map of T.Playlist objects keyed by
 * lowercase folder.
 */
export function playlistMap(playlists) {
    const map = new Map();
    for (const playlist of playlists) {
        const key = playlist.folder.toLowerCase();
        map.set(key, playlist);
    }
    return map;
}
/**
 * Given an array of `playlists`, return a map of sequenced T.Track objects keyed
 * by TrackMapKey.
 */
export function trackMap(playlists) {
    const map = new Map();
    for (const playlist of playlists) {
        const folder = playlist.folder.toLowerCase();
        const tracks = sequencedTracks(playlist);
        for (const track of tracks) {
            const key = trackMapKey(folder, track.file);
            map.set(key, track);
        }
    }
    return map;
}
/**
 * Given an `audioElement`, a `path` under which T.Playlist folders can be found,
 * and an array of `playlistTracks` (one or more T.Playlist objects), load and
 * play each of the audio files in sequence.
 *
 * By default, the playlist starts with track 0, but a different starting track
 * may be selected by setting the `start` parameter to a different valid number.
 * When the optional `loop` parameter is set to 'true', the entire playlist will
 * be repeated endlessly (or until the user refreshes their page).
 */
export function runPlaylists(// used in wedding.ts
audioElement, path, playlistTracks, start = 0, loop = false) {
    const playlistLoaded = new Event(PlaylistLoaded);
    const trackPlaying = new Event(TrackPlaying);
    const playlistEnded = new Event(PlaylistEnded);
    let tracks = {
        index: (start >= 0 && start < playlistTracks.length) ? start : 0,
        next: function () { this.index = (this.index + 1) % playlistTracks.length; },
        select: function () {
            const folder = playlistTracks[this.index].folder;
            const file = playlistTracks[this.index].file;
            return `${path}/${folder}/${file}`;
        }
    };
    audioElement.src = tracks.select();
    document.dispatchEvent(playlistLoaded);
    document.dispatchEvent(trackPlaying);
    audioElement.addEventListener('ended', (e) => {
        tracks.next();
        audioElement.src = tracks.select();
        if (tracks.index != 0 || loop) {
            audioElement.load();
            audioElement.play();
            document.dispatchEvent(trackPlaying);
        }
        else
            document.dispatchEvent(playlistEnded);
    });
}
/**********************************************************************************************
 * The code below is deprecated--the `runPlaylists` function above should be used instead.
***********************************************************************************************/
/**
 * Given an HTMLAudioElement and an audio file URI or an array of URIs (path
 * names), load and play each of the audio files in succession. When the
 * optional "loop" parameter is set to 'true', the complete array of audio files
 * will be repeated continuously.
 */
export function playAudio(audioElement, uris, callback, loop = false) {
    if (typeof uris == 'string')
        uris = [uris];
    const tracks = {
        uris: uris,
        index: 0,
        next: function () { this.index = (this.index + 1) % this.uris.length; },
        select: function () { return this.uris[this.index]; },
        play: function () {
            audioElement.src = tracks.select();
            audioElement.load();
            audioElement.play();
            callback(uris[tracks.index]);
        }
    };
    tracks.play();
    audioElement.addEventListener('ended', () => {
        tracks.next();
        if (tracks.index != 0 || loop)
            tracks.play();
    });
}
/**
 * Given an HTMLAudioElement and a list of audio file path names, load and
 * play each of the audio files in succession. When the optional "loop"
 * parameter is set to 'true', all tracks will be repeated continuously.
 */
export function playAudioTracks(audioElement, uris, loop = false) {
    let tracks = {
        uris: uris,
        index: 0,
        next: function () { this.index = (this.index + 1) % this.uris.length; },
        select: function () { return this.uris[this.index]; }
    };
    audioElement.src = tracks.select();
    audioElement.addEventListener('ended', (e) => {
        tracks.next();
        audioElement.src = tracks.select();
        if (tracks.index != 0 || loop) {
            audioElement.load();
            audioElement.play();
        }
    });
}
/**
 * Given an HTMLAudioElement and a single audio file URI (path name), load the
 * audio file. When the optional `play` argument is true, the audio file is
 * played immediately, otherwise the user must press the play button on the
 * audio control. When the optional `callback` function is provided (a function
 * taking a single (uri: string) argument), the function will be called when the
 * URI is played.
*/
export function play(audio, uri, play = false, callback = null) {
    audio.src = uri;
    audio.load();
    if (play)
        audio.play();
    if (callback !== null)
        callback(uri);
}
/**
 * Given an HTMLAudioElement and an audio file URI or an array of URIs (path
 * names), load and play each of the audio files in succession. When the
 * optional "loop" parameter is set to 'true', the complete array of audio files
 * will be repeated continuously.
 *
 * When the optional `callback` function is provided (a function taking a single
 * (uri: string) argument), the function will be called as each URI is played.
 */
export function playList(audio, uris, callback = null, // (uri: string) => string,
loop = false) {
    if (typeof uris == 'string')
        uris = [uris];
    const tracks = {
        uris: uris,
        index: 0,
        next: function () { this.index = (this.index + 1) % this.uris.length; },
        select: function () { return this.uris[this.index]; },
        play: function () {
            audio.src = tracks.select();
            audio.load();
            audio.play();
            if (callback !== null)
                callback(uris[tracks.index]);
        }
    };
    tracks.play();
    audio.addEventListener('ended', () => {
        tracks.next();
        if (tracks.index != 0 || loop)
            tracks.play();
    });
}
