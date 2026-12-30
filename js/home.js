import { Page, getCookies } from './lib/page.js';
import * as T from './lib/types.js';
import * as Fetch from './lib/fetch.js';
import * as Datasets from './lib/datasets.js';
import * as MD from './lib/md.js';
import { Markup, MarkupLine } from './lib/markup.js';
import * as W from './lib/widgets.js';
import { Time } from './lib/time.js';
import { Park } from './lib/parks.js';
import { Instrument, Chord, SPN } from './lib/fakesheet.js';
import * as PlayAudio from './lib/play-audio.js';
import * as Media from './lib/media.js';
const PAGE = new Page();
const IndicesPath = `${PAGE.site}/Indices`;
const Articles = await Fetch.map(`${IndicesPath}/articles.json`);
const QuotesPath = `${PAGE.site}/Indices/quotes.json`;
const HomeTextFile = 'Content/Home.md';
const HomeTextPath = `${PAGE.site}/${HomeTextFile}`;
const Quotes = await Fetch.map(QuotesPath);
const HomeText = await Fetch.text(HomeTextPath);
export function render() {
    PAGE.setTitle('Home');
    /** get a random quote */
    const keys = Array.from(Quotes.keys());
    const randomKey = keys[Math.floor(Math.random() * keys.length)];
    const randomQuote = Quotes.get(randomKey);
    const quoteElement = document.createElement('div');
    quoteElement.className = 'quote';
    const textParagraph = document.createElement('p');
    textParagraph.className = 'text';
    textParagraph.innerHTML = MarkupLine(`"${randomQuote.text}"`, 'etm');
    const attributionNote = (randomQuote.note) ? `${randomQuote.attribution} (${randomQuote.note})` : randomQuote.attribution;
    const attributionParagraph = document.createElement('p');
    attributionParagraph.className = 'attribution';
    attributionParagraph.innerHTML = '~ ' + MarkupLine(attributionNote, 'etm');
    quoteElement.append(textParagraph);
    quoteElement.append(attributionParagraph);
    quoteElement.addEventListener('click', () => {
        console.log('quoteElement clicked');
        if (window.confirm('Copy quote to clipboard?')) {
            let quote = `"${randomQuote.text}" ~ ${randomQuote.attribution}`;
            if (randomQuote.note)
                quote += ` (${randomQuote.note})`;
            navigator.clipboard.writeText(quote);
        }
    });
    PAGE.content.append(quoteElement);
    const ArticleText = PAGE.appendContent('#Article');
    const markdown = new MD.Markdown(HomeText);
    PAGE.articleID = (markdown.metadata && 'id' in markdown.metadata) ? markdown.metadata['id'] : null;
    /** adding heading above text, below quote */
    ArticleText.innerHTML = Markup('# Home\n' + markdown.text);
    /** display the file's revision date in the footer */
    let revision = null;
    if (Articles.has(HomeTextFile)) {
        const articleProperties = Articles.get(HomeTextFile);
        revision = articleProperties.revision;
    }
    PAGE.displayFooter(revision);
    /**
     * Test functions are enabled when running locally. Tester functions must
     * have one parameter, an HTMLDivElement (as defined in type `TestFunction`)
     * and must return void.
     */
    if (PAGE.local) {
        const testContent = document.createElement('div');
        testContent.id = 'test-content';
        PAGE.content.after(testContent);
        const testButtons = document.createElement('div');
        testButtons.className = 'grid-buttons';
        testContent.append(testButtons);
        const testOutput = document.createElement('div');
        testOutput.style.marginTop = '1rem';
        testContent.append(testOutput);
        const testers = [];
        testers.push({ name: 'URI', function: testURI });
        // testers.push( { name: 'SVG', function: testSVG } );
        testers.push({ name: 'Chord', function: testChord });
        testers.push({ name: 'MIDI Notes', function: testMidiNotes });
        testers.push({ name: 'Table', function: testTable });
        testers.push({ name: 'Park', function: testPark });
        testers.push({ name: 'Times', function: testTimes });
        testers.push({ name: 'UTC', function: testUTC });
        testers.push({ name: 'Audio', function: testAudio });
        testers.push({ name: 'Talk Time', function: testTalkTimes });
        // testers.push( { name: 'IP', function: testIP } );
        testers.push({ name: 'Dialog', function: testDialog });
        // testers.push( { name: 'Radio', function: testRadio } );
        testers.push({ name: 'Grid', function: gridTest });
        testers.push({ name: 'Flex', function: flexTest });
        // testers.push( { name: 'Spinner', function: testSpinner } );
        testers.push({ name: 'Images', function: testImages });
        // testers.push( { name: 'Map', function: testMap } );
        testers.push({ name: 'Markdown', function: testMarkdown });
        // testers.push( { name: 'YAML', function: testYaml } );
        // testers.push( { name: 'Email', function: testEmail } );
        // testers.push( { name: 'Cookies', function: testCookies } );
        testers.push({ name: 'Words', function: testWords });
        testers.push({ name: 'Moments', function: testMoments });
        testers.push({ name: 'Button Labels', function: testButtonLabels });
        if (PAGE.backendAvailable) {
            testers.push({ name: 'Fetch.api', function: testFetchAPI });
        }
        const recycle = document.createElement('button');
        recycle.innerHTML = '↻';
        recycle.style['backgroundColor'] = '#0000';
        recycle.style['border'] = '0';
        recycle.addEventListener('click', () => { testOutput.innerHTML = ''; });
        testButtons.append(recycle);
        for (const tester of testers) {
            const button = document.createElement('button');
            button.innerText = tester.name;
            button.addEventListener('click', () => {
                PAGE.content.remove();
                testOutput.innerHTML = '';
                tester.function(testOutput);
            });
            testButtons.append(button);
        }
    }
}
function flexTest(testOutput) {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexWrap = 'wrap';
    container.style.gap = '8px';
    container.style.justifyContent = 'center';
    container.style.height = '80px';
    container.style.width = '300px';
    container.style.backgroundColor = '#d2e3f7';
    container.style.border = '1px solid #0000ff';
    container.style.borderRadius = '10px';
    const timeValue = '0:00';
    const durationValue = '1:02:03';
    const timesFontSize = '11px';
    const fontFamily = 'Verdana, Geneva, Tahoma, sans-serif';
    const topRowHeight = '15px';
    const controlFontSize = '18px'; // '14pt';
    const time = document.createElement('span');
    const progressBar = document.createElement('div');
    // const progressBarFill = document.createElement('div');
    // const progressBarOverlay = document.createElement('div'); /** clickable */
    const duration = document.createElement('span');
    time.style.width = '50px';
    time.style.height = topRowHeight;
    time.style.backgroundColor = '#ccc';
    time.style.fontFamily = fontFamily;
    time.style.fontSize = timesFontSize;
    time.style.textAlign = 'right'; // alignItems = 'right';
    time.append(timeValue);
    progressBar.style.width = '170px';
    progressBar.style.height = topRowHeight;
    progressBar.style.backgroundColor = '#999';
    duration.style.width = '50px';
    duration.style.height = topRowHeight;
    duration.style.backgroundColor = '#ccc';
    duration.style.fontFamily = fontFamily;
    duration.style.fontSize = timesFontSize;
    duration.append(durationValue);
    container.append(time, progressBar, duration);
    // ☐ ▷ □
    const playIcon = '▶️';
    const pauseIcon = '⏸';
    const rewindIcon = '⏮';
    const backIcon = '⏪';
    const forwardIcon = '⏩';
    const endIcon = '⏭';
    const stopIcon = '⏹';
    const playPause = document.createElement('button');
    const rewind = document.createElement('button');
    const back = document.createElement('button');
    const forward = document.createElement('button');
    const end = document.createElement('button');
    const stop = document.createElement('button');
    playPause.innerText = playIcon;
    rewind.textContent = rewindIcon;
    back.textContent = backIcon;
    forward.textContent = forwardIcon;
    end.textContent = endIcon;
    stop.textContent = stopIcon;
    for (const element of [rewind, back, playPause, forward, end, stop]) {
        element.style.fontSize = (element === playPause) ? '28px' : controlFontSize;
        element.style.background = 'transparent';
        element.style.cursor = 'pointer';
        container.append(element);
    }
    testOutput.append(container);
}
function testButtonLabels(testOutput) {
    const textLabels = ['▶️', '⏸', '⏹'];
    for (const textLabel of textLabels) {
        const button = document.createElement('button');
        button.style.marginLeft = '1em';
        button.style.border = 'none';
        button.style.backgroundColor = 'transparent';
        button.textContent = textLabel;
        button.addEventListener('click', () => { alert(`${textLabel}!`); });
        testOutput.append(button);
    }
    const svgLabels = ['play', 'pause', 'stop'];
    for (const svgLabel of svgLabels) {
        const svgImage = document.createElement('img');
        svgImage.setAttribute('src', `images/icons/${svgLabel}-circle-outline.svg`);
        svgImage.width = 16; // a width seems to be required?
        const button = document.createElement('button');
        button.style.marginLeft = '1em';
        button.style.border = 'none';
        button.style.backgroundColor = 'transparent';
        button.append(svgImage);
        button.addEventListener('click', () => { alert(`${svgLabel}!`); });
        testOutput.append(button);
    }
    const paragraph = document.createElement('p');
    paragraph.style.fontSize = '20px';
    paragraph.style.fontFamily = 'monospace'; // 'sans-serif';
    // paragraph.textContent = '▶︎ ⏸ ◼︎ ⏮ ⏭ ▶️ ⏸️ ⏹️ ⏮️ ⏪️ ⏩️ ⏭️';
    const lines = [];
    lines.push(`${Media.PlaySymbol} Play`);
    lines.push(`${Media.PauseSymbol} Pause`);
    lines.push(`${Media.PlayPauseSymbol} PlayPause`);
    lines.push(`${Media.ReverseSymbol} Reverse`);
    lines.push(`${Media.StopSymbol} Stop`);
    lines.push(`${Media.FastBackwardSymbol} FastBack`);
    lines.push(`${Media.FastForwardSymbol} FastForward`);
    lines.push(`${Media.ToStartSymbol} ToStart`);
    lines.push(`${Media.ToEndSymbol} ToEnd`);
    lines.push(`${Media.RecordSymbol} Record`);
    lines.push(`${Media.EjectSymbol} Eject`);
    lines.push(`${Media.InformationSymbol} Information`);
    lines.push(`${Media.ShuffleSymbol} Shuffle`);
    lines.push(`${Media.RepeatSymbol} Repeat`);
    lines.push(`${Media.RepeatOnceSymbol} RepeatOnce`);
    lines.push(`${Media.ReloadSymbol} Reload`);
    lines.push(`${Media.RefreshSymbol} Refresh`);
    paragraph.innerHTML = lines.join('<br>');
    testOutput.append(paragraph);
}
function testURI(testOutput) {
    const IMAGE_PATTERN = /!\[(.*?)\]\((.*?)\)/g;
    const LINK_PATTERN = /(?<!!)\[(.*?)]\((.*?)\)/; /* lookbehind assertion prevents image pattern match */
    // const LINK_PATTERN = /(?<!!)\[(.*?)]\((.*)\)/; /* lookbehind assertion prevents image pattern match */
    const lines = [];
    lines.push('first [bindu](https://en.wikipedia.org/wiki/Bindu_(symbol)): Hindu point (comment)');
    lines.push('second [two](https://baitnickel.com/(test)/x/y/(z)): fake');
    lines.push('multi [prime](https://baitnickel.com/a/b/c) and [secondary](https://baitnickel.com/d/e/f)');
    const paragraph = document.createElement('p');
    const output = [];
    for (const line of lines) {
        const newLine = markupLinks(line, [LINK_PATTERN]);
        output.push(newLine);
    }
    paragraph.innerHTML = output.join('<br>');
    testOutput.append(paragraph);
}
function markupLinks(segment, patterns) {
    const LINK_TAG = 'a';
    // const patterns = [LINK_PATTERN, WIKILINK_PATTERN]; /* support both standard markdown links and wikilinks */
    for (const pattern of patterns) {
        const globalPattern = new RegExp(pattern, 'g');
        const links = segment.match(globalPattern); /* get all links in the segment */
        if (links) {
            for (const link of links) {
                const components = link.match(pattern); /* get this link's components (label and uri) */
                if (components) {
                    let label = components[1];
                    let uri = components[2];
                    // if (pattern.toString() === WIKILINK_PATTERN.toString()) {
                    // 	label = components[2];
                    // 	uri = components[1];
                    // }
                    // if (!EXTERNAL_LINK.test(uri)) {
                    // 	const originPathname = `${window.location.origin}${window.location.pathname}`; /** URL preceding query */
                    // 	const page = 'articles'; //### hardcoding - should be a function of the Article type
                    // 	const query = `page=${page}&path=${uri}`;
                    // 	uri = `${originPathname}?${query}`;
                    // 	uri = encodeURI(uri);
                    // }
                    segment = segment.replace(link, `<${LINK_TAG} href="${uri}">${label}</${LINK_TAG}>`);
                }
            }
        }
    }
    return segment;
}
// function testSVG(testOutput: HTMLDivElement) {
// 	const fretWidth = 40; /** this determines the scale of everything. 25...50 is a reasonable range */
// 	const fretHeight = fretWidth * 1.5;
// 	const strings = 6;
// 	const frets = 5;
// 	const fretNumberWidth = Math.round(fretWidth * .75);
// 	const fretMargin = Math.round(fretWidth / 2);
// 	const gridWidth = fretWidth * (strings - 1);
// 	const gridHeight = fretHeight * frets + fretMargin; /** fretMargin adds margin on bottom (necessary?) */
// 	const gridCenter = Math.round(gridWidth / 2);
// 	const nameHeight = Math.round(fretHeight * .75);
// 	const nutHeight = Math.round(fretHeight / 4);
// 	const width = fretNumberWidth + (fretMargin * 2) + gridWidth;
// 	const height = nameHeight + nutHeight + gridHeight;
// 	const svg = new G.SVG(width, height, 'red');
// 	const gridPoint = new DOMRect(0, 0, fretNumberWidth + fretMargin, nameHeight + nutHeight);
// 	const namePoint = new DOMPoint(gridPoint.x + gridCenter, Math.round(nameHeight / 3 * 2));
// 	/** initialize the nut mark elements (one for each string, 6th thru 1st) */
// 	const nutMarks: SVGTextElement[] = [];
// 	for (let string = 0; string < strings; string += 1) {
// 		const x = gridPoint.x + (string * fretWidth);
// 		const y = nameHeight + Math.round(nutHeight / 3 * 2);
// 		const point = new DOMPoint(x, y);
// 		nutMarks.push(svg.addText(point, 'middle', {value: '', fontSize: fretHeight / 4, fontFamily: 'sans-serif'}));
// 	}
// 	/** initialize the fret number elements (one for each fret relative to the top fret) */
// 	const fretNumbers: SVGTextElement[] = [];
// 	for (let fret = 0; fret < frets; fret += 1) {
// 		const x = fretNumberWidth;
// 		const y = nameHeight + nutHeight + Math.round(fretHeight / 2) + (fret * fretHeight);
// 		const point = new DOMPoint(x, y);
// 		fretNumbers.push(svg.addText(point, 'end', {value: '', fontSize: fretHeight / 4, fontFamily: 'sans-serif'}));
// 	}
// 	svg.addGrid(gridPoint, strings - 1, frets, fretWidth, fretHeight);
// 	svg.addText(namePoint, 'middle', {value: 'G13add9', fontSize: fretHeight / 3, fontFamily: 'sans-serif'});
// 	nutMarks[0].innerHTML = 'x';
// 	fretNumbers[2].innerHTML = '3';
// 	// /** add fret number vertical strip centered to the left of the grid */
// 	// for (let fret = 0; fret < frets; fret += 1) {
// 	// 	const point = new G.Point(fretNumberPoint.x, fretNumberPoint.y + (fret * fretHeight));
// 	// 	const fretNumber = fret + 1;
// 	// 	let dots = '';
// 	// 	if ([3,5,7,9,15,17,19,21].includes(fretNumber)) dots = '\u2802';
// 	// 	else if (fretNumber == 12) dots = '\u2805';
// 	// 	const fretMark = `${dots}${fretNumber}`;
// 	// 	svg.addText(point, 'end', {value: fretMark, fontSize: fretHeight / 4, fontFamily: 'sans-serif'});
// 	// }
// 	// /** add nut x and o horizontal strip centered above the grid */
// 	// for (let string = 0; string < strings; string += 1) {
// 	// 	const point = new G.Point(nutPoint.x + (string * fretWidth), nutPoint.y);
// 	// 	const nutMarks = ['o', 'x']; // ['\u25CB', '\u00D7']; // (25CB) (26AC) (2B58)
// 	// 	const nutMark = nutMarks[string % 2];
// 	// 	svg.addText(point, 'middle', {value: nutMark, fontSize: fretHeight / 4, fontFamily: 'sans-serif'});
// 	// }
// 	const paragraph = document.createElement('p');
// 	paragraph.append(svg.element);
// 	testOutput.append(paragraph);
// }
async function testChord(testOutput) {
    const chordModifiers = await Fetch.map(`${PAGE.site}/data/chords/intervals.yaml`);
    const examples = [];
    examples.push('Examples:');
    examples.push('');
    examples.push('C x32010                    "x": string not played, "0" (or "o"): open string');
    examples.push('C(7) x32(0,3)10             alternate frettings comma-separated inside parentheses');
    examples.push('G 355433|3                  "|3": barre at 3 from 6th to 1st string');
    examples.push('B7 7978(10)7|7              "(10)": put 2-digit fret numbers inside parentheses');
    examples.push('Bm7 xx(4,2)232|2            barre at 2 from 4th to 1st string');
    examples.push('F/C 88(10)(10)(10)8|8|(10)  barre at 8 (6th-1st) and 10 (4th-2nd) with 2-digit fret numbers');
    examples.push('');
    examples.push('Separate the chord name and the notation with one or more spaces.');
    const examplesParagraph = document.createElement('p');
    examplesParagraph.className = 'small';
    const textWidgetParagraph = document.createElement('p');
    const intervalsParagraph = document.createElement('p');
    const svgParagraph = document.createElement('p');
    testOutput.append(examplesParagraph);
    testOutput.append(textWidgetParagraph);
    testOutput.append(intervalsParagraph);
    testOutput.append(svgParagraph);
    examplesParagraph.innerHTML = `<pre>${examples.join('<br>')}</pre>`;
    const textEntry = new W.Text('Chord Name & Notation: ', '');
    textEntry.label.className = 'sans-serif';
    textWidgetParagraph.append(textEntry.label);
    textWidgetParagraph.append(textEntry.element);
    const instrument = new Instrument('guitar');
    // instrument.updatePitches(['D','Bb','D','G','B','E']);
    textEntry.element.addEventListener('change', () => {
        let entry = textEntry.element.value.trim();
        entry = entry[0].toUpperCase() + entry.slice(1); /** allow lowercase root here */
        const [chordName, notation] = entry.split(/\s+/);
        const chord = new Chord(chordName, instrument, notation);
        const intervals = chord.intervals();
        const intervalPattern = chord.intervalPattern(intervals);
        let chordModifier = chordModifiers.get(intervalPattern);
        if (chordModifier === undefined)
            chordModifier = '?';
        else if (!chordModifier)
            chordModifier = ' major';
        intervalsParagraph.innerHTML = `<p>Looks like ${chord.root}${chordModifier} (${intervalPattern})</p>`;
        const notes = chord.notes(true);
        intervalsParagraph.innerHTML += '<p>';
        for (let i = 0; i < intervals.length; i += 1) {
            const intervalsAndNotes = `${intervals[i]} ${notes[i]}`;
            intervalsParagraph.innerHTML += `${intervalsAndNotes}<br>`;
        }
        intervalsParagraph.innerHTML += '</p>';
        svgParagraph.append(chord.diagram()); // 'sans-serif', 0.5
        textEntry.element.value = '';
    });
}
// async function testIntervals(testOutput: HTMLDivElement) {
// 	const chordModifiers = await Fetch.map<string>(`${PAGE.site}/data/chords/intervals.yaml`);
// 	const chordModifier = chordModifiers.get('1-3-5-b7-11');
// 	console.log(chordModifier);
// }
function testMidiNotes(testOutput) {
    const paragraph = document.createElement('p');
    const output = [];
    for (let pitch = 0; pitch < 128; pitch += 1) {
        const note = SPN(pitch);
        output.push(`${pitch}: ${note}`);
    }
    paragraph.innerHTML = output.join('<br>');
    testOutput.append(paragraph);
}
function testTable(testOutput) {
    const table = new W.Table(['Col 1', 'Col 2', 'Col 3', 'Col 4'], 1);
    table.addRow();
    table.addCell('first');
    table.addCell('second');
    table.addCell('third', 'class: alert');
    table.addCell('fourth');
    table.addRow('class:campsite-good');
    table.addCell('one');
    table.addCell('two', ['color: white', 'colSpan: 2']);
    table.addCell('three');
    table.addRow();
    table.addCell('uno');
    table.addCell('dos');
    table.addCell('tres');
    table.addCell('quatro');
    table.fillTable(table.element);
    testOutput.append(table.element);
}
function testPark(testOutput) {
    const output = [];
    const park = new Park('smitty');
    const years = park.reservationYears('ascending');
    for (const year of years) {
        const finalized = park.isFinalized(year);
        output.push(`${year} is finalized? ${finalized}`);
        const costs = park.costs(year);
        output.push(`year: ${costs.year} site: ${costs.site} cabin: ${costs.cabin} reservation: ${costs.reservation} cancellation: ${costs.cancellation} modification: ${costs.modification}`);
        output.push('Adjustments:');
        const adjustments = park.adjustments(year);
        for (const adjustment of adjustments) {
            output.push(`year: ${adjustment.year} host: ${adjustment.host} amount: ${adjustment.amount} description: ${adjustment.description}`);
        }
        output.push('Reservations:');
        const reservations = park.reservations(year);
        for (const reservation of reservations) {
            const arrivalDay = T.DateString(reservation.arrival, 9);
            output.push(`${reservation.year} ${reservation.site} ${arrivalDay} ${reservation.reserved} ${reservation.cancelled} ${reservation.modified} purchaser: ${reservation.purchaser} ${reservation.purchaserAccount} occupant: ${reservation.occupant} ${reservation.occupantNames}`);
        }
        const [startDate, endDate] = park.reservationsRange(reservations);
        if (startDate && endDate)
            output.push(`Start Date: ${T.DateString(startDate, 13)} End Date: ${T.DateString(endDate, 13)}`);
        output.push(`___`);
    }
    output.push('Hosts:');
    const hosts = park.hosts;
    const hostKeys = Array.from(hosts.keys());
    for (const hostKey of hostKeys) {
        const host = hosts.get(hostKey);
        output.push(`key: ${hostKey} name: ${host.name} color: ${host.color}`);
    }
    PAGE.appendParagraph(testOutput, output);
}
function testTimes(testOutput) {
    const tests = ['6/21/1952', '6-21-1952', '1960', '1961/01/01', '1962/02/28', '3/1963', '21/6/1964', '1965/07/31', '1966/08/01', '1967/01/01', '1968/11/08', '149'];
    const output = [];
    const time = new Time();
    output.push(`(${time.precision}) Now: ${time.formatted()}`);
    for (const test of tests) {
        const time = new Time(test);
        if (time !== null)
            output.push(`(${time.precision}) ${test}: ${time.formatted()}`);
    }
    const date = new Date('6-21-1952');
    output.push(date.toISOString());
    PAGE.appendParagraph(testOutput, output);
}
function testUTC(testOutput) {
    const hoursOffset = 1000 * 60 * 60 * 8;
    // const summerTime = new Date('2026-06-21T12:00:00.000Z').getTime();
    // const winterTime = new Date('2026-12-21T12:00:00.000Z').getTime();
    const summerTime = new Date(Date.UTC(2026, 5, 21, 12, 0, 0));
    const winterTime = new Date(Date.UTC(2026, 11, 21, 12, 0, 0));
    // const summer1 = new Date(summerTime.getTime());
    const summer = new Date(summerTime.getTime() + hoursOffset); // - hoursOffset);
    const winter = new Date(winterTime.getTime() + hoursOffset);
    // PAGE.appendParagraph(testOutput, T.DateString(summer1, 6));
    PAGE.appendParagraph(testOutput, T.DateString(summer, 6));
    PAGE.appendParagraph(testOutput, T.DateString(winter, 6));
}
/**
 * callback function for PlayAudio - when each audio file starts playing,
 * PlayAudio will return the URI of the file, which can be displayed (e.g.,
 * using console.log, as below) or may be used as a key to a Map to gather
 * information, liner notes, etc. related to the audio file.
 */
const uriPlaying = (uri) => {
    console.log(`Playing audio file: ${uri}`);
    return uri;
};
/** test the PlayAudio function (from lib/media) */
function testAudio(testOutput) {
    const paragraph = document.createElement('p');
    const output = [];
    const folder = '../media/audio/tests/test-harp';
    const uri = `${folder}/A Minor.m4a`;
    // const folder = '../media/audio/watts';
    // const uri = `${folder}/House Boat Summit.m4a`;
    const audio = new Audio();
    audio.controls = true;
    testOutput.append(audio);
    output.push('call Play...');
    PlayAudio.Play(audio, uri, false);
    output.push('...Play completed');
    // const uris = [`${folder}/A Minor.m4a`];
    // output.push('call PlayList...');
    // A.PlayList(audio, uris, uriPlaying);
    // output.push('...PlayList completed');
    paragraph.innerHTML = output.join('<br>');
    testOutput.append(paragraph);
}
// const fileNames = [
// 	'Nature of Consciousness p1.mp3',
// 	'Philosophy of the Tao p1.m4a',
// 	'Education for Non-Entity.m4a',
// 	'Limits of Language.m4a',
// 	'Wisdom of the Ridiculous.m4a',
// 	'House Boat Summit.m4a',
// ];
/**
 * Get durations for each audio file in a `MediaFolder`, serialize the data as a
 * JSON structure, and post it to the backend via an API.
 */
async function testTalkTimes(testOutput) {
    const MediaFolder = '../media/audio/watts';
    const mediaDurations = [];
    const uri = `${PAGE.backend}/media/files?subpath=audio/watts`;
    const audioFiles = await Fetch.apiGet(uri);
    if (audioFiles === null)
        console.error(`/media/files API returned no files!`);
    else {
        let counter = 0;
        const limit = 20;
        for (const audioFile of audioFiles) {
            if (!T.IsAudioFile(audioFile.base))
                continue;
            const duration = await Media.audioDuration(`${MediaFolder}/${audioFile.base}`);
            mediaDurations.push({ fileName: audioFile.name, seconds: Math.round(duration) });
            counter += 1;
            if (counter % limit == 0)
                console.log(`${counter} of ${audioFiles.length} files processed`);
        }
        console.log(`${mediaDurations.length} files processed`);
        if (mediaDurations.length) {
            const uri = `${PAGE.backend}/media/durations?target=watts/durations.json`;
            const response = await Fetch.apiPost(uri, mediaDurations);
            console.log(`API Status: ${response.status}`);
        }
        else
            console.log('no durations found');
    }
}
function testIP(testOutput) {
    const IPList = [];
    IPList.push(`Host: ${PAGE.site}`);
    IPList.push(`Backend: ${PAGE.backend}`);
    PAGE.appendParagraph(testOutput, IPList);
}
function testDialog(testOutput) {
    const dialog = new W.Dialog('Big Test');
    const box1 = dialog.addCheckbox('This Works:', false);
    const box2 = dialog.addCheckbox('This Does Not Work:', true);
    const box3 = dialog.addCheckbox('This Might Work:', false);
    const text1 = dialog.addText('Add some random text:', '');
    const radio = dialog.addRadioGroup('Radio Buttons', ['A Tale of Two Cities', 'To Kill a Mockingbird', 'Much Ado About Nothing']);
    const select1 = dialog.addSelect('Pick One:', ['First', 'Second', 'Third', 'Fourth']);
    const outputTexts = ['Manually', 'Every Second', 'Every %% Seconds'];
    const range = dialog.addRange('Change Slides:', 0, 0, 60, 1, outputTexts);
    document.body.append(dialog.element);
    dialog.element.showModal();
    dialog.cancelButton.addEventListener('click', () => {
        PAGE.appendParagraph(testOutput, 'Cancelled');
    });
    dialog.confirmButton.addEventListener('click', () => {
        PAGE.appendParagraph(testOutput, [
            'Confirmed',
            `box1 checked? ${box1.checked}`,
            `random text: "${text1.value}"`,
            `radio: "${radio.value}"`,
            `selection: "${select1.value}"`,
            `range: ${range.value}`
        ]);
    });
}
function testRadio(testOutput) {
    {
        const paragraph = document.createElement('p');
        const radioGroup = new W.RadioGroup('Books', ['A Tale of Two Cities', 'To Kill a Mockingbird', 'Much Ado About Nothing'], 'widget-radio-fieldset');
        paragraph.append(radioGroup.fieldset);
        testOutput.append(paragraph);
        const selection = document.createElement('p');
        const value = radioGroup.value;
        selection.innerText = `Selected: ${value}`;
        testOutput.append(selection);
        for (const inputElement of radioGroup.inputElements) {
            inputElement.addEventListener('click', () => {
                const value = radioGroup.value;
                selection.innerText = `Selected: ${value}`;
            });
        }
    }
    {
        const paragraph = document.createElement('p');
        const radioGroup = new W.RadioGroup('', ['Purchasers', 'Occupants'], 'widget-radio-inline');
        paragraph.append(radioGroup.span);
        testOutput.append(paragraph);
        const selection = document.createElement('p');
        const value = radioGroup.value;
        selection.innerText = `Selected: ${value}`;
        testOutput.append(selection);
        for (const inputElement of radioGroup.inputElements) {
            inputElement.addEventListener('click', () => {
                const value = radioGroup.value;
                selection.innerText = `Selected: ${value}`;
            });
        }
    }
}
function testImages(testOutput) {
    PAGE.appendPhoto(testOutput, 'i-SDpf2qV', 'S');
    PAGE.appendParagraph(testOutput, '');
    PAGE.appendVideo(testOutput, 'INlBnm_1-sg?si=nJRxtTyUgduZWElR', 400, 220);
}
function testSpinner(testOutput) {
    /** all done in CSS ... ultimately turn off and on in JavaScript */
    const TestSpinner = PAGE.appendContent('.spinner'); // .spinner--full-height');
    console.log('Spinning...');
    const stop = document.createElement('button');
    stop.innerHTML = '🛑 STOP';
    stop.style['backgroundColor'] = '#0000';
    stop.style['border'] = '0';
    stop.addEventListener('click', () => { TestSpinner.remove(); });
    testOutput.append(stop);
}
function testMap(testOutput) {
    const TestMap = PAGE.appendContent('#TestMap', testOutput);
    const songsIndexFile = `${PAGE.site}/Indices/fakesheets.json`;
    Fetch.map(songsIndexFile).then((songsMap) => {
        const dataLines = [];
        const collection = new Datasets.Collection(songsMap);
        let entry = collection.first();
        while (entry !== null) {
            const record = collection.record(entry);
            dataLines.push(`${entry}: ${record.artist} - ${record.title}`);
            entry = collection.next();
        }
        PAGE.appendParagraph(TestMap, dataLines);
    });
}
function testMarkdown(testOutput) {
    const TestMarkdown = PAGE.appendContent('#TestMarkdown', testOutput);
    const testMarkdownFile = 'data/test-markdown.md';
    const testMarkdownPath = `${PAGE.site}/${testMarkdownFile}`;
    Fetch.text(testMarkdownPath).then((fileContent) => {
        if (!fileContent) {
            const errorMessage = `Cannot read file: ${testMarkdownPath}`;
            PAGE.appendParagraph(TestMarkdown, errorMessage);
        }
        else {
            const markdownDocument = new MD.Markdown(fileContent);
            /** replace special braced placeholders in test file text */
            markdownDocument.text = markdownDocument.text.replace('{LINE_NUMBER}', `${markdownDocument.textOffset + 1}`);
            markdownDocument.text = markdownDocument.text.replace('{FILE_NAME}', `${testMarkdownFile}`);
            const html = Markup(markdownDocument.text);
            const paragraph = PAGE.appendParagraph(TestMarkdown, '');
            paragraph.innerHTML = html;
        }
    });
}
function testYaml(testOutput) {
    const TestYaml = PAGE.appendContent('#TestYaml', testOutput);
    const ReservationsPath = `${PAGE.site}/data/camp/reservations.yaml`;
    Fetch.map(ReservationsPath).then((reservations) => {
        const dataLines = [];
        const reserved = reservations.get('smitty');
        if (reserved !== undefined) {
            let limit = 7;
            for (let reservation of reserved) {
                dataLines.push(reservation.occupants);
                limit -= 1;
                if (!limit)
                    break;
            }
        }
        PAGE.appendParagraph(TestYaml, dataLines);
    });
}
function testEmail(testOutput) {
    const division = PAGE.appendContent('', testOutput);
    const emailButton = document.createElement('button');
    emailButton.innerText = 'Send Feedback';
    division.append(emailButton);
    emailButton.addEventListener('click', (e) => {
        if (!PAGE.feedback)
            alert('Don\'t know who to send feedback to!');
        else
            window.location.href = `mailto:${PAGE.feedback}?subject=${PAGE.url}`;
    });
}
function testCookies(testOutput) {
    const TestCookies = PAGE.appendContent('#TestCookies', testOutput);
    const output = [];
    output.push('Cookies:');
    for (const cookie of getCookies())
        output.push(cookie);
    PAGE.appendParagraph(TestCookies, output);
}
async function testFetchAPI(testOutput) {
    const rootPath = 'Content/chapters';
    const outputLines = [];
    Fetch.api(`${PAGE.backend}/markdown`, { root: rootPath }).then((markdownFiles) => {
        if (markdownFiles) {
            for (const markdownFile of markdownFiles) {
                if (markdownFile.file) {
                    outputLines.push(markdownFile.file.path);
                }
            }
        }
        if (!outputLines.length)
            outputLines.push(`no files found in ${rootPath}`);
        PAGE.appendParagraph(testOutput, outputLines);
    });
}
function gridTest(testOutput) {
    const container = document.createElement('div');
    // container.className = 'grid-container';
    container.style.display = 'grid';
    container.style.width = '25rem';
    container.style.height = '30rem';
    // container.style.gridTemplateColumns = '1fr'; // it seems the default is vertical stack?
    container.style.gridTemplateRows = 'min-content 1fr';
    container.style.backgroundColor = 'rgba(249, 249, 229, 0.647)';
    container.style.padding = '.5rem';
    container.style.marginTop = '2rem';
    // for (let i = 1; i <= 8; i += 1) {
    // 	const item = document.createElement('div');
    // 	itemStyle(item);
    // 	let value = `Item Number ${i}`
    // 	if (i % 2 == 0) value += '<br>as Specified in the code';
    // 	item.innerHTML = value;
    // 	container.append(item);
    // }
    const overview = document.createElement('div');
    itemStyle(overview);
    overview.innerHTML = `<h3>This is overview content.</h3>
		This block should not scroll.<br>
		The block below <em>should</em> scroll.</p>`;
    const notes = document.createElement('div');
    itemStyle(notes, '');
    notes.style.overflow = 'auto';
    notes.innerHTML = `<p>This is notes content</p>
		<p>Mollit fugiat sit sint fugiat veniam Lorem dolore sit ipsum velit cupidatat. Reprehenderit minim nisi ex sit tempor amet magna sint. Consectetur pariatur cupidatat cillum quis anim qui laboris quis culpa dolor.`;
    // Lorem ut irure pariatur do aute qui velit officia pariatur exercitation cupidatat amet do. Aliqua magna consequat qui elit dolore eiusmod ullamco veniam reprehenderit eiusmod enim aliquip. Reprehenderit ea mollit veniam pariatur ut laborum. Irure elit laboris qui nisi culpa ad do voluptate nulla elit.</p>
    // <p>Est enim do amet aute nisi officia culpa incididunt culpa. Reprehenderit anim tempor commodo Lorem enim ipsum incididunt magna labore elit nulla irure. Incididunt exercitation ex ex est ut enim dolor est nostrud anim reprehenderit duis magna.</p>
    // <p>Consequat voluptate commodo consectetur culpa incididunt quis nulla laboris commodo deserunt tempor sit. Et pariatur exercitation cillum amet id culpa. Non nostrud culpa velit cupidatat consectetur commodo do ullamco. Veniam laboris duis dolore nostrud pariatur aliqua labore. Elit esse ipsum ullamco elit sit sunt ad. Eiusmod cupidatat veniam ad elit.</p>
    // <p>The End.</p>`;
    container.append(overview, notes);
    testOutput.append(container);
}
function itemStyle(item, height = '') {
    if (height)
        item.style.height = height;
    item.style.backgroundColor = '#f1f1f1';
    item.style.border = '1px solid lightgray';
    item.style.paddingLeft = '.5rem';
    item.style.paddingRight = '.5rem';
    item.style.fontSize = '.9rem';
    // item.style.textAlign = 'center';
}
function testWords(testOutput) {
    const outputLines = [];
    const text = '....This..is..a.test.1 .3M,You’re.right!';
    const segments = wordSegments(text);
    for (const segment of segments)
        outputLines.push(segment);
    const newText = segments.join('');
    outputLines.push(text);
    outputLines.push(newText);
    PAGE.appendParagraph(testOutput, outputLines);
}
function wordSegments(text) {
    const segments = [];
    // const regex = /\b(\w+)\b/g;
    // const regex = /\b([A-Z]\w*)'?(\w+)?\b/gi; // support contractions and only words starting with A-Z
    const regex = /\b(\w+)['’]?(\w+)?\b/g; // support contractions
    let match;
    let nextIndex = 0;
    while ((match = regex.exec(text)) !== null) {
        const wordIndex = match.index;
        const nextWordIndex = regex.lastIndex;
        if (nextIndex < wordIndex)
            segments.push(text.slice(nextIndex, wordIndex));
        segments.push(text.slice(wordIndex, nextWordIndex));
        nextIndex = nextWordIndex;
    }
    if (nextIndex < text.length)
        segments.push(text.slice(nextIndex));
    return segments;
}
function testMoments(testOutput) {
    const outputLines = [];
    Fetch.api(`${PAGE.backend}/moments`).then((moments) => {
        if (moments !== null) {
            for (const moment of moments) {
                const segments = [];
                segments.push(moment.id);
                segments.push(moment.value.toString());
                segments.push(moment.access.toString());
                segments.push(moment.circa.toString());
                // segments.push(moment.description);
                segments.push(moment.note);
                const date = new Date(moment.value);
                segments.push(date.toString());
                outputLines.push(segments.join('|'));
                // if (moment.momentID == '2026–06–20') {
                // 	const date = new Date(moment.value);
                // 	outputLines.push(date.toISOString());
                // }
                // else outputLines.push('what?');
            }
        }
        PAGE.appendParagraph(testOutput, outputLines);
    });
}
// /* Form POST */
// const formDivision = PAGE.appendContent();
// const form = document.createElement('form');
// form.action = '/items';
// form.method = 'POST';
// const textInput = document.createElement('input');
// textInput.type = 'text';
// textInput.id = 'text';
// textInput.name = 'text';
// textInput.value = '';
// const textLabel = document.createElement('label');
// textLabel.htmlFor = textInput.id;
// textLabel.innerText = 'Item Description: ';
// textLabel.append(textInput);
// const submit = document.createElement('input');
// submit.type = 'submit';
// submit.value = 'Submit';
// form.append(textLabel);
// form.append(submit);
// formDivision.append(form);
// form.addEventListener('submit', (e) => {
// 	e.preventDefault();
// 	postForm(form);
// })
// function testRadio() {
// 	const TestRadio = PAGE.appendContent('#TestRadio');
// 	const division = PAGE.appendContent();
// 	const anotherDivision = PAGE.appendContent();
// 	const event = new Event('change-camper');
// 	const radioButtons = new W.RadioButtons('radio-button', 'active', event);
// 	radioButtons.addButton('Purchasers');
// 	radioButtons.addButton('Occupants');
// 	radioButtons.addButton('None');
// 	for (let button of radioButtons.buttons) division.append(button);
// 	document.addEventListener('change-camper', () => {
// 		anotherDivision.innerText = radioButtons.activeButton;
// 	});
// }
/*
// https://www.youtube.com/watch?v=DzZXRvk3EGg
const myEvent = new Event('myCustomEvent');
document.addEventListener('myCustomEvent', e => {
    console.log(e);
});
document.dispatchEvent(myEvent);

// with CustomEvents, you can pass data from one place to another
const myCustomEvent = new CustomEvent('myCustomEvent', { detail: { hello: 'World' }});
document.addEventListener('myCustomEvent', e => {
    console.log(e.detail);
});
document.dispatchEvent(myEvent);
*/
// /* https://www.techiedelight.com/create-radio-button-dynamically-javascript/ */
// const division = PAGE.appendContent();
// const purchaserType = document.createElement('input');
// purchaserType.type = 'radio';
// purchaserType.id = 'purchaser';
// purchaserType.name = 'camperTypes'
// const purchaserLabel = document.createElement('label');
// purchaserLabel.htmlFor = 'purchaser';
// purchaserLabel.innerText = 'Purchasers ';
// division.append(purchaserType);
// division.append(purchaserLabel);
// const occupantsType = document.createElement('input');
// occupantsType.type = 'radio';
// occupantsType.id = 'occupants';
// occupantsType.name = 'camperTypes'
// const occupantsLabel = document.createElement('label');
// occupantsLabel.htmlFor = 'occupants';
// occupantsLabel.innerText = 'Occupants';
// division.append(occupantsType);
// division.append(occupantsLabel);
// 	if (testCollection) {
// 		const songsIndexFile = `${PAGE.site}/Indices/fakesheets.json`;
// 		Fetch.map<T.FakesheetLookups>(songsIndexFile).then((songsMap) => {
// 			const songs = new Datasets.Collection<T.FakesheetLookups>(songsMap);
// 			const dataLines: string[] = [];
// 			songs.sort('dt:artist');
// 			// songs.shuffle();
// 			const randomKey = Datasets.RandomKey(songs.keys);
// 			if (randomKey) {
// 				let randomSong = songs.record(randomKey)!;
// 				dataLines.push(`Random Song: ==${randomSong.title}==`);
// 				dataLines.push('');
// 			}
// 			let id = 0;
// 			let key = songs.first(); //songs.last();
// 			while (key) {
// 				id += 1;
// 				const song = songs.record(key)!;
// 				dataLines.push(`${id}: [${songs.preceding}] ${song.artist} - ${song.title} [${songs.succeeding}]`);
// 				key = songs.next(); //songs.previous();
// 			}
// 			dataLines.push('___');
// 			id = 0;
// 			for (const key of songs.keys) {
// 				const song = songs.record(key)!;
// 				if (song.artist == 'Dan' || song.artist.startsWith('Elle')) {
// 					id += 1;
// 					dataLines.push(`${id}: ${song.artist} - ${song.title}`);
// 				}
// 			}
// 			PAGE.appendParagraph(TestCollection, dataLines);
// 		});
// 	}
