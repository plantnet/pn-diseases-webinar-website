import type { Dictionary } from "./dictionary";

export const fr: Dictionary = {
	meta: {
		title: "Webinaire Pl@ntNet — identification des maladies et ravageurs des plantes",
		description: (date) =>
			`Webinaire en ligne le ${date}\u00a0: découvrez les travaux de Pl@ntNet sur l'identification des maladies et ravageurs des plantes et contribuez, sur le terrain, à améliorer le modèle.`,
		ogLocale: "fr_FR",
		siteName: "Pl@ntNet",
	},
	skipLink: "Aller au contenu principal",
	hero: {
		logoLabel: "Pl@ntNet",
		eyebrow: "Webinaire en ligne",
		heading: "Webinaire Pl@ntNet : identification des maladies et ravageurs des plantes",
		lede: "Découvrez les travaux récents de Pl@ntNet sur la reconnaissance des maladies et ravageurs des plantes, et aidez-nous à améliorer le modèle en partageant vos observations de terrain.",
		audienceLabel: "Public visé\u00a0:",
		audience:
			"chercheurs, conseillers et techniciens agricoles, observateurs de terrain… ayant des connaissance en matière des maladies et ravageurs des plantes.",
	},
	event: {
		intlLocale: "fr-FR",
		time: (hours, minutes) => (minutes === "00" ? `${hours} h` : `${hours} h ${minutes}`),
		timeRange: (from, to) => `de ${from} à ${to}`,
		timeZone: (utcOffset) => `heure de Paris (${utcOffset})`,
		format: "En ligne, en français, sur inscription",
		localTime: (time, utcOffset, date) =>
			`Soit ${date ? `le ${date}, ` : ""}${time} dans votre fuseau horaire (${utcOffset}).`,
		registerLabel: "S'inscrire",
		registrationSoon: "Inscriptions bientôt ouvertes",
		registrationRequired:
			"Inscription gratuite et obligatoire\u00a0: le lien de connexion est envoyé par e-mail aux personnes inscrites.",
		addToCalendar: "Ajouter à mon agenda",
		calendarGoogle: "Google Agenda",
		calendarOutlook: "Outlook",
		calendarFile: "Fichier .ics (Apple, Thunderbird…)",
		live: "Le webinaire est en cours. Les personnes inscrites ont reçu le lien de connexion par e-mail.",
		ended: (date) =>
			`Le webinaire a eu lieu le ${date}. Son enregistrement sera bientôt publié sur cette page.`,
		replayHeading: "Revoir le webinaire",
		watchOnYoutube: "Voir l'enregistrement sur YouTube",
		playHere: "Lire la vidéo ici (contenu hébergé par YouTube)",
		videoTitle:
			"Enregistrement du webinaire Pl@ntNet sur l'identification des maladies et ravageurs des plantes",
		slides: "Télécharger les diapositives",
		calendarTitle: "Webinaire Pl@ntNet : identification des maladies et ravageurs des plantes",
		calendarLocation: "En ligne",
		calendarDescription: (pageUrl) =>
			`Le lien de connexion est envoyé par e-mail aux personnes inscrites. Programme et inscription\u00a0: ${pageUrl}`,
	},
	programme: {
		heading: "Programme",
		upcoming: "Le programme détaillé sera publié ici prochainement.",
		items: [],
	},
	speakers: {
		heading: "Intervenants",
		people: [
			{
				name: "Thomas Paillot",
				organisation: "Inria",
				role: "Ingénieur logiciel",
				url: "https://www.linkedin.com/in/thomaspaillot/",
			},
			{
				name: "Lydia Bousset-Vaslin",
				organisation: "INRAE",
				role: "Chargée de recherche",
				url: "https://igepp.hub.inrae.fr/annuaire/bousset-vaslin-lydia",
			},
		],
	},
	showcase: {
		heading: "Pl@ntNet et les maladies et ravageurs des plantes",
		intro:
			"Avec le projet Pl@ntAgroEco, Pl@ntNet développe la détection et la reconnaissance des maladies et ravageurs des plantes à partir de photos, en s'appuyant sur l'apprentissage profond et les sciences participatives. Le webinaire présente les premiers résultats.",
		stats: [
			{ value: "400+", label: "maladies et ravageurs illustrés" },
			{ value: "130+", label: "espèces hôtes" },
			{ value: "40 000+", label: "observations" },
		],
		photos: {
			fungal: {
				caption: "Maladie fongique\u00a0: rouille sur céréale",
				alt: "Feuille de céréale couverte de pustules orange de rouille.",
			},
			bacterial: {
				caption: "Maladie bactérienne\u00a0: chancre des agrumes",
				alt: "Feuille d'agrume portant des taches brunes liégeuses entourées d'un halo jaune.",
			},
			pest: {
				caption: "Ravageur\u00a0: teigne du poireau",
				alt: "Feuille de poireau rongée de l'intérieur, avec la chenille dans sa galerie.",
			},
		},
		photoCredit: "Photo\u00a0:",
		diseasesLinkLabel: "Explorer les maladies et ravageurs dans Pl@ntNet",
	},
	contribute: {
		heading: "Contribuer depuis le terrain",
		intro:
			"Le modèle apprend à partir de photos de symptômes prises sur le terrain. Votre expertise est précieuse : chaque observation bien documentée améliore la reconnaissance des maladies et ravageurs pour tous les utilisateurs.",
		steps: [
			{
				title: "Installez Pl@ntNet",
				text: "L'application est gratuite sur iOS et Android, et disponible dans le navigateur.",
			},
			{
				title: "Photographiez les symptômes",
				text: "Cadrez de près l'organe atteint, puis la plante entière. Prenez plusieurs photos nettes, en lumière naturelle.",
			},
			{
				title: "Partagez vos observations",
				text: "Indiquez la plante hôte et partagez l'observation depuis votre compte Pl@ntNet.",
			},
		],
		appStore: "Télécharger dans l'App Store",
		googlePlay: "Disponible sur Google Play",
		webApp: "Version web",
	},
	faq: {
		heading: "Questions fréquentes",
		registration: {
			question: "Comment m'inscrire\u00a0?",
			answerSoon:
				"Le formulaire d'inscription sera accessible en haut de cette page dès son ouverture. L'inscription est obligatoire\u00a0: le lien de connexion est envoyé uniquement par e-mail aux personnes inscrites.",
			answerOpen:
				"Avec le bouton «\u00a0S'inscrire\u00a0» en haut de cette page. L'inscription est obligatoire\u00a0: le lien de connexion est envoyé uniquement par e-mail aux personnes inscrites.",
		},
		items: [
			{
				question: "Le webinaire sera-t-il enregistré ?",
				answer: "Oui. L'enregistrement sera publié sur cette page après le webinaire.",
			},
			{
				question: "Faut-il un compte Pl@ntNet pour contribuer ?",
				answer:
					"Oui, un compte gratuit permet de partager vos observations et de suivre leur identification. Il se crée depuis l'application ou sur la version web.",
			},
			{
				question: "En quelle langue se déroule le webinaire\u00a0?",
				answer: "En français.",
			},
			{
				question: "Une autre question ?",
				answer: "Écrivez-nous à contact@plantnet.org.",
			},
		],
	},
	footer: {
		about:
			"Pl@ntNet est un projet de science participative qui aide à identifier les plantes à partir de photos.",
		plantnetLinkLabel: "Découvrir Pl@ntNet",
		contactLabel: "Contact",
		support:
			"Webinaire organisé dans le cadre du projet Pl@ntAgroEco, avec Inria et INRAE, financé par l'Agence nationale de la recherche au titre de France 2030 (PEPR Agroécologie et numérique).",
		supportLinkLabel: "Le projet Pl@ntAgroEco",
		partnersHeading: "Partenaires",
	},
};
