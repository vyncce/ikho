import type { Locale } from '@/types/radio';

export interface Translations {
  common: {
    close: string;
    cancel: string;
    save: string;
    create: string;
    delete: string;
    rename: string;
    edit: string;
    add: string;
    added: string;
    listen: string;
    live: string;
    custom: string;
    retry: string;
    reset: string;
    readOnly: string;
  };
  header: {
    livePortal: string;
    statsSummary: (total: number, favs: number, custom: number) => string;
    tabProfile: string;
    tabRadios: string;
    tabDiscover: string;
    tabAnalytics: string;
    searchPlaceholder: string;
    clearSearch: string;
    importExport: string;
    addStream: string;
    switchToLight: string;
    switchToDark: string;
  };
  shortcuts: {
    quickShortcuts: string;
    playPause: string;
    zapStations: string;
    volume: string;
    mute: string;
    localPersistence: string;
  };
  profile: {
    heading: string;
    readOnlyBadge: string;
    contextSummary: (favs: number, modeLabel: string) => string;
    newProfile: string;
    systemProfileName: string;
    placeholderName: string;
    renamePlaceholder: string;
    addToProfile: string;
    noCustomProfiles: string;
    newProfileInlinePlaceholder: string;
    readOnlyFavTooltip: string;
  };
  grid: {
    all: string;
    favorites: string;
    recents: string;
    sortBy: string;
    sortAlpha: string;
    sortMostListened: string;
    sortBitrate: string;
    sortRecent: string;
    allGenres: string;
    viewStandard: string;
    viewMinimal: string;
    emptyTitle: string;
    emptyDesc: string;
    showAll: string;
    addCustomStream: string;
  };
  player: {
    addToFavorites: string;
    removeFromFavorites: string;
    prevStation: string;
    nextStation: string;
    pause: string;
    play: string;
    unmute: string;
    mute: string;
    liveAudio: string;
    connecting: string;
    paused: string;
    streamError: string;
    ready: string;
    spectrumTooltip: string;
    fallbackTooltip: string;
    officialSite: string;
  };
  discover: {
    title: string;
    iosOnlyLabel: string;
    searchPlaceholder: string;
    allCountries: string;
    tagPlaceholder: string;
    searchBtn: string;
    quickTags: string;
    loading: string;
    empty: string;
    iosOk: string;
    notIos: string;
    listenNowTitle: string;
    errorGeneric: string;
  };
  addModal: {
    editTitle: string;
    addTitle: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    urlLabel: string;
    urlPlaceholder: string;
    testStream: string;
    testing: string;
    testSuccess: string;
    testError: string;
    urlRequired: string;
    categoryLabel: string;
    codecLabel: string;
    countryLabel: string;
    countryCodeLabel: string;
    websiteLabel: string;
    faviconLabel: string;
    faviconPlaceholder: string;
    faviconAuto: string;
    descLabel: string;
    descPlaceholder: string;
    accentColorLabel: string;
    accentColorNone: string;
    accentColorWhite: string;
    saveChanges: string;
    createStation: string;
  };
  importExport: {
    title: string;
    subtitle: string;
    exportSection: string;
    exportCustom: string;
    exportAll: string;
    exportFavorites: string;
    exportPdf: string;
    exportPdfDesc: string;
    exportProfileTitle: string;
    exportProfileBtn: string;
    importSection: string;
    createProfileLabel: string;
    createProfilePlaceholder: string;
    selectFile: string;
    selectFileHint: string;
    pasteLabel: string;
    importTextBtn: string;
    resetSection: string;
    resetBtn: string;
    resetDesc: string;
    resetDone: string;
  };
  analytics: {
    totalListening: string;
    stationsListened: string;
    topGenre: string;
    topStation: string;
    byGenre: string;
    byHour: string;
    topStations: string;
    noData: string;
    clearStats: string;
    minutes: string;
  };
}

const en: Translations = {
  common: {
    close: 'Close',
    cancel: 'Cancel',
    save: 'Save',
    create: 'Create',
    delete: 'Delete',
    rename: 'Rename',
    edit: 'Edit',
    add: 'Add',
    added: 'Added',
    listen: 'Listen',
    live: 'LIVE',
    custom: 'Custom',
    retry: 'Retry',
    reset: 'Reset',
    readOnly: 'Read-only',
  },
  header: {
    livePortal: 'Live Portal',
    statsSummary: (total, favs, custom) =>
      `${total} radios • ${favs} favorites • ${custom} custom streams`,
    tabProfile: 'Profile',
    tabRadios: 'Radios',
    tabDiscover: 'Discover',
    tabAnalytics: 'Analytics',
    searchPlaceholder: 'Search a radio, genre, tag...',
    clearSearch: 'Clear search',
    importExport: 'Import / Export',
    addStream: 'Stream',
    switchToLight: 'Switch to light theme',
    switchToDark: 'Switch to dark theme',
  },
  shortcuts: {
    quickShortcuts: 'Quick shortcuts:',
    playPause: 'Play/Pause',
    zapStations: 'Zap stations',
    volume: 'Volume',
    mute: 'Mute',
    localPersistence: 'Local persistence active (localStorage • Zustand v5)',
  },
  profile: {
    heading: 'PROFILE',
    readOnlyBadge: 'Read-only',
    contextSummary: (favs, modeLabel) => `${favs} favorite(s) • ${modeLabel} view`,
    newProfile: 'New',
    systemProfileName: 'System Profile',
    placeholderName: 'Name (e.g. Desk, Living Room, iPad...)',
    renamePlaceholder: 'Profile name',
    addToProfile: 'Add to a profile',
    noCustomProfiles: 'No custom profiles yet. Create one below:',
    newProfileInlinePlaceholder: 'New profile...',
    readOnlyFavTooltip:
      'System Profile is read-only — create a profile to manage your favorites',
  },
  grid: {
    all: 'All',
    favorites: 'Fav',
    recents: 'Recents',
    sortBy: 'Sort:',
    sortAlpha: 'Alphabetical (A-Z)',
    sortMostListened: 'Most listened',
    sortBitrate: 'Audio quality (kbps)',
    sortRecent: 'Recently added',
    allGenres: 'All genres',
    viewStandard: 'Standard',
    viewMinimal: 'Minimal',
    emptyTitle: 'No station matches your filters',
    emptyDesc:
      'Adjust your search filters or add your own audio stream (MP3, AAC, HLS .m3u8).',
    showAll: 'Show all stations',
    addCustomStream: 'Add a custom stream',
  },
  player: {
    addToFavorites: 'Add to favorites',
    removeFromFavorites: 'Remove from favorites',
    prevStation: 'Previous station (Left arrow)',
    nextStation: 'Next station (Right arrow)',
    pause: 'Pause (Space)',
    play: 'Play (Space)',
    unmute: 'Unmute (M)',
    mute: 'Mute (M)',
    liveAudio: 'Live Audio',
    connecting: 'Connecting...',
    paused: 'Paused',
    streamError: 'Stream error',
    ready: 'Ready',
    spectrumTooltip: 'Live Web Audio API spectrum (CORS enabled)',
    fallbackTooltip: 'Fallback visualizer (stream without CORS header)',
    officialSite: 'Official station website',
  },
  discover: {
    title: 'Discover worldwide radios (Radio Browser)',
    iosOnlyLabel: 'iPad 4 / iOS 10 compatible (MP3 / AAC / HLS)',
    searchPlaceholder: 'Station name (e.g. FIP, BBC, Smooth Jazz...)',
    allCountries: 'All countries',
    tagPlaceholder: 'Tag (jazz, rock...)',
    searchBtn: 'Search',
    quickTags: 'Quick tags:',
    loading: 'Searching worldwide Radio Browser directory...',
    empty: 'No station found. Try another keyword, country, or tag.',
    iosOk: 'iOS 10 OK',
    notIos: 'Non-iOS 10',
    listenNowTitle: 'Add and play immediately',
    errorGeneric: 'Unable to load stations.',
  },
  addModal: {
    editTitle: 'Edit custom stream',
    addTitle: 'Add a custom radio stream',
    subtitle: 'MP3, AAC, HLS (.m3u8) or Ogg — saved locally in your browser',
    nameLabel: 'Station name *',
    namePlaceholder: 'e.g. My Jazz Radio',
    urlLabel: 'Audio stream URL *',
    urlPlaceholder: 'https://stream.example.com/radio.aac',
    testStream: 'Test stream live',
    testing: 'Testing...',
    testSuccess: 'Stream is reachable and playable!',
    testError: 'Unable to play this stream (check URL or CORS/format).',
    urlRequired: 'Please enter a stream URL first.',
    categoryLabel: 'Category',
    codecLabel: 'Codec',
    countryLabel: 'Country',
    countryCodeLabel: 'Code',
    websiteLabel: 'Website (optional)',
    faviconLabel: 'Favicon / Logo URL (optional)',
    faviconPlaceholder: 'https://.../favicon.ico or .png',
    faviconAuto: 'Auto',
    descLabel: 'Description',
    descPlaceholder: 'Short station description...',
    accentColorLabel: 'Accent color',
    accentColorNone: 'None',
    accentColorWhite: 'White',
    saveChanges: 'Save changes',
    createStation: 'Add station',
  },
  importExport: {
    title: 'Backup, Export & Import Playlists (.M3U8 / PDF)',
    subtitle:
      'Export your streams to VLC / Apple Music or restore an .m3u / .m3u8 file',
    exportSection: '1. Export to your device',
    exportCustom: 'Export my custom streams (.m3u8)',
    exportAll: 'Full catalog (.m3u8 VLC / Hi-Fi)',
    exportFavorites: 'My Favorites (.m3u8)',
    exportPdf: 'Catalog & Listening Report (.PDF)',
    exportPdfDesc: 'Printable summary generated with jsPDF',
    exportProfileTitle: 'Export a profile playlist (.m3u8)',
    exportProfileBtn: 'Export',
    importSection: '2. Import a playlist (.m3u / .m3u8)',
    createProfileLabel: 'Create a named profile on import (optional):',
    createProfilePlaceholder:
      'e.g. Jazz Profile (leave empty to import into My Streams only)',
    selectFile: 'Select an .m3u or .m3u8 file from your device',
    selectFileHint: 'Automatic detection of #EXTINF, group-title, codec and URLs',
    pasteLabel: 'Or paste raw M3U content / list of URLs:',
    importTextBtn: 'Import M3U text',
    resetSection: '3. Reset radio catalog',
    resetBtn: 'Reset to System radios',
    resetDesc: 'Restore the default System stations list and clear edits/custom streams.',
    resetDone: 'Radio list has been reset to default System stations.',
  },
  analytics: {
    totalListening: 'Total listening',
    stationsListened: 'Stations played',
    topGenre: 'Top genre',
    topStation: 'Top station',
    byGenre: 'Listening by genre',
    byHour: 'Hourly distribution (00h–23h)',
    topStations: 'Top stations listened',
    noData: 'No listening data recorded yet. Start playing a station!',
    clearStats: 'Reset statistics',
    minutes: 'min',
  },
};

const fr: Translations = {
  common: {
    close: 'Fermer',
    cancel: 'Annuler',
    save: 'Enregistrer',
    create: 'Créer',
    delete: 'Supprimer',
    rename: 'Renommer',
    edit: 'Éditer',
    add: 'Ajouter',
    added: 'Ajoutée',
    listen: 'Écouter',
    live: 'LIVE',
    custom: 'Perso',
    retry: 'Réessayer',
    reset: 'Réinitialiser',
    readOnly: 'Lecture seule',
  },
  header: {
    livePortal: 'Live Portal',
    statsSummary: (total, favs, custom) =>
      `${total} radios • ${favs} favoris • ${custom} flux perso`,
    tabProfile: 'Profil',
    tabRadios: 'Radios',
    tabDiscover: 'Découvrir',
    tabAnalytics: 'Analytique',
    searchPlaceholder: 'Rechercher une radio, un genre, un tag...',
    clearSearch: 'Effacer la recherche',
    importExport: 'Import / Export',
    addStream: 'Stream',
    switchToLight: 'Passer au thème clair',
    switchToDark: 'Passer au thème sombre',
  },
  shortcuts: {
    quickShortcuts: 'Raccourcis rapides :',
    playPause: 'Lecture/Pause',
    zapStations: 'Zapping stations',
    volume: 'Volume',
    mute: 'Muet',
    localPersistence: 'Persistance locale active (localStorage • Zustand v5)',
  },
  profile: {
    heading: 'PROFIL',
    readOnlyBadge: 'Lecture seule',
    contextSummary: (favs, modeLabel) => `${favs} favori(s) • Vue ${modeLabel}`,
    newProfile: 'Nouveau',
    systemProfileName: 'Profil System',
    placeholderName: 'Nom (ex: Bureau, Salon, iPad...)',
    renamePlaceholder: 'Nom du profil',
    addToProfile: 'Ajouter à un profil',
    noCustomProfiles: 'Aucun profil personnalisé. Créez-en un ci-dessous :',
    newProfileInlinePlaceholder: 'Nouveau profil...',
    readOnlyFavTooltip:
      'Profil System en lecture seule — créez un profil pour gérer vos favoris',
  },
  grid: {
    all: 'Toutes',
    favorites: 'Fav',
    recents: 'Récents',
    sortBy: 'Trier :',
    sortAlpha: 'Ordre alphabétique (A-Z)',
    sortMostListened: 'Les plus écoutées',
    sortBitrate: 'Qualité audio (kbps)',
    sortRecent: 'Récemment ajoutées',
    allGenres: 'Tous les genres',
    viewStandard: 'Standard',
    viewMinimal: 'Minimaliste',
    emptyTitle: 'Aucune station ne correspond à vos critères',
    emptyDesc:
      'Modifiez vos filtres de recherche ou ajoutez directement votre propre flux audio (MP3, AAC, HLS .m3u8).',
    showAll: 'Afficher toutes les stations',
    addCustomStream: 'Ajouter un flux personnalisé',
  },
  player: {
    addToFavorites: 'Ajouter aux favoris',
    removeFromFavorites: 'Retirer des favoris',
    prevStation: 'Station précédente (Flèche gauche)',
    nextStation: 'Station suivante (Flèche droite)',
    pause: 'Pause (Espace)',
    play: 'Lecture (Espace)',
    unmute: 'Rétablir le son (M)',
    mute: 'Couper le son (M)',
    liveAudio: 'Audio Direct',
    connecting: 'Connexion...',
    paused: 'En pause',
    streamError: 'Erreur de flux',
    ready: 'Prêt',
    spectrumTooltip: 'Spectre Web Audio API en direct (CORS actif)',
    fallbackTooltip: 'Visualiseur de repli (flux sans en-tête CORS)',
    officialSite: 'Site officiel de la radio',
  },
  discover: {
    title: 'Découvrir des radios mondiales (Radio Browser)',
    iosOnlyLabel: 'Compatibles iPad 4 / iOS 10 (MP3 / AAC / HLS)',
    searchPlaceholder: 'Nom de radio (ex: FIP, BBC, Smooth Jazz...)',
    allCountries: 'Tous les pays',
    tagPlaceholder: 'Tag (jazz, rock...)',
    searchBtn: 'Rechercher',
    quickTags: 'Tags rapides :',
    loading: 'Exploration de l’annuaire mondial Radio Browser...',
    empty: 'Aucune station trouvée. Essayez un autre mot-clé, pays ou tag.',
    iosOk: 'iOS 10 OK',
    notIos: 'Non iOS 10',
    listenNowTitle: 'Ajouter et écouter immédiatement',
    errorGeneric: 'Impossible de charger les stations.',
  },
  addModal: {
    editTitle: 'Modifier un flux personnalisé',
    addTitle: 'Ajouter une radio personnalisée',
    subtitle: 'MP3, AAC, HLS (.m3u8) ou Ogg — sauvegardé localement dans votre navigateur',
    nameLabel: 'Nom de la station *',
    namePlaceholder: 'Ex: Ma Radio Jazz',
    urlLabel: 'URL du flux audio *',
    urlPlaceholder: 'https://stream.example.com/radio.aac',
    testStream: 'Tester le flux en direct',
    testing: 'Test en cours...',
    testSuccess: 'Flux joignable et lisible !',
    testError: 'Impossible de lire ce flux (vérifiez l’URL ou le format).',
    urlRequired: 'Veuillez d’abord saisir une URL de flux.',
    categoryLabel: 'Catégorie',
    codecLabel: 'Codec',
    countryLabel: 'Pays',
    countryCodeLabel: 'Code',
    websiteLabel: 'Site web (optionnel)',
    faviconLabel: 'URL du Favicon / Logo (optionnel)',
    faviconPlaceholder: 'https://.../favicon.ico ou .png',
    faviconAuto: 'Auto',
    descLabel: 'Description',
    descPlaceholder: 'Courte description de la station...',
    accentColorLabel: 'Couleur d’accentuation',
    accentColorNone: 'Sans',
    accentColorWhite: 'Blanc',
    saveChanges: 'Enregistrer les modifications',
    createStation: 'Ajouter la station',
  },
  importExport: {
    title: 'Sauvegarde, Export & Import de Playlists (.M3U8 / PDF)',
    subtitle:
      'Exportez vos flux vers VLC / Apple Music ou restaurez un fichier .m3u / .m3u8',
    exportSection: '1. Exporter sur votre appareil',
    exportCustom: 'Exporter mes flux personnalisés (.m3u8)',
    exportAll: 'Catalogue complet (.m3u8 VLC / Hi-Fi)',
    exportFavorites: 'Playlist de mes Favoris (.m3u8)',
    exportPdf: 'Catalogue & Rapport d’écoute (.PDF)',
    exportPdfDesc: 'Fiche récapitulative imprimable générée via jsPDF',
    exportProfileTitle: 'Exporter la playlist d’un profil (.m3u8)',
    exportProfileBtn: 'Exporter',
    importSection: '2. Importer une playlist (.m3u / .m3u8)',
    createProfileLabel: 'Créer un profil nommé à l’import (optionnel) :',
    createProfilePlaceholder:
      'Ex: Profil Jazz (laisser vide pour importer uniquement dans Mes Flux)',
    selectFile: 'Sélectionner un fichier .m3u ou .m3u8 depuis votre appareil',
    selectFileHint: 'Détection automatique des balises #EXTINF, group-title, codec et URLs',
    pasteLabel: 'Ou coller directement le contenu d’un fichier M3U / liste d’URLs :',
    importTextBtn: 'Importer le texte M3U',
    resetSection: '3. Réinitialiser le catalogue',
    resetBtn: 'Réinitialiser avec les radios System',
    resetDesc: 'Restaure la liste System par défaut et efface les modifications/flux personnalisés.',
    resetDone: 'La liste des radios a été réinitialisée avec les radios System par défaut.',
  },
  analytics: {
    totalListening: 'Écoute totale',
    stationsListened: 'Stations écoutées',
    topGenre: 'Genre favori',
    topStation: 'Station #1',
    byGenre: 'Écoute par genre',
    byHour: 'Répartition horaire (00h–23h)',
    topStations: 'Top stations écoutées',
    noData: 'Aucune donnée d’écoute enregistrée. Lancez une radio !',
    clearStats: 'Réinitialiser les statistiques',
    minutes: 'min',
  },
};

export function getTranslations(locale: Locale): Translations {
  return locale === 'fr' ? fr : en;
}
