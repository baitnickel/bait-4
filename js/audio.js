import { Page } from './lib/page.js';
import * as Fetch from './lib/fetch.js';
import { Markup } from './lib/markup.js';
import * as Media from './lib/media.js';
import * as W from './lib/widgets.js';
/**
 * This is the generic audio playlist module. It was used in June 2026 to play
 * Becca and Chris's wedding songs, a bundle of four different playlists,
 * invoked with the URL:
 * http://localhost/bait-4/index.html?page=audio&folder=wedding
 *
 * The `folder` query should specify a folder under the `AudioMediaRoot` folder
 * that contains an `IndexFile` (see the global constants below). There is a
 * command line script on the backend server called `new-playlist` (run it with
 * the "-h" option to see help information). This script will generate an index
 * file for one or more media/audio folders.
 */
const PAGE = new Page();
if (!PAGE.backendAvailable) {
    window.alert(`Cannot connect to: ${PAGE.backend}`);
    window.history.back();
}
console.log('v26.06.18.10.39');
const Subfolder = (PAGE.parameters.has('folder')) ? PAGE.parameters.get('folder') : '';
const AudioMediaRoot = (Subfolder) ? `../media/audio/${Subfolder}` : '../media/audio';
const IndexFile = '_index.json';
let Selection = { playlist: '', start: 0, log: false };
let Dialog;
let Playlist;
let PlaylistTracks;
let PlaylistMap;
let TrackMap;
/**
 * Call API to retrieve all the folders in AudioMediaRoot that contain an
 * "_index.json" file.
 */
const apiResult = await Fetch.api(`${PAGE.backend}/media/audio/playlists`);
const EligiblePlaylists = (apiResult !== null) ? apiResult : [];
console.log(EligiblePlaylists);
/**
 * Given a playlist directory name (name only, not path) fetch its IndexFile and
 * create and return a T.Playlist object.
 */
async function getPlaylist(folderName) {
    const indexFile = `${AudioMediaRoot}/${folderName}/${IndexFile}`;
    const playlist = await Fetch.json(indexFile);
    return playlist;
}
/** define document containers */
const PlaylistInfo = document.createElement('div');
const ControlsBlock = document.createElement('div');
ControlsBlock.id = 'controls-block';
const GridContainer = document.createElement('div');
GridContainer.classList.add('grid-auto2');
const TrackList = document.createElement('div');
const TrackInfo = document.createElement('div');
TrackList.classList.add('framed');
TrackInfo.classList.add('framed');
const AudioElement = document.createElement('audio');
AudioElement.controls = true;
ControlsBlock.append(AudioElement);
/** global variables for controlling the process of playing the audio files */
let CurrentFolder = '';
let CurrentPlaylistTrack = 0;
let PlaylistOffset = 0;
let SequencedTracks = [];
export function render() {
    PAGE.setTitle('Audio Playlist Console');
    Dialog = createModalDialog();
    document.body.append(Dialog.element);
    Dialog.element.showModal();
}
document.addEventListener(Media.PlaylistLoaded, () => {
    console.log(`Event: PlaylistLoaded`);
    CurrentFolder = '';
    CurrentPlaylistTrack = 0;
    PlaylistOffset = 0;
    SequencedTracks = [];
    const startingAt = (Selection.start > 0) ? `, starting with track ${Selection.start}` : '';
    const plural = (PlaylistTracks.length != 1) ? 's' : '';
    log(`PlaylistLoaded (${PlaylistTracks.length} track${plural}${startingAt})`);
});
document.addEventListener(Media.TrackPlaying, () => {
    console.log(`Event: TrackPlaying`);
    const folderKey = PlaylistTracks[CurrentPlaylistTrack].folder.toLowerCase();
    const fileKey = PlaylistTracks[CurrentPlaylistTrack].file.toLowerCase();
    const trackKey = Media.trackMapKey(folderKey, fileKey);
    const playlist = PlaylistMap.get(folderKey);
    const track = TrackMap.get(trackKey);
    if (!playlist)
        log(`unresolved folder: ${folderKey}`, true);
    if (!track)
        log(`unresolved file: ${trackKey}`, true);
    if (playlist && track) {
        const newPlaylist = playlist.folder != CurrentFolder;
        if (newPlaylist) {
            PlaylistOffset = CurrentPlaylistTrack;
            SequencedTracks = Media.sequencedTracks(playlist);
        }
        refreshInfo(playlist, SequencedTracks, newPlaylist, CurrentPlaylistTrack, PlaylistOffset);
        log(`TrackPlaying: [${CurrentPlaylistTrack}] ${playlist.folder}/${track.file}`);
        CurrentFolder = playlist.folder;
    }
    CurrentPlaylistTrack += 1;
});
document.addEventListener(Media.PlaylistEnded, () => {
    console.log(`Event: PlaylistEnded`);
    console.log('--------------------');
    window.location.reload();
    // CurrentFolder = '';
    // CurrentPlaylistTrack = 0;
    // PlaylistOffset = 0;
    // SequencedTracks = [];
    // PAGE.content.innerHTML = '<h2>Refresh Page (⌘R) to select another playlist</h2>';
    // Dialog.element.showModal();
});
function createModalDialog() {
    const dialog = new W.Dialog('Options');
    const playlist = dialog.addSelect('Playlist:', EligiblePlaylists);
    // const start = dialog.addText('Offset:', '0');
    const log = dialog.addCheckbox('Update Log:', true);
    dialog.cancelButton.addEventListener('click', () => {
        window.history.back();
    });
    dialog.confirmButton.addEventListener('click', async () => {
        console.log(`Event: ConfirmButton`);
        Selection.playlist = playlist.value;
        Selection.start = 0; // Number(start.value);
        if (isNaN(Selection.start) || Selection.start < 0)
            Selection.start = 0;
        Selection.log = log.checked;
        Playlist = await getPlaylist(Selection.playlist);
        PlaylistTracks = Media.playlistTracks([Playlist]);
        PlaylistMap = Media.playlistMap([Playlist]);
        TrackMap = Media.trackMap([Playlist]);
        PAGE.content.append(PlaylistInfo);
        PAGE.content.append(ControlsBlock);
        PAGE.content.append(GridContainer);
        GridContainer.append(TrackList);
        GridContainer.append(TrackInfo);
        console.log(CurrentPlaylistTrack);
        Media.runPlaylists(AudioElement, AudioMediaRoot, PlaylistTracks, Selection.start);
    });
    return dialog;
}
/**
 * Refresh the playlist information, track listing, and track information
 * panels.
 */
function refreshInfo(playlist, tracks, newPlaylist, currentTrack, offset) {
    /** set PlaylistInfo */
    if (newPlaylist) {
        const noteLines = [];
        noteLines.push(`## ${playlist.title}`);
        noteLines.push(`${playlist.notes}`);
        PlaylistInfo.innerHTML = Markup(noteLines.join('\n'));
    }
    /** set TrackList and TrackInfo */
    TrackList.innerHTML = '';
    TrackInfo.innerHTML = '';
    const list = document.createElement('ol');
    for (let i = 0; i < tracks.length; i += 1) {
        const item = document.createElement('li');
        item.innerText = tracks[i].title;
        if (currentTrack - offset - i == 0) {
            item.classList.add('blue');
            const noteLines = [];
            noteLines.push(`### ${tracks[i].title}`);
            const composers = PAGE.oxfordJoin(tracks[i].composers);
            if (composers)
                noteLines.push(`Written by: ${composers}`);
            if (tracks[i].date)
                noteLines.push(`Recorded: ${tracks[i].date}`);
            noteLines.push('\n'); /** blank line between title/composers and 'track.notes' */
            noteLines.push(tracks[i].notes);
            TrackInfo.innerHTML = Markup(noteLines.join('\n'));
        }
        list.append(item);
    }
    TrackList.append(list);
}
/**
 * Given a text `message`, write it to the console, treating it as an error if
 * `error` is true. When `Selection.log` is true (checked in the options
 * Dialog), copy the message to the server log file via an API call.
 */
function log(message, error = false) {
    if (error)
        console.error(message);
    else
        console.log(message);
    /** when requested via "Update Log" checkbox, write message to server log */
    if (Selection.log) {
        const logEntry = { text: message };
        Fetch.api(`${PAGE.backend}/log/`, logEntry)
            .then((response) => { if (response && response.text)
            console.log(response); });
    }
}
