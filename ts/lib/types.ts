/**
 * General Type definitions used by both command line scripts and website code.
 * Also contains functions--it is not to be regarded as merely a type
 * declarations file.
 * 
 * @todo
 * - define `uri` as an extension of string, enforce valid URI
 */

/**
 * Given any data object, return its type as a string:
 * 'null', 'undefined', 'string', 'number', 'boolean',
 * 'bigint', 'symbol', 'function', 'object', 'array',
 * 'map'.
 */
export function Type(data: any) {
	let type: string;
	if (data === null) type = 'null';
    else if (Array.isArray(data)) type = 'array';
    else if (data instanceof Map) type = 'map';
    else type = typeof data;
	return type.toLowerCase();
}

/**
 * Given an array of object property values, converted to strings if necessary,
 * return a "key" string. Represent missing values with the empty string ('').
 * Properties should be selected for the purpose of generating unique keys.
 * 
 * E.g.: songKey = ObjectKey([song.title, song.artist]);
 */
export function ObjectKey(properties: string[]) {
	const keySegments: string[] = [];
	const connector = '+';
	for (let property of properties) {
		let keySegment = '';
		property = property.replace(/\'/g, ''); /* remove apostrophes */
		let words = property.split(/[\s\W_]/); /* break words on space and non-alphanumeric */
		words.forEach(word => {
			word = word.toLowerCase().trim();
			if (word) {
				word = word[0].toUpperCase() + word.substring(1);
				keySegment += word;
			}
		});
		keySegments.push(keySegment);
	}
	return keySegments.join(connector);
}

/**
 * File types (based on extensions).
 */
export const Extension = /\.[^\.]+$/;
export const ImageExtensions = ['bmp','gif','heic','jpeg','jpg','png','svg','tiff']; // deprecate export?
export const AudioExtensions = ['aac','aiff','alac','au','flac','m4a','mp3','wav'];  // deprecate export?
const VideoExtensions = ['m4v','m4p','m4v','mov','mp4','mpeg','mpg','mpv','qt','wmv'];
const MarkdownExtensions = ['md'];
const JsonExtensions = ['json'];
const YamlExtensions = ['yml','yaml'];

function FileType(pathName: string, extensions: string[]) {
	const extensionDot = pathName.search(Extension);
	const extension = (extensionDot >= 0) ? pathName.slice(extensionDot + 1) : '';
	return (extensions.includes(extension.toLowerCase()));
}
export function IsImageFile(pathName: string) {
	return FileType(pathName, ImageExtensions);
}
export function IsAudioFile(pathName: string) {
	return FileType(pathName, AudioExtensions);
}
export function IsVideoFile(pathName: string) {
	return FileType(pathName, VideoExtensions);
}
export function IsMarkdownFile(pathName: string) {
	return FileType(pathName, MarkdownExtensions);
}
export function IsJsonFile(pathName: string) {
	return FileType(pathName, JsonExtensions);
}
export function IsYamlFile(pathName: string) {
	return FileType(pathName, YamlExtensions);
}

/**
 * Given a `date` (and an optional `format`) return a string representing the
 * date. The default format is 0.
 * 
 * Formats:
 * - 0: 2024-02-01T22:35:51.175Z  (toISOString)
 * - 1: Thu Feb 01 2024 14:35:51 GMT-0800 (Pacific Standard Time)  (toString)
 * - 2: 2024-02-01 14:35:51
 * - 3: 2024-02-01 14:35
 * - 4: Thursday, February 1, 2024 2:35pm
 * - 5: February 1, 2024 2:35pm
 * - 6: Thu Feb 1, 2024 2:35pm
 * - 7: Feb 1, 2024 2:35pm
 * - 8: Feb 1, 2024
 * - 9: Thu Feb 1, 2024
 * - 10: Feb 2024
 * - 11: 2024
 * - 12: Thu Feb 1, 2024 2:35:51pm
 * - 13: Thu 2/1
 * - 14: 2024-02-01 Thu
 */
export function DateString(date: Date, format = 0) {
	if (format == 0) return date.toISOString();
	if (format == 1) return date.toString();
	const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
	const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
	const mon = months[date.getMonth()];
	const mo = mon.slice(0, 3); 
	const weekday = weekdays[date.getDay()];
	const wd = weekday.slice(0, 3);
	const year = date.getFullYear().toString().padStart(2, '0');
	const m = (date.getMonth() + 1).toString();
	const month = m.padStart(2, '0');
	const d = date.getDate().toString();
	const day = d.padStart(2, '0');
	const hour = date.getHours().toString().padStart(2, '0');
	const minute = date.getMinutes().toString().padStart(2, '0');
	const second = date.getSeconds().toString().padStart(2, '0');
	if (format == 2) return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
	if (format == 3) return `${year}-${month}-${day} ${hour}:${minute}`;

	let h = date.getHours();
	const amPm = (h < 12) ? 'am' : 'pm';
	if (h > 12) h -= 12;
	else if (h == 0) h = 12;
	if (format == 4) return `${weekday}, ${mon} ${d}, ${year} ${h}:${minute}${amPm}`;
	if (format == 5) return `${mon} ${d}, ${year} ${h}:${minute}${amPm}`;
	if (format == 6) return `${wd} ${mo} ${d}, ${year} ${h}:${minute}${amPm}`;
	if (format == 7) return `${mo} ${d}, ${year} ${h}:${minute}${amPm}`;
	if (format == 8) return `${mo} ${d}, ${year}`;
	if (format == 9) return `${wd} ${mo} ${d}, ${year}`;
	if (format == 10) return `${mo} ${year}`;
	if (format == 11) return `${year}`;
	if (format == 12) return `${wd} ${mo} ${d}, ${year} ${h}:${minute}:${second}${amPm}`;
	if (format == 13) return `${wd} ${m}/${d}`;
	if (format == 14) return `${year}-${month}-${day} ${wd}`;
	return date.toISOString(); // default
}

/**
 * Given a string of `text`, return the text in the form of a title, where case
 * (upper/lower) is adjusted according to standard rules (as defined here).
 * 
 * - Capitalize the first word and the last word
 * - Capitalize nouns, pronouns, adjectives, verbs, adverbs, subordinating conjunctions
 * - Do not capitalize articles, prepositions, coordinating conjunctions
 * - (Capitalize words of 4 or more characters ... ignoring this rule for now)
 * 
 * If `sortable` is true, remove leading "a", "an", or "the" and convert text to
 * lowercase.
 */
export function Title(text: string, sortable = false) {
	let title = '';
	const lowerWords = ['a', 'an', 'and', 'at', 'nor', 'of', 'or', 'the', 'with'];
	const words = text.trim().split(/\s+/);
	if (sortable && ['a', 'an', 'the'].includes(words[0].toLowerCase())) words.shift();
	const adjustedWords: string[] = [];
	for (let i = 0; i < words.length; i += 1) {
		let word = words[i];
		const firstWord = (i == 0);
		const lastWord = (i == (words.length - 1));
		const lowerWord = lowerWords.includes(word);
		const letters = word.split('');
		let firstLetter = letters[0];
		if (firstWord || lastWord || !lowerWord) firstLetter = firstLetter.toUpperCase();
		word = firstLetter + word.substring(1);
		adjustedWords.push(word);
	}
	title = adjustedWords.join(' ');
	if (sortable) title = title.toLowerCase();
	return title;
}

/**
 * Alternative to `number.toFixed(2)`. Use the host default language with
 * options for number formatting, e.g., to add thousands commas.
 */
export function Dollars(number: number) {
	/* Might also use Unicode's small dollar sign ('\uFE69'), but this appears to force monospace fonts. */
	return '$' + number.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})
}

// File.created, File.modified, File.accessed--all must be numbers (milliseconds).
// Use primitives for any data that may be converted to JSON!
/**
 * For Stats details, see:
 * https://nodejs.org/docs/latest-v16.x/api/fs.html#class-fsstats
 *
 * We are not adding all FS.Stats values here--only the ones that we are likely
 * to use. Add additional ones as needed.
 */
export type File = {
	name: string,          /* file name without extension */
	base: string,          /* file name with extension */
	extension: string,     /* file extension including "." converted to lowercase */
	path: string,          /* full file path */
	dirname: string,       /* full directory name without file name */
	isFile: boolean,       /* true if regular file */
	isDirectory: boolean,  /* true if directory */
	created: Date,         /* Date created */
	modified: Date,        /* Date modified */
	accessed: Date,        /* Date accessed */
	size: number,          /* number of bytes */
	hash: string,          /* SHA hash */
}

/**
 * File Information is read from the OS file data and YAML metadata. These are
 * used determine how to sync files between the source and target systems.
*/
export type FileStats = {
	id: number;
	access: number;
	revision: number; /* Date.valueOf(); */
}

/** General purpose object representing a Quote */
export type Quote = {
	text: string;
	attribution: string;
	note: string;
	date: string; /* Date.toISOString() */
	source: string;
}

/**
 * The ArticleProperties are the values that will be written to the articles
 * index file.
 */
export type ArticleProperties = {
	id: number;
	access: number;
	revision: number;
	aliases: string[];
	tags: string[];
}

/**
 * Markdown files intended for website display will have most, if not all, of
 * the properties declared in this type. All values are strings to simplify
 * metadata preprocessing, though some may require string versions of other
 * types, i.e., numbers, booleans, etc.
 */
export type Metadata = {
	aliases: string[];
	tags: string[];
	id: string;
	access: string;
	title: string;
	artist: string;
}

/**
 * Fakesheet files contain special YAML metadata, some of which is used in
 * lookup functionality in the frontend.
 */
export type FakesheetLookups = {
	title: string;
	artist: string;
}

/** for I Ching frontend page */
export type HexagramText = {     // bait-3: IChingTexts
	commentary: string[];
	verse: string[];
}
export type IChingName = {      // bait-3: Descriptor
	chinese: string;
	english: string;
	script: string;
}
export type Hexagram = {
	chapter: number;
	character: string; /** unicode character representing hexagram lines */
	commentary: string[];
	image: HexagramText;
	judgment: HexagramText;
	lines: HexagramText[];
	name: IChingName;
}
export type IChing = {            // bait-3: IChingData
	attribution: string;
	hexagrams: Hexagram[];
	trigrams: IChingName[];
}
export type Radical = {
	unicode: number;
	character_name: string;  // bait-3: characterName
	definitions: string[];
	positive: boolean|null;  // bait-3: boolean only
}

/** for `timeline` query frontend  */
export const AccessTypes = ['All', 'Public', 'Personal', 'Private'];
export type TimelineOptions = {
	source: string; /** path of file containing raw data */
	from: string;  /** Time string, e.g. '12/31/1999' */
	until: string; /** Time string, e.g. '1/1/2000' */
	keywords: string;
	accessTypes: string;
	birthdate: string;
	sortAscending: boolean;
}

/** for `timeline` API */
export type Moment = { /** for upgrades Timeline code 2026-10-23 */
	id: string;
	value: number; /** milliseconds */
	access: number; /** e.g., 0: private, 1: family, 2: public */
	circa: boolean; /** approximation ... do we need `earliest` and/or `latest` range? */
	description: string;
	note: string; /** e.g., placed in braces with description */
}
export type Era = {
	firstId: string;
	lastId: string;
	description: string;
}

/** for `media/images` API */
export type MediaImageData = {
	album: string;
	filePaths: string[];
}

/** for `media/audio` API */
export type MediaAudioData = {
	playlist: string;
	filePaths: string[];
}

/** for media.ts ... were exported from play-media (e.g., for wedding.ts) */
/** define types for the JSON data */
export type Track = { // used in wedding.ts
	file: string;
	title: string;
	performers: string[];
	composers: string[];
	date: string;
	notes: string;
};
export type Playlist = { // used in wedding.ts
	folder: string,
	title: string,
	image: string,
	notes: string,
	sequence: string[],
	tracks: Track[],
};
/** a flattened object, merged Playlists */
export type PlaylistTrack = { // used in wedding.ts
	folder: string,
	file: string, /** file names (URLs) cannot contain the hash (#) character! */
};


/** for `threads` API */
export type ThreadQuery = {
	root: string;
	tags: string[];
}
export type ThreadPassage = {
	file: File|null;
	section: number;
	tag: string;
	text: string;
}

/** for `/media/audio/durations` API */
export type MediaDuration = {
	fileName: string, /** typically file name without extension */
	seconds: number,
};

/** for `/media/talks` API */
export type TalkNotes = {
	name: string,
	date: number,
	section: number,
	lines: string[],
}
export type TalkRecord = {
	title: string,
	extension: string,
	duration: number,
	categories: string[],
	notes: TalkNotes[], // not compatible with T.NoteSection (sequence, heading, lines[])
	type: string,
	performers: string,
	begins: string,
	ends: string
	playCount: number,
	lastPlayed: number,
}

/** for `log` API */
export type LogEntry = {
	text: string;
}

/** for `annotations` API */
export type Annotation = {
	date: string;
	query: string;
	title: string;
	id: number|null;
	note: string;
}
