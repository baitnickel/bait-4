import { Page } from './lib/page.js';
import * as T from './lib/types.js';
import * as Fetch from './lib/fetch.js';
import { Markup, MarkupLine } from './lib/markup.js';
import * as Media from './lib/media.js';
import * as W from './lib/widgets.js';

/**
 * This module was used for testing, prior to the completion of the `audio`
 * module. It may not be functional anymore, and should be deleted once we are
 * sure there is no valuable code here.
 */

const PAGE = new Page();
if (!PAGE.backendAvailable) {
	window.alert(`Cannot connect to: ${PAGE.backend}`);
	window.history.back();
}

// Add an API call to retrieve all the folders in MediaFolders, marking those
// that contain an index file. If a folder that does not contain an index file
// is selected, we may want to generate one with an empty Tracks array and a
// sequence array that simply lists the audio file names. Having a list of valid
// folders will allow us to easily catch obvious Dialog entry errors.

type PlaylistGroup = { group: string, folders: string[] };
const PlaylistGroups: PlaylistGroup[] = [];
PlaylistGroups.push({ group: '1. Pre-Ceremony', folders: ['test-piano', 'test-strings'] });
PlaylistGroups.push({ group: '2. Bride Walks In', folders: ['test-strings', 'test-harp'] });
PlaylistGroups.push({ group: '3. Kiss the Bride', folders: ['test-harp', 'test-piano'] });
PlaylistGroups.push({ group: '4. Reception', folders: ['wake'] });
const PlaylistGroupValues = PlaylistGroups.map((element) => element.group);
const PlaylistGroupMap = new Map<string, string[]>();
for (const playlistGroup of PlaylistGroups) {
	PlaylistGroupMap.set(playlistGroup.group, playlistGroup.folders);
}

type Options = { playlists: string[], start: number, log: boolean };
const MediaFolders = '../media/audio';

let Selection: Options = { playlists: [], start: 0, log: false };
let Dialog: W.Dialog;
let Playlists: T.Playlist[];
let PlaylistTracks: T.PlaylistTrack[];
let PlaylistMap: Map<string, T.Playlist>; // = T.PlaylistMap(Playlists);
let TrackMap: Map<string, T.Track>; // = Media.trackMap(Playlists);

// we need to write path/folder/track.file and index number into a log file
// and support restarting from that index

async function getPlaylist(indexFile: string) {
	const playlist = await Fetch.json<T.Playlist>(indexFile);
	return playlist;
}
async function getPlaylists(selection: Options) {
	const playlists: T.Playlist[] = [];
	for (const playlistFolder of selection.playlists) {
		const indexFile = `${MediaFolders}/${playlistFolder}/_index.json`;
		const playlist = await getPlaylist(indexFile);
		playlists.push(playlist);
	}
	return playlists;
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
const MainAudioElement = document.createElement('audio');
MainAudioElement.controls = true;
ControlsBlock.append(MainAudioElement);

let CurrentFolder = '';
let CurrentPlaylistTrack = 0; // Selection.start;
let PlaylistOffset = 0;
let SequencedTracks: T.Track[] = [];

export function render() {
	PAGE.setTitle('Audio Playlist Console');
	setQuerySelection();
	// const dialog = createModalDialog();
	Dialog = createModalDialog();
	document.body.append(Dialog.element);
	Dialog.element.showModal();

	// PAGE.content.append(PlaylistInfo);
	// PAGE.content.append(ControlsBlock);
	// PAGE.content.append(GridContainer);
	// GridContainer.append(TrackList);
	// GridContainer.append(TrackInfo);
}

document.addEventListener(Media.PlaylistLoaded, () => {
	const startingAt = (Selection.start > 0) ? ` (starting with track ${Selection.start})` : '';
	log(`playlist loaded ${PlaylistTracks.length} tracks${startingAt}`);
});

document.addEventListener(Media.TrackPlaying, () => {
	const folderKey = PlaylistTracks[CurrentPlaylistTrack].folder.toLowerCase();
	const fileKey = PlaylistTracks[CurrentPlaylistTrack].file.toLowerCase();
	const trackKey = Media.trackMapKey(folderKey, fileKey);
	const playlist = PlaylistMap.get(folderKey);
	const track = TrackMap.get(trackKey);
	if (!playlist) log(`unresolved folder: ${folderKey}`, true);
	if (!track) log(`unresolved file: ${trackKey}`, true);
	if (playlist && track) {
		const newPlaylist = playlist.folder != CurrentFolder;
		if (newPlaylist) {
			PlaylistOffset = CurrentPlaylistTrack;
			SequencedTracks = Media.sequencedTracks(playlist);
		}
		refreshInfo(playlist, SequencedTracks, newPlaylist, CurrentPlaylistTrack, PlaylistOffset);
		log(`track: [${CurrentPlaylistTrack}] ${playlist.folder}/${track.file}`)
		CurrentFolder = playlist.folder;
	}
	CurrentPlaylistTrack += 1;
});

document.addEventListener(Media.PlaylistEnded, () => {
	// PlaylistInfo.innerHTML = '';
	// TrackList.innerHTML = '';
	// TrackInfo.innerHTML = '';
	log(`playlist ended`);
	CurrentPlaylistTrack = 0; // questionable, but clicking the play button again will not report track 0 
	PAGE.content.innerHTML = '';
	Dialog.element.showModal();
});

function refreshInfo(playlist: T.Playlist, tracks: T.Track[], newPlaylist: boolean, currentTrack: number, offset: number) {
	/** set PlaylistInfo */
	if (newPlaylist) {
		const noteLines: string[] = [];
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
			const noteLines: string [] = [];
			noteLines.push(`### ${tracks[i].title}`);
			const composers = PAGE.oxfordJoin(tracks[i].composers);
			if (composers) noteLines.push(`Written by: ${composers}`);
			if (tracks[i].date) noteLines.push(`Recorded: ${tracks[i].date}`);
			noteLines.push('\n'); /** blank line between title/composers and 'track.notes' */
			noteLines.push(tracks[i].notes);
			TrackInfo.innerHTML = Markup(noteLines.join('\n'));
		}
		list.append(item);
	}
	TrackList.append(list);
}

function setQuerySelection() {
	// const testPlaylists = ['test-piano', 'test-strings', 'test-harp'];
	// Selection.playlists = testPlaylists;
	Selection.playlists = [];
	Selection.log = PAGE.parameters.has('log');
	Selection.start = Number(PAGE.parameters.get('start'));
	if (isNaN(Selection.start) || Selection.start < 0) Selection.start = 0;
	const folders = PAGE.parameters.get('folders');
	if (folders) {
		Selection.playlists = [];
		for (let folder of folders.split(',')) {
			folder = folder.trim();
			if (folder) Selection.playlists.push(folder);
		}
	}
}

function createModalDialog() {
	const dialog = new W.Dialog('Options');
	const playlistGroup = dialog.addSelect('Playlist:', PlaylistGroupValues);
	const start = dialog.addText('Offset:', '0');
	const log = dialog.addCheckbox('Update Log:', false);
	// const folders = '';

	dialog.cancelButton.addEventListener('click', () => {
		window.history.back();
	});
	dialog.confirmButton.addEventListener('click', async () => {
		// if (folders) {
		// 	Selection.playlists = [];
		// 	for (let folder of folders.value.split(/\s+/)) {
		// 		folder = folder.trim();
		// 		if (folder) Selection.playlists.push(folder);
		// 	}
		// }
		const folders = PlaylistGroupMap.get(playlistGroup.value);
		if (folders !== undefined) Selection.playlists = folders;
		console.log(`folders: ${folders}`);

		Selection.start = Number(start.value);
		if (isNaN(Selection.start) || Selection.start < 0) Selection.start = 0;
		Selection.log = log.checked;
		Playlists = await getPlaylists(Selection);
		PlaylistTracks = Media.playlistTracks(Playlists);
		PlaylistMap = Media.playlistMap(Playlists);
		TrackMap = Media.trackMap(Playlists);

		PAGE.content.append(PlaylistInfo);
		PAGE.content.append(ControlsBlock);
		PAGE.content.append(GridContainer);
		GridContainer.append(TrackList);
		GridContainer.append(TrackInfo);

		Media.runPlaylists(MainAudioElement, MediaFolders, PlaylistTracks, Selection.start);
	});
	return dialog;
}

function log(message: string, error = false) {
	if (error) console.error(message);
	else console.log(message);

	if (Selection.log) {
		const logEntry: T.LogEntry = { text: message };
		Fetch.api<T.LogEntry>(`${PAGE.backend}/log/`, logEntry)
			.then((response) => { if (response && response.text) console.log(response) }
		);
	}
}
