/* MagicMirror² Config
 *
 * For more information on how you can configure this file
 * see https://docs.magicmirror.builders/configuration/introduction.html
 * and https://docs.magicmirror.builders/modules/configuration.html
 */
const config = {
	address: "0.0.0.0",
	port: 8080,
	basePath: "/",
	ipWhitelist: [
		"127.0.0.1",
		"::1",
		"10.0.0.0/8",
		"172.16.0.0/12",
		"192.168.0.0/16",
		"fe80::/10",
		"fc00::/7"
	],
	trustedProxies: [],

	useHttps: false,
	httpsPrivateKey: "",
	httpsCertificate: "",

	language: "en",
	locale: "en-US",

	logLevel: ["WARN", "ERROR"],
	timeFormat: 24,
	units: "imperial",

	modules: [
		{
			module: "alert",
		},
		{
			module: "updatenotification",
			disabled: true,
			position: "top_bar"
		},
		{
			module: "clock",
			position: "top_left",
			config: {
				timezone: "America/Chicago"
			}
		},
		{
			module: "MMM-SkyCycle",
			position: "top_left",
			config: {
				lat: 41.889889,
				lng: -87.634891
			}
		},
		{
			module: "calendar",
			disabled: true,
			header: "Upcoming",
			position: "top_left",
			config: {
				maximumEntries: 6,
				fetchInterval: 5 * 60 * 1000,
				calendars: [
					{
						symbol: "calendar-check",
						maximumNumberOfDays: 2,
						url: "${GCAL_PRIVATE_URL}"
					},
					{
						symbol: "futbol",
						maximumNumberOfDays: 14,
						url: "https://calendar.google.com/calendar/ical/vbgut32b56uoqg1glv7gbent7nq2t92v%40import.calendar.google.com/public/basic.ics"
					}
				]
			}
		},
		{
			module: "MMM-CTA",
			header: "CTA Arrivals",
			position: "bottom_left",
			config: {
				busApiKey: "${CTA_BUS_API_KEY}",
				trainApiKey: "${CTA_TRAIN_API_KEY}",
				maxResultsBus: 5,
				maxResultsTrain: 5,
				showRoute: true,
				stops: [
					{
						type: "bus",
						id: 14762,
						name: "Orleans & Grand (NB)"
					},
					{
						type: "train",
						id: 40460,
						name: "Merchandise Mart"
					}
				]
			}
		},
		{
			module: "MMM-MyScoreboard",
			position: "top_right",
			header: "Scores",
			config: {
				showLeagueSeparators: true,
				colored: true,
				viewStyle: "smallLogos",
				showUpcomingGames: true,
				hideBroadcasts: false,
				sports: [
					{
						league: "NFL",
						teams: ["SF", "KC", "BUF", "CHI", "DET", "GB", "MIN"]
					},
					{
						league: "ESP_LALIGA",
						label: "La Liga",
						teams: ["RMA", "BAR", "ATM"]
					},
					{
						league: "English Premier League",
						label: "Premier League",
						teams: ["ARS", "MNC", "LIV"]
					},
					{
						league: "UEFA_CHAMPIONS",
						label: "Champions League",
						teams: ["RMA"]
					}
				]
			}
		},
		{
			module: "MMM-Polymarket",
			position: "upper_third",
			header: "Polymarket US",
			config: {
				keyId: "${POLYMARKET_KEY_ID}",
				secretKey: "${POLYMARKET_SECRET_KEY}",
				categories: ["politics", "macro", "crypto", "technology", "sports"],
				minOdds: 0.15,
				maxOdds: 0.85,
				maxMarkets: 25,
				fetchLimit: 90,
				preferCategories: ["technology"],
				preferWeight: 3,
				rotateInterval: 25 * 1000,
				showDepthChart: false,
				updateInterval: 10 * 60 * 1000
			}
		},
		{
			module: "MMM-PagerDuty",
			position: "upper_third",
			header: "PagerDuty",
			config: {
				apiToken: "${PAGERDUTY_API_TOKEN}",
				serviceNames: ["prod"],
				excludeServiceNames: ["pre-prod"],
				maxIncidents: 5,
				updateInterval: 5 * 60 * 1000,
				colored: true
			}
		},
		{
			module: "MMM-LinksysNet",
			position: "middle_center",
			header: "Home Network",
			config: {
				routerHost: "10.107.8.251",
				password: "${LINKSYS_PASSWORD}",
				updateInterval: 15 * 1000,
				maxVisibleDevices: 6,
				rotateDevicesInterval: 12 * 1000
			}
		},
		{
			module: "MMM-Jast",
			disabled: true,
			position: "top_left",
			header: "Stocks",
			config: {
				currencyStyle: "symbol",
				displayMode: "none",
				showColors: true,
				showCurrency: true,
				showChangePercent: true,
				updateIntervalInSeconds: 300,
				stocks: [
					{ name: "IBM", symbol: "IBM" },
					{ name: "VTI", symbol: "VTI" },
					{ name: "XLK", symbol: "XLK" },
					{ name: "ANT", symbol: "ANT" }
				]
			}
		},
		{
			module: "MMM-LiveStocks",
			position: "top_left",
			header: "Stocks",
			config: {
				stocks: [
					{ name: "IBM", symbol: "IBM" },
					{ name: "VTI", symbol: "VTI" },
					{ name: "XLK", symbol: "XLK" },
					{ name: "ANT", symbol: "ANT" }
				],
				showSparkline: true,
				showLiveDot: true
			}
		},
		{
			module: "MMM-RAIN-MAP",
			disabled: true,
			position: "bottom_right",
			config: {
				animationSpeedMs: 450,
				colorizeTime: true,
				defaultZoomLevel: 14,
				displayTime: true,
				displayTimeline: true,
				displayClockSymbol: true,
				displayHoursBeforeRain: -1,
				invertColors: true,
				provider: "librewxr",
				markers: [
					{ lat: 41.88985, lng: -87.63505, color: "red" }
				],
				mapPositions: [
					{ lat: 41.88985, lng: -87.63505, zoom: 14, loops: 1 }
				],
				mapHeight: "220px",
				mapWidth: "220px",
				maxHistoryFrames: 6,
				radarOpacity: 0.9,
				updateIntervalInSeconds: 600
			}
		},
		{
			module: "MMM-MiniSpotify",
			position: "lower_third",
			config: {
				clientID: "${SPOTIFY_CLIENT_ID}",
				clientSecret: "${SPOTIFY_CLIENT_SECRET}",
				accessToken: "${SPOTIFY_ACCESS_TOKEN}",
				refreshToken: "${SPOTIFY_REFRESH_TOKEN}",
				updateInterval: 8000,
				nanoleaf: {
					host: "${NANOLEAF_HOST}",
					token: "${NANOLEAF_AUTH_TOKEN}",
					enabled: true
				}
			}
		},
		{
			module: "MMM-CTA-Map",
			position: "middle_center",
			config: {
				lat: 41.889889,
				lng: -87.634891,
				apiKey: "${GTFS_REALTIME}",
				radiusMiles: 0.85,
				updateInterval: 20000,
				zoom: 14.5,
				mapWidth: "100%",
				mapHeight: "350px",
				lines: ["Pink", "Green", "Brown", "Red"],
				busRoutes: ["37", "66", "125"]
			}
		},
		{
			module: "MMM-FlightRadar",
			position: "middle_center",
			config: {
				lat: 41.889889,
				lng: -87.634891,
				radiusNm: 22,
				zoom: 10.6,
				mapWidth: "100%",
				mapHeight: "350px",
				updateInterval: 25 * 1000,
				maxAircraft: 30,
				maxLabels: 5
			}
		},
		{
			module: "MMM-PirateSkyForecast",
			position: "bottom_right",
			header: "Chicago Weather",
			config: {
				apikey: "${PIRATE_WEATHER_API_KEY}",
				latitude: 41.889889,
				longitude: -87.634891,
				units: "us",
				iconset: "3c",
				colored: true,
				useAnimatedIcons: false,
				animateMainIconOnly: false,
				updateFadeSpeed: 0,
				concise: true,
				forecastLayout: "tiled",
				showCurrentConditions: true,
				showExtraCurrentConditions: true,
				showSummary: true,
				showHourlyForecast: true,
				hourlyForecastInterval: 2,
				maxHourliesToShow: 4,
				showDailyForecast: true,
				maxDailiesToShow: 4,
				showPrecipitation: true,
				showWind: true,
				mainIconSize: 90,
				forecastTiledIconSize: 54,
				updateInterval: 15
			}
		},
		{
			module: "MMM-MyPlex",
			position: "bottom_right",
			header: "Plex Recently Added",
			config: {
				server: "${PLEX_SERVER_HOST}",
				port: 443,
				https: true,
				token: "${PLEX_TOKEN}",
				serverName: "Plex",
				showRecentlyAddedMovies: true,
				showRecentlyAddedEpisodes: true,
				showNowStreaming: false,
				recentlyAddedMovieLimit: 6,
				recentlyAddedEpisodeLimit: 6,
				lookbackDays: 30,
				recentlyAddedUpdateInterval: 30 * 60 * 1000,
				fadeSpeed: 0,
				slideInterval: 20 * 1000,
				slideOrder: "random",
				layoutMode: "big",
				orientation: "vertical",
				cardLayout: "left"
			}
		},
		{
			module: "MMM-NextUp",
			position: "top_right",
			header: "Next Up",
			config: {
				maxEvents: 5,
				lookaheadDays: 30,
				updateInterval: 5 * 60 * 1000,
				calendars: [
					{
						name: "Personal",
						color: "#38bdf8",
						url: "${GCAL_PRIVATE_URL}"
					}
				]
			}
		},
		{
			module: "MMM-HackerNews",
			position: "top_right",
			header: "Hacker News",
			config: {
				feed: "top",
				poolSize: 15,
				maxVisible: 5,
				rotateInterval: 20 * 1000,
				updateInterval: 10 * 60 * 1000
			}
		},
		{
			module: "MMM-OnSpotify",
			position: "fullscreen_above",
			config: {
				clientID: "${SPOTIFY_CLIENT_ID}",
				clientSecret: "${SPOTIFY_CLIENT_SECRET}",
				accessToken: "${SPOTIFY_ACCESS_TOKEN}",
				refreshToken: "${SPOTIFY_REFRESH_TOKEN}",
				advertisePlayerTheme: false,
				displayWhenEmpty: "logo",
				prefersLargeImageSize: true,
				roundMediaCorners: true,
				roundProgressBar: true,
				useColorInProgressBar: false,
				useColorInTitle: false,
				useColorInUserData: false,
				showBlurBackground: false,
				textAnimations: false,
				spotifyCodeExperimentalShow: false,
				isPlaying: 3,
				isEmpty: 8,
				isPlayingHidden: 3600,
				isEmptyHidden: 3600
			}
		},
		{
			module: "MMM-AmbientArt",
			position: "fullscreen_above",
			config: {
				rotateInterval: 4 * 60 * 1000,
				showClock: true,
				showPlacard: true
			}
		},
		{
			module: "MMM-GameDay",
			position: "fullscreen_above",
			config: {
				updateInterval: 45 * 1000
			}
		},
		{
			module: "MMM-pages",
			config: {
				modules: [
					[
						"clock",
						"MMM-SkyCycle",
						"MMM-LiveStocks",
						"MMM-Polymarket",
						"MMM-MyScoreboard",
						"MMM-CTA-Map",
						"MMM-CTA",
						"MMM-PirateSkyForecast"
					],
					["MMM-OnSpotify"],
					["MMM-AmbientArt"],
					["MMM-GameDay"]
				],
				fixed: ["alert", "MMM-SinricPages"],
				timings: { default: 0 },
				animationTime: 0,
				useLockString: false
			}
		},
		{
			module: "MMM-SinricPages",
			config: {
				appKey: "${SINRIC_APP_KEY}",
				appSecret: "${SINRIC_APP_SECRET}",
				defaultPage: 0,
				pages: [
					{ id: 0, name: "Basic Dashboard", subtitle: "Clock · Stocks · Polymarket · Sports · CTA · Weather" },
					{ id: 1, name: "Spotify Now Playing", subtitle: "Full-screen album art & live track" },
					{ id: 2, name: "Ambient Art", subtitle: "Museum Open Access · Portrait Gallery" },
					{ id: 3, name: "Game Day", subtitle: "Full-screen NFL · EPL · La Liga · UCL" }
				],
				swapGroups: [
					["MMM-PirateSkyForecast", "MMM-MyPlex"],
					["MMM-Polymarket", "MMM-PagerDuty"],
					["MMM-MyScoreboard", "MMM-NextUp"],
					["MMM-MyScoreboard", "MMM-HackerNews"],
					["MMM-CTA-Map", "MMM-LinksysNet", "MMM-FlightRadar"]
				],
				presence: {
					enabled: true,
					targetNames: ["Sarthak-iPhone"],
					targetMacs: ["E6:83:AB:9F:B8:C5", "FA:E6:44:A4:A1:F1"],
					awayTimeoutMinutes: 10,
					quietHours: { start: "00:00", end: "09:00" }
				},
				schedule: {
					enabled: true,
					applyOnBoot: true,
					presets: [
						{
							id: "workday",
							label: "Workday",
							subtitle: "Mon–Fri 9 AM · PagerDuty · Calendar · HN · Spotify · Flights · Weather",
							days: [1, 2, 3, 4, 5],
							time: "09:00",
							show: ["MMM-PagerDuty", "MMM-NextUp", "MMM-HackerNews", "MMM-MiniSpotify", "MMM-FlightRadar", "MMM-PirateSkyForecast"]
						},
						{
							id: "weekend",
							label: "Weekend",
							subtitle: "Sat–Sun 9 AM · Sports · Polymarket · CTA · Weather",
							days: [0, 6],
							time: "09:00",
							show: ["MMM-Polymarket", "MMM-MyScoreboard", "MMM-CTA-Map", "MMM-PirateSkyForecast"],
							hide: ["MMM-MiniSpotify"]
						},
						{
							id: "evening",
							label: "Evening",
							subtitle: "6:00 PM · Sports · Polymarket · Spotify · Flights · Plex",
							days: [0, 1, 2, 3, 4, 5, 6],
							time: "18:00",
							show: ["MMM-Polymarket", "MMM-MyScoreboard", "MMM-MiniSpotify", "MMM-FlightRadar", "MMM-MyPlex"]
						}
					]
				},
				displaySwitch: {
					deviceId: "${SINRIC_DISPLAY_DEVICE_ID}",
					output: "HDMI-A-1",
					mode: "1920x1080",
					transform: "90"
				},
				switches: [
					{
						deviceId: "${SINRIC_NOW_PLAYING_DEVICE_ID}",
						onPage: 1,
						offPage: 0
					}
				]
			}
		}
	]
};

/*************** DO NOT EDIT THE LINE BELOW ***************/
if (typeof module !== "undefined") { module.exports = config; }
