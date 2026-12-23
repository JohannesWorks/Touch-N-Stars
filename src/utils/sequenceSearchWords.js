// Words people type to find a step, trigger or condition although N.I.N.A. names it differently.
// N.I.N.A. sends the names in its own language and wording: "Teleskop parken" is the mount,
// "AF nach Zeit" an autofocus. The words are never shown, so they live here and not in the
// locale files; a language without a list of its own still finds the English words.
//
// Each entry: a part of the FullTypeName, then the words per language, separated by spaces.
// Every entry that fits a type counts, so a general word needs to stand only once.
const SEARCH_WORDS = [
  ['SequenceItem.Telescope', { en: 'mount telescope scope', de: 'Montierung Teleskop' }],
  [
    'Platesolving',
    {
      en: 'mount plate solve platesolve platesolving astrometry',
      de: 'Montierung Platesolving Astrometrie',
    },
  ],
  [
    'SequenceItem.Platesolving.Center',
    { en: 'center centre slew goto target', de: 'zentrieren anfahren Ziel' },
  ],
  ['Platesolving.CenterAfterDrift', { en: 'center centre recenter', de: 'zentrieren' }],
  ['Telescope.Slew', { en: 'slew goto move', de: 'schwenken anfahren' }],
  ['ParkScope', { en: 'park', de: 'parken' }],
  ['UnparkScope', { en: 'unpark', de: 'entparken ausparken' }],
  ['SetTracking', { en: 'tracking sidereal', de: 'Nachführung' }],
  ['MeridianFlip', { en: 'mount meridian flip', de: 'Montierung Meridianflip umschlagen' }],
  [
    'Autofocus',
    {
      en: 'autofocus af refocus focus focuser',
      de: 'Autofokus Fokus nachfokussieren Refokus scharfstellen',
    },
  ],
  ['SequenceItem.Focuser', { en: 'focuser focus', de: 'Fokussierer Fokus Okularauszug' }],
  ['SwitchFilter', { en: 'change filter wheel', de: 'Filterwechsel Filterrad' }],
  ['AfterFilterChange', { en: 'change filter wheel', de: 'Filterwechsel' }],
  ['Rotat', { en: 'rotate rotation rotator', de: 'rotieren Rotation Rotator drehen' }],
  [
    'SequenceItem.Imaging',
    {
      en: 'exposure image picture photo light lights frame capture bias dark darks',
      de: 'Belichtung Aufnahme aufnehmen Bild Bilder Foto fotografieren',
    },
  ],
  ['SequenceItem.Camera', { en: 'camera', de: 'Kamera' }],
  ['CoolCamera', { en: 'cool cooling temperature', de: 'kühlen Kühlung abkühlen Temperatur' }],
  ['WarmCamera', { en: 'warm warming', de: 'aufwärmen wärmen Temperatur' }],
  ['DewHeater', { en: 'dew heater', de: 'Tau Taupunkt Heizung Tauheizung' }],
  ['Guider', { en: 'guider guiding guide phd2', de: 'Nachführkorrektur' }],
  ['Dither', { en: 'dither dithering', de: 'dithern' }],
  ['FlatDevice', { en: 'flat flats panel', de: 'Flatfield Flatpanel' }],
  ['DarkFlat', { en: 'dark darks', de: 'Darks' }],
  ['ToggleLight', { en: 'light switch', de: 'Licht Lampe' }],
  ['Utility.Wait', { en: 'wait pause delay timer', de: 'warten Pause Timer' }],
  ['WaitUntilSafe', { en: 'wait pause', de: 'warten Pause' }],
  // Both can take the time of dusk and dawn.
  ['Utility.WaitForTime', { en: 'time clock dusk dawn twilight', de: 'Uhrzeit Dämmerung' }],
  ['WaitForSun', { en: 'dusk dawn twilight', de: 'Dämmerung' }],
  ['SunAltitude', { en: 'dusk dawn twilight', de: 'Dämmerung' }],
  ['Dome', { en: 'dome roof', de: 'Kuppel Dach' }],
  ['SequenceItem.Switch', { en: 'switch power relay', de: 'Schalter Strom Relais' }],
  ['Safe', { en: 'safety safe weather clouds', de: 'Sicherheit sicher Wetter Wolken' }],
  [
    'Connect',
    {
      en: 'connect disconnect reconnect equipment device',
      de: 'verbinden trennen Verbindung Gerät Ausrüstung',
    },
  ],
  ['Container', { en: 'container group block', de: 'Container Gruppe Block Ordner' }],
  ['SequentialContainer', { en: 'loop repeat', de: 'Schleife wiederholen' }],
  ['DeepSkyObjectContainer', { en: 'target object dso', de: 'Ziel Target Objekt' }],
  [
    'MessageBox',
    {
      en: 'message notification popup pause',
      de: 'Nachricht Meldung Hinweis Benachrichtigung Pause',
    },
  ],
  ['ExternalScript', { en: 'script command program', de: 'Skript Befehl Programm' }],
  ['Annotation', { en: 'note comment', de: 'Notiz Kommentar' }],
  ['PolarAlignment', { en: 'tppa polar alignment', de: 'Polarausrichtung einnorden' }],
  ['Livestack', { en: 'livestack live stack', de: 'Livestack' }],
  ['Sequencer.Conditions', { en: 'loop repeat', de: 'Schleife wiederholen Wiederholung' }],
  ['LoopCondition', { en: 'count number times', de: 'Anzahl' }],
  [
    'Conditions.TimeCondition',
    { en: 'time clock until dusk dawn twilight', de: 'Uhrzeit Dämmerung' },
  ],
  ['TimeSpan', { en: 'duration', de: 'Dauer' }],
];

const BASE_LANGUAGE = 'en';

/** The extra search words of a type: the English ones and those of the app's language. */
export function searchWords(fullTypeName, locale) {
  const name = fullTypeName ?? '';
  const languages = new Set([BASE_LANGUAGE, locale]);
  return SEARCH_WORDS.filter(([part]) => name.includes(part))
    .flatMap(([, words]) => [...languages].map((language) => words[language] ?? ''))
    .join(' ');
}
