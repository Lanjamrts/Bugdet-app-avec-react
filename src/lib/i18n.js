/**
 * Lightweight internationalisation: FR/EN dictionaries, pluralisation via
 * Intl.PluralRules and number/date formatting via Intl. No heavy dependency.
 */
import { formatMoney, formatMoneyParts as formatMoneyPartsValue, formatNumber as formatNumberValue } from "./money.js"
import { formatDate as formatDateValue, formatMonthLabel } from "./dates.js"

export const LOCALES = ["fr", "en"]
export const LOCALE_LABELS = { fr: "Français", en: "English" }

/** Map a short locale code to a full Intl locale. */
export function intlLocale(locale) {
  return locale === "en" ? "en-US" : "fr-FR"
}

/** Curated fallback list when Intl.supportedValuesOf is unavailable. */
const FALLBACK_CURRENCIES = [
  "EUR", "USD", "GBP", "CHF", "CAD", "AUD", "JPY", "MGA", "XOF", "XAF",
  "MAD", "TND", "DZD", "ZAR", "CNY", "INR", "BRL", "MXN", "SEK", "NOK",
  "DKK", "PLN", "CZK", "RON", "HUF", "TRY", "ILS", "AED", "SGD", "KRW",
]

/**
 * Currency options for the settings combobox, sorted by label.
 * @param {"fr"|"en"} [locale="fr"]
 * @returns {Array<{code: string, label: string}>}
 */
export function getCurrencyOptions(locale = "fr") {
  const codes = typeof Intl.supportedValuesOf === "function"
    ? Intl.supportedValuesOf("currency")
    : FALLBACK_CURRENCIES
  let names
  try {
    names = new Intl.DisplayNames([intlLocale(locale)], { type: "currency" })
  } catch {
    names = null
  }
  return codes
    .map((code) => ({ code, label: names ? names.of(code) || code : code }))
    .sort((a, b) => a.label.localeCompare(b.label, intlLocale(locale)))
}

const fr = {
  "app.name": "Marge",
  "app.tagline": "Vos comptes, sans bruit",
  "nav.overview": "Vue d'ensemble",
  "nav.transactions": "Transactions",
  "nav.budgets": "Budgets",
  "nav.goals": "Objectifs",
  "nav.accounts": "Comptes",
  "nav.categories": "Catégories",
  "nav.reports": "Rapports",
  "nav.settings": "Réglages",
  "nav.sections": "Sections",
  "nav.more": "Plus",

  "common.save": "Enregistrer",
  "common.cancel": "Annuler",
  "common.delete": "Supprimer",
  "common.edit": "Modifier",
  "common.duplicate": "Dupliquer",
  "common.add": "Ajouter",
  "common.close": "Fermer",
  "common.search": "Rechercher",
  "common.filter": "Filtrer",
  "common.filters": "Filtres",
  "common.all": "Tous",
  "common.none": "Aucun",
  "common.confirm": "Confirmer",
  "common.undo": "Annuler",
  "common.loading": "Chargement…",
  "common.today": "Aujourd'hui",
  "common.yesterday": "Hier",
  "common.noData": "Aucune donnée",
  "common.noResults": "Aucun résultat",
  "common.apply": "Appliquer",
  "common.reset": "Réinitialiser",
  "common.export": "Exporter",
  "common.import": "Importer",
  "common.optional": "facultatif",
  "common.required": "obligatoire",
  "common.of": "sur",
  "common.noLimit": "Sans limite",
  "common.back": "Retour",
  "common.next": "Suivant",
  "common.name": "Nom",
  "common.color": "Couleur",
  "common.icon": "Icône",
  "common.type": "Type",
  "common.date": "Date",
  "common.amount": "Montant",
  "common.category": "Catégorie",
  "common.account": "Compte",
  "common.note": "Note",
  "common.select": "Sélectionner",
  "common.showMore": "Afficher plus",
  "common.tableView": "Vue tableau",
  "common.chartView": "Vue graphique",
  "common.skipToContent": "Aller au contenu",

  "onboarding.title": "Bienvenue dans Marge",
  "onboarding.subtitle": "Quelques réglages, et vos finances sont prêtes. Tout reste dans votre navigateur.",
  "onboarding.language": "Langue",
  "onboarding.currency": "Devise",
  "onboarding.currencyNote": "Vous pourrez la changer plus tard. Les montants existants ne sont pas convertis.",
  "onboarding.appearance": "Apparence",
  "onboarding.appearanceNote": "Choisissez un thème. Vous pourrez le changer à tout moment.",
  "onboarding.demoTitle": "Explorer avec des données de démonstration ?",
  "onboarding.demoText": "Des transactions réalistes, datées de ce mois-ci. Vous pourrez tout effacer ensuite.",
  "onboarding.loadDemo": "Charger la démo",
  "onboarding.startEmpty": "Commencer vide",
  "onboarding.privacy": "Aucune donnée ne quitte cet appareil.",

  "period.previous": "Mois précédent",
  "period.next": "Mois suivant",
  "period.previousYear": "Année précédente",
  "period.nextYear": "Année suivante",
  "period.view": "Période",
  "period.thisMonth": "Ce mois-ci",
  "period.thisMonthShort": "Mois",
  "period.pickMonth": "Choisir un mois",
  "period.last3": "3 derniers mois",
  "period.last3Short": "3 mois",
  "period.thisYear": "Cette année",
  "period.thisYearShort": "Année",
  "period.custom": "Période personnalisée",
  "period.customShort": "Perso.",
  "period.from": "Du",
  "period.to": "Au",

  "summary.balance": "Solde de la période",
  "summary.income": "Revenus",
  "summary.expense": "Dépenses",
  "summary.savingsRate": "Taux d'épargne",
  "summary.averageDaily": "Dépense quotidienne moyenne",
  "summary.projected": "Projection fin de mois",
  "summary.netWorth": "Patrimoine net",
  "summary.vsPrevious": "vs mois précédent",
  "summary.monthProgress": "Écoulé ce mois",

  "transaction.add": "Nouvelle transaction",
  "transaction.edit": "Modifier la transaction",
  "transaction.income": "Revenu",
  "transaction.expense": "Dépense",
  "transaction.transfer": "Transfert",
  "transaction.fromAccount": "Compte source",
  "transaction.toAccount": "Compte destination",
  "transaction.recurring": "Répéter",
  "transaction.frequency": "Fréquence",
  "transaction.weekly": "Hebdomadaire",
  "transaction.monthly": "Mensuel",
  "transaction.yearly": "Annuel",
  "transaction.endDate": "Fin le",
  "transaction.searchPlaceholder": "Rechercher une note, un montant…",
  "transaction.sortNewest": "Plus récentes",
  "transaction.sortOldest": "Plus anciennes",
  "transaction.sortHighest": "Montant décroissant",
  "transaction.sortLowest": "Montant croissant",
  "transaction.subtotal": "Total du jour",
  "transaction.noTransactions": "Aucune transaction sur cette période.",
  "transaction.noTransactionsHint": "Ajoutez une transaction pour commencer.",
  "transaction.noResults": "Aucune transaction ne correspond à ces filtres.",
  "transaction.noResultsHint": "Effacez ou modifiez les filtres pour retrouver vos transactions.",
  "transaction.clearFilters": "Effacer les filtres",
  "transaction.selected": { one: "{count} sélectionnée", other: "{count} sélectionnées" },
  "transaction.bulkDelete": "Supprimer la sélection",
  "transaction.bulkCategory": "Changer la catégorie",
  "transaction.deleteConfirm": { one: "Supprimer {count} transaction ?", other: "Supprimer {count} transactions ?" },
  "transaction.deleted": "Transaction supprimée",
  "transaction.saved": "Transaction enregistrée",
  "transaction.recurringBadge": "Récurrente",
  "transaction.typeFilter": "Type",
  "transaction.categoryFilter": "Catégories",
  "transaction.accountFilter": "Compte",
  "transaction.minAmount": "Montant min",
  "transaction.maxAmount": "Montant max",
  "transaction.dateFrom": "Date de début",
  "transaction.dateTo": "Date de fin",
  "transaction.showing": "{shown} affichées sur {total}",

  "validation.amountRequired": "Saisissez un montant.",
  "validation.amountPositive": "Le montant doit être supérieur à zéro.",
  "validation.amountInvalid": "Montant invalide.",
  "validation.categoryRequired": "Choisissez une catégorie.",
  "validation.dateRequired": "Choisissez une date.",
  "validation.dateInvalid": "Date invalide.",
  "validation.targetPositive": "L'objectif doit être supérieur à zéro.",
  "validation.nameRequired": "Saisissez un nom.",
  "validation.differentAccounts": "Les comptes doivent être différents.",

  "category.housing": "Logement",
  "category.groceries": "Alimentation",
  "category.transport": "Transport",
  "category.health": "Santé",
  "category.leisure": "Loisirs",
  "category.shopping": "Achats",
  "category.bills": "Factures",
  "category.education": "Éducation",
  "category.subscriptions": "Abonnements",
  "category.other": "Autre",
  "category.salary": "Salaire",
  "category.freelance": "Freelance",
  "category.gifts": "Cadeaux",
  "category.investments": "Investissements",
  "category.other-income": "Autres revenus",
  "category.manage": "Gérer les catégories",
  "category.add": "Nouvelle catégorie",
  "category.edit": "Modifier la catégorie",
  "category.archived": "Archivée",
  "category.archive": "Archiver",
  "category.unarchive": "Désarchiver",
  "category.moveUp": "Monter",
  "category.moveDown": "Descendre",
  "category.inUse": { one: "Cette catégorie contient {count} transaction.", other: "Cette catégorie contient {count} transactions." },
  "category.reassignFirst": "Réattribuez-les avant de supprimer la catégorie.",
  "category.delete": "Supprimer la catégorie",
  "category.showArchived": "Afficher les archivées",
  "category.empty": "Aucune catégorie ici.",

  "budget.title": "Budgets",
  "budget.perCategory": "Par catégorie",
  "budget.editLimit": "Modifier la limite",
  "budget.noLimit": "Sans limite",
  "budget.under": "Dans le budget",
  "budget.warning": "Proche de la limite",
  "budget.reached": "Limite atteinte",
  "budget.over": "Dépassement de {amount}",
  "budget.copyLastMonth": "Copier le mois dernier",
  "budget.total": "Budget total",
  "budget.projected": "Projection : {amount}",
  "budget.setTotal": "Définir un budget total",
  "budget.editTotalLimit": "Modifier le budget total",
  "budget.totalProgress": "Budget total : progression",
  "budget.remaining": "Reste : {amount}",
  "budget.defaultHint": "Sans limite définie pour ce mois.",
  "budget.monthlyDefault": "Limite par défaut",
  "budget.limitZero": "Limite à zéro",

  "account.default": "Compte courant",
  "account.manage": "Comptes",
  "account.add": "Nouveau compte",
  "account.edit": "Modifier le compte",
  "account.openingBalance": "Solde initial",
  "account.balance": "Solde",
  "account.cash": "Espèces",
  "account.bank": "Banque",
  "account.mobile-money": "Mobile money",
  "account.savings": "Épargne",
  "account.card": "Carte",
  "account.archived": "Archivé",
  "account.empty": "Aucun compte.",

  "goal.title": "Objectifs d'épargne",
  "goal.add": "Nouvel objectif",
  "goal.edit": "Modifier l'objectif",
  "goal.name": "Nom de l'objectif",
  "goal.target": "Cible",
  "goal.saved": "Épargné",
  "goal.deadline": "Échéance",
  "goal.contribute": "Ajouter",
  "goal.withdraw": "Retirer",
  "goal.contributions": "Versements",
  "goal.completed": "Objectif atteint",
  "goal.estimated": "Atteint vers {date}",
  "goal.atPace": "Au rythme actuel",
  "goal.noPace": "Ajoutez des versements pour estimer une date.",
  "goal.empty": "Aucun objectif pour l'instant.",
  "goal.emptyHint": "Un objectif donne un sens à votre épargne.",

  "recurring.title": "Transactions récurrentes",
  "recurring.add": "Nouvelle règle",
  "recurring.upcoming": "À venir",
  "recurring.next30": "30 prochains jours",
  "recurring.none": "Aucune occurrence à venir.",
  "recurring.lastGenerated": "Dernière génération : {date}",
  "recurring.empty": "Aucune règle récurrente.",

  "reports.title": "Rapports",
  "reports.incomeVsExpense": "Revenus et dépenses",
  "reports.netSavings": "Épargne nette",
  "reports.breakdown": "Répartition par catégorie",
  "reports.top5": "5 plus grandes dépenses",
  "reports.dailySpend": "Dépenses quotidiennes",
  "reports.heatLegend": "Intensité des dépenses",
  "reports.less": "Moins",
  "reports.more": "Plus",
  "reports.biggestChange": "Plus fort changement",
  "reports.history12": "12 derniers mois",
  "reports.empty": "Pas assez de données pour ce rapport.",

  "settings.title": "Réglages",
  "settings.language": "Langue",
  "settings.currency": "Devise",
  "settings.currencyWarning": "Changer de devise ne convertit pas les montants existants.",
  "settings.firstDayOfWeek": "Premier jour de la semaine",
  "settings.sunday": "Dimanche",
  "settings.monday": "Lundi",
  "settings.csvSeparator": "Séparateur CSV",
  "settings.semicolon": "Point-virgule ( ; )",
  "settings.comma": "Virgule ( , )",
  "settings.theme": "Thème",
  "settings.system": "Système",
  "settings.light": "Clair",
  "settings.dark": "Sombre",
  "settings.data": "Données",
  "settings.exportCsv": "Exporter en CSV",
  "settings.exportJson": "Sauvegarde JSON complète",
  "settings.importCsv": "Importer un CSV",
  "settings.importJson": "Restaurer une sauvegarde",
  "settings.reset": "Tout effacer",
  "settings.storage": "Espace utilisé",
  "settings.storageUnknown": "Non disponible",
  "settings.loadDemo": "Charger des données de démo",
  "settings.clearAll": "Effacer toutes les données",
  "settings.clearConfirm": "Toutes vos données seront supprimées. Cette action est irréversible.",
  "settings.searchCurrency": "Rechercher une devise…",
  "settings.saved": "Réglages enregistrés",

  "import.title": "Importer des données",
  "import.chooseFile": "Choisir un fichier",
  "import.preview": "Aperçu",
  "import.mapping": "Correspondance des colonnes",
  "import.rowsFound": { one: "{count} ligne trouvée", other: "{count} lignes trouvées" },
  "import.duplicates": { one: "{count} doublon détecté", other: "{count} doublons détectés" },
  "import.merge": "Fusionner",
  "import.replace": "Remplacer",
  "import.summary": "Résumé de l'import",
  "import.imported": "{count} importées",
  "import.skipped": "{count} ignorées",
  "import.invalid": "Fichier illisible ou invalide.",
  "import.date": "Date",
  "import.note": "Note",
  "import.amount": "Montant",
  "import.type": "Type",
  "import.category": "Catégorie",
  "import.account": "Compte",

  "toast.saved": "Enregistré",
  "toast.exported": "Export terminé",
  "toast.imported": "Import terminé",
  "toast.storageError": "Sauvegarde impossible : {message}. Vos données sont conservées en mémoire.",
  "toast.updateAvailable": "Une mise à jour est disponible.",
  "toast.reload": "Recharger",

  "error.title": "Quelque chose a coincé",
  "error.message": "L'interface a rencontré une erreur. Vos données sont intactes.",
  "error.exportFirst": "Exporter mes données",
  "error.reset": "Réinitialiser l'interface",

  "shortcuts.title": "Raccourcis clavier",
  "shortcuts.new": "Nouvelle transaction",
  "shortcuts.search": "Rechercher",
  "shortcuts.prevMonth": "Mois précédent",
  "shortcuts.nextMonth": "Mois suivant",
  "shortcuts.go": "Aller à",
  "shortcuts.overview": "Vue d'ensemble",
  "shortcuts.transactions": "Transactions",
  "shortcuts.budgets": "Budgets",
  "shortcuts.settings": "Réglages",
  "shortcuts.help": "Afficher cette aide",
  "shortcuts.then": "puis",
  "shortcuts.hint": "Appuyez sur ? n'importe où",

  "a11y.openMenu": "Ouvrir le menu",
  "a11y.deleteTransaction": "Supprimer la transaction",
  "a11y.editTransaction": "Modifier la transaction",
  "a11y.progress": "Progression du budget",
  "a11y.money": "Montant",
  "a11y.selectAll": "Tout sélectionner",
  "a11y.sort": "Trier",
  "a11y.closeDialog": "Fermer la fenêtre",
  "a11y.categoryColor": "Couleur de la catégorie",
  "a11y.reorder": "Déplacer",
  "a11y.fab": "Ajouter une transaction",
  "a11y.tableAlternative": "Vue tableau des données",

  "empty.title": "Rien à afficher",
  "empty.dashboard": "Votre vue d'ensemble apparaîtra ici dès la première transaction.",
  "empty.chart": "Aucune dépense sur cette période.",
  "empty.chartHint": "Les dépenses de la période apparaîtront ici.",
  "empty.budget": "Définissez une limite pour suivre vos dépenses.",
  "empty.reports": "Quelques mois de données rendront ces graphiques utiles.",
}

const en = {
  "app.name": "Marge",
  "app.tagline": "Your accounts, without the noise",
  "nav.overview": "Overview",
  "nav.transactions": "Transactions",
  "nav.budgets": "Budgets",
  "nav.goals": "Goals",
  "nav.accounts": "Accounts",
  "nav.categories": "Categories",
  "nav.reports": "Reports",
  "nav.settings": "Settings",
  "nav.sections": "Sections",
  "nav.more": "More",

  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.duplicate": "Duplicate",
  "common.add": "Add",
  "common.close": "Close",
  "common.search": "Search",
  "common.filter": "Filter",
  "common.filters": "Filters",
  "common.all": "All",
  "common.none": "None",
  "common.confirm": "Confirm",
  "common.undo": "Undo",
  "common.loading": "Loading…",
  "common.today": "Today",
  "common.yesterday": "Yesterday",
  "common.noData": "No data",
  "common.noResults": "No results",
  "common.apply": "Apply",
  "common.reset": "Reset",
  "common.export": "Export",
  "common.import": "Import",
  "common.optional": "optional",
  "common.required": "required",
  "common.of": "of",
  "common.noLimit": "No limit",
  "common.back": "Back",
  "common.next": "Next",
  "common.name": "Name",
  "common.color": "Color",
  "common.icon": "Icon",
  "common.type": "Type",
  "common.date": "Date",
  "common.amount": "Amount",
  "common.category": "Category",
  "common.account": "Account",
  "common.note": "Note",
  "common.select": "Select",
  "common.showMore": "Show more",
  "common.tableView": "Table view",
  "common.chartView": "Chart view",
  "common.skipToContent": "Skip to content",

  "onboarding.title": "Welcome to Marge",
  "onboarding.subtitle": "A few settings and your finances are ready. Everything stays in your browser.",
  "onboarding.language": "Language",
  "onboarding.currency": "Currency",
  "onboarding.currencyNote": "You can change it later. Existing amounts are not converted.",
  "onboarding.appearance": "Appearance",
  "onboarding.appearanceNote": "Choose a theme. You can change it at any time.",
  "onboarding.demoTitle": "Explore with demo data?",
  "onboarding.demoText": "Realistic transactions dated this month. You can clear everything later.",
  "onboarding.loadDemo": "Load demo data",
  "onboarding.startEmpty": "Start empty",
  "onboarding.privacy": "No data ever leaves this device.",

  "period.previous": "Previous month",
  "period.next": "Next month",
  "period.previousYear": "Previous year",
  "period.nextYear": "Next year",
  "period.view": "Period",
  "period.thisMonth": "This month",
  "period.thisMonthShort": "Month",
  "period.pickMonth": "Pick a month",
  "period.last3": "Last 3 months",
  "period.last3Short": "3 months",
  "period.thisYear": "This year",
  "period.thisYearShort": "Year",
  "period.custom": "Custom range",
  "period.customShort": "Custom",
  "period.from": "From",
  "period.to": "To",

  "summary.balance": "Period balance",
  "summary.income": "Income",
  "summary.expense": "Expenses",
  "summary.savingsRate": "Savings rate",
  "summary.averageDaily": "Average daily spend",
  "summary.projected": "Projected month end",
  "summary.netWorth": "Net worth",
  "summary.vsPrevious": "vs previous month",
  "summary.monthProgress": "Elapsed this month",

  "transaction.add": "New transaction",
  "transaction.edit": "Edit transaction",
  "transaction.income": "Income",
  "transaction.expense": "Expense",
  "transaction.transfer": "Transfer",
  "transaction.fromAccount": "From account",
  "transaction.toAccount": "To account",
  "transaction.recurring": "Repeat",
  "transaction.frequency": "Frequency",
  "transaction.weekly": "Weekly",
  "transaction.monthly": "Monthly",
  "transaction.yearly": "Yearly",
  "transaction.endDate": "Ends on",
  "transaction.searchPlaceholder": "Search a note, an amount…",
  "transaction.sortNewest": "Newest first",
  "transaction.sortOldest": "Oldest first",
  "transaction.sortHighest": "Highest first",
  "transaction.sortLowest": "Lowest first",
  "transaction.subtotal": "Day total",
  "transaction.noTransactions": "No transactions in this period.",
  "transaction.noTransactionsHint": "Add a transaction to get started.",
  "transaction.noResults": "No transactions match these filters.",
  "transaction.noResultsHint": "Clear or adjust the filters to see your transactions.",
  "transaction.clearFilters": "Clear filters",
  "transaction.selected": { one: "{count} selected", other: "{count} selected" },
  "transaction.bulkDelete": "Delete selection",
  "transaction.bulkCategory": "Change category",
  "transaction.deleteConfirm": { one: "Delete {count} transaction?", other: "Delete {count} transactions?" },
  "transaction.deleted": "Transaction deleted",
  "transaction.saved": "Transaction saved",
  "transaction.recurringBadge": "Recurring",
  "transaction.typeFilter": "Type",
  "transaction.categoryFilter": "Categories",
  "transaction.accountFilter": "Account",
  "transaction.minAmount": "Min amount",
  "transaction.maxAmount": "Max amount",
  "transaction.dateFrom": "From date",
  "transaction.dateTo": "To date",
  "transaction.showing": "{shown} shown of {total}",

  "validation.amountRequired": "Enter an amount.",
  "validation.amountPositive": "The amount must be greater than zero.",
  "validation.amountInvalid": "Invalid amount.",
  "validation.categoryRequired": "Choose a category.",
  "validation.dateRequired": "Choose a date.",
  "validation.dateInvalid": "Invalid date.",
  "validation.targetPositive": "The target must be greater than zero.",
  "validation.nameRequired": "Enter a name.",
  "validation.differentAccounts": "The accounts must be different.",

  "category.housing": "Housing",
  "category.groceries": "Groceries",
  "category.transport": "Transport",
  "category.health": "Health",
  "category.leisure": "Leisure",
  "category.shopping": "Shopping",
  "category.bills": "Bills",
  "category.education": "Education",
  "category.subscriptions": "Subscriptions",
  "category.other": "Other",
  "category.salary": "Salary",
  "category.freelance": "Freelance",
  "category.gifts": "Gifts",
  "category.investments": "Investments",
  "category.other-income": "Other income",
  "category.manage": "Manage categories",
  "category.add": "New category",
  "category.edit": "Edit category",
  "category.archived": "Archived",
  "category.archive": "Archive",
  "category.unarchive": "Unarchive",
  "category.moveUp": "Move up",
  "category.moveDown": "Move down",
  "category.inUse": { one: "This category has {count} transaction.", other: "This category has {count} transactions." },
  "category.reassignFirst": "Reassign them before deleting the category.",
  "category.delete": "Delete category",
  "category.showArchived": "Show archived",
  "category.empty": "No categories here.",

  "budget.title": "Budgets",
  "budget.perCategory": "By category",
  "budget.editLimit": "Edit limit",
  "budget.noLimit": "No limit",
  "budget.under": "On track",
  "budget.warning": "Approaching limit",
  "budget.reached": "Limit reached",
  "budget.over": "Over by {amount}",
  "budget.copyLastMonth": "Copy last month",
  "budget.total": "Total budget",
  "budget.projected": "Projected: {amount}",
  "budget.setTotal": "Set a total budget",
  "budget.editTotalLimit": "Edit total budget",
  "budget.totalProgress": "Total budget progress",
  "budget.remaining": "Remaining: {amount}",
  "budget.defaultHint": "No limit set for this month.",
  "budget.monthlyDefault": "Default limit",
  "budget.limitZero": "Zero limit",

  "account.default": "Everyday account",
  "account.manage": "Accounts",
  "account.add": "New account",
  "account.edit": "Edit account",
  "account.openingBalance": "Opening balance",
  "account.balance": "Balance",
  "account.cash": "Cash",
  "account.bank": "Bank",
  "account.mobile-money": "Mobile money",
  "account.savings": "Savings",
  "account.card": "Card",
  "account.archived": "Archived",
  "account.empty": "No accounts.",

  "goal.title": "Savings goals",
  "goal.add": "New goal",
  "goal.edit": "Edit goal",
  "goal.name": "Goal name",
  "goal.target": "Target",
  "goal.saved": "Saved",
  "goal.deadline": "Deadline",
  "goal.contribute": "Contribute",
  "goal.withdraw": "Withdraw",
  "goal.contributions": "Contributions",
  "goal.completed": "Goal complete",
  "goal.estimated": "Reached around {date}",
  "goal.atPace": "At the current pace",
  "goal.noPace": "Add contributions to estimate a date.",
  "goal.empty": "No goals yet.",
  "goal.emptyHint": "A goal gives your saving a purpose.",

  "recurring.title": "Recurring transactions",
  "recurring.add": "New rule",
  "recurring.upcoming": "Upcoming",
  "recurring.next30": "Next 30 days",
  "recurring.none": "Nothing coming up.",
  "recurring.lastGenerated": "Last generated: {date}",
  "recurring.empty": "No recurring rules.",

  "reports.title": "Reports",
  "reports.incomeVsExpense": "Income and expenses",
  "reports.netSavings": "Net savings",
  "reports.breakdown": "Breakdown by category",
  "reports.top5": "5 largest expenses",
  "reports.dailySpend": "Daily spending",
  "reports.heatLegend": "Spending intensity",
  "reports.less": "Less",
  "reports.more": "More",
  "reports.biggestChange": "Biggest change",
  "reports.history12": "Last 12 months",
  "reports.empty": "Not enough data for this report yet.",

  "settings.title": "Settings",
  "settings.language": "Language",
  "settings.currency": "Currency",
  "settings.currencyWarning": "Changing currency does not convert existing amounts.",
  "settings.firstDayOfWeek": "First day of week",
  "settings.sunday": "Sunday",
  "settings.monday": "Monday",
  "settings.csvSeparator": "CSV separator",
  "settings.semicolon": "Semicolon ( ; )",
  "settings.comma": "Comma ( , )",
  "settings.theme": "Theme",
  "settings.system": "System",
  "settings.light": "Light",
  "settings.dark": "Dark",
  "settings.data": "Data",
  "settings.exportCsv": "Export as CSV",
  "settings.exportJson": "Full JSON backup",
  "settings.importCsv": "Import a CSV",
  "settings.importJson": "Restore a backup",
  "settings.reset": "Clear everything",
  "settings.storage": "Storage used",
  "settings.storageUnknown": "Unavailable",
  "settings.loadDemo": "Load demo data",
  "settings.clearAll": "Clear all data",
  "settings.clearConfirm": "All your data will be deleted. This cannot be undone.",
  "settings.searchCurrency": "Search a currency…",
  "settings.saved": "Settings saved",

  "import.title": "Import data",
  "import.chooseFile": "Choose a file",
  "import.preview": "Preview",
  "import.mapping": "Column mapping",
  "import.rowsFound": { one: "{count} row found", other: "{count} rows found" },
  "import.duplicates": { one: "{count} duplicate detected", other: "{count} duplicates detected" },
  "import.merge": "Merge",
  "import.replace": "Replace",
  "import.summary": "Import summary",
  "import.imported": "{count} imported",
  "import.skipped": "{count} skipped",
  "import.invalid": "Unreadable or invalid file.",
  "import.date": "Date",
  "import.note": "Note",
  "import.amount": "Amount",
  "import.type": "Type",
  "import.category": "Category",
  "import.account": "Account",

  "toast.saved": "Saved",
  "toast.exported": "Export complete",
  "toast.imported": "Import complete",
  "toast.storageError": "Cannot save: {message}. Your data is kept in memory.",
  "toast.reload": "Reload",
  "toast.updateAvailable": "An update is available.",

  "error.title": "Something went wrong",
  "error.message": "The interface hit an error. Your data is intact.",
  "error.exportFirst": "Export my data",
  "error.reset": "Reset the interface",

  "shortcuts.title": "Keyboard shortcuts",
  "shortcuts.new": "New transaction",
  "shortcuts.search": "Search",
  "shortcuts.prevMonth": "Previous month",
  "shortcuts.nextMonth": "Next month",
  "shortcuts.go": "Go to",
  "shortcuts.overview": "Overview",
  "shortcuts.transactions": "Transactions",
  "shortcuts.budgets": "Budgets",
  "shortcuts.settings": "Settings",
  "shortcuts.help": "Show this help",
  "shortcuts.then": "then",
  "shortcuts.hint": "Press ? anywhere",

  "a11y.openMenu": "Open menu",
  "a11y.deleteTransaction": "Delete transaction",
  "a11y.editTransaction": "Edit transaction",
  "a11y.progress": "Budget progress",
  "a11y.money": "Amount",
  "a11y.selectAll": "Select all",
  "a11y.sort": "Sort",
  "a11y.closeDialog": "Close dialog",
  "a11y.categoryColor": "Category color",
  "a11y.reorder": "Move",
  "a11y.fab": "Add a transaction",
  "a11y.tableAlternative": "Data table view",

  "empty.title": "Nothing to show",
  "empty.dashboard": "Your overview will appear here after the first transaction.",
  "empty.chart": "No expenses in this period.",
  "empty.chartHint": "This period's expenses will appear here.",
  "empty.budget": "Set a limit to start tracking your spending.",
  "empty.reports": "A few months of data will make these charts useful.",
}

const dictionaries = { fr, en }

let currentLocale = "fr"
const listeners = new Set()

/**
 * Apply the locale to the document root (no-op on the server).
 * @param {"fr"|"en"} locale
 */
function applyDocumentLang(locale) {
  if (typeof document !== "undefined") document.documentElement.lang = locale
}

applyDocumentLang(currentLocale)

/**
 * Get the active locale.
 * @returns {"fr"|"en"}
 */
export function getLocale() {
  return currentLocale
}

/**
 * Change the active locale and notify subscribers.
 * @param {"fr"|"en"} locale
 */
export function setLocale(locale) {
  if (!LOCALES.includes(locale) || locale === currentLocale) return
  currentLocale = locale
  applyDocumentLang(locale)
  listeners.forEach((listener) => listener())
}

/**
 * Stable snapshot for React's useSyncExternalStore.
 * @returns {"fr"|"en"}
 */
export function getLocaleSnapshot() {
  return currentLocale
}

/**
 * Subscribe to locale changes.
 * @param {() => void} listener
 * @returns {() => void} unsubscribe.
 */
export function subscribeLocale(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Translate a key, with `{param}` interpolation and Intl plural forms when
 * the dictionary value is an object keyed by plural category.
 * @param {string} key
 * @param {Record<string, string|number>} [params]
 * @param {"fr"|"en"} [locale=getLocale()]
 * @returns {string}
 */
export function t(key, params = {}, locale = getLocale()) {
  const dictionary = dictionaries[locale] || dictionaries.en
  let value = dictionary[key] ?? dictionaries.en[key] ?? key
  if (value && typeof value === "object" && "count" in params) {
    const category = new Intl.PluralRules(intlLocale(locale)).select(Number(params.count))
    value = value[category] ?? value.other ?? value.one ?? String(value)
  }
  return String(value).replace(/\{(\w+)\}/g, (match, name) =>
    name in params ? String(params[name]) : match
  )
}

/**
 * Format minor units with the active locale's Intl formatter.
 * @param {number} minor
 * @param {string} currency
 * @param {"fr"|"en"} [locale=getLocale()]
 * @returns {string}
 */
export function money(minor, currency, locale = getLocale()) {
  return formatMoney(minor, currency, intlLocale(locale))
}

/**
 * Split a money amount into parts with the active locale.
 * @param {number} minor
 * @param {string} currency
 * @param {"fr"|"en"} [locale=getLocale()]
 * @returns {{negative: boolean, integer: string, fraction: string, currency: string, decimal: string}}
 */
export function moneyParts(minor, currency, locale = getLocale()) {
  return formatMoneyPartsValue(minor, currency, intlLocale(locale))
}

/**
 * Compact currency formatting for chart axes and direct labels.
 * Takes a major-unit value (unlike money(), which takes minor units).
 * @param {number} value major units.
 * @param {string} currency ISO currency code.
 * @param {"fr"|"en"} [locale=getLocale()]
 * @returns {string}
 */
export function compactCurrency(value, currency, locale = getLocale()) {
  const safe = Number.isFinite(value) ? value : 0
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(safe)
}

/**
 * Format a plain number with the active locale.
 * @param {number} value
 * @param {number} [maximumFractionDigits=1]
 * @param {"fr"|"en"} [locale=getLocale()]
 * @returns {string}
 */
export function number(value, maximumFractionDigits = 1, locale = getLocale()) {
  return formatNumberValue(value, intlLocale(locale), maximumFractionDigits)
}

/**
 * Format an ISO date with the active locale.
 * @param {string} value
 * @param {Intl.DateTimeFormatOptions} [options]
 * @param {"fr"|"en"} [locale=getLocale()]
 * @returns {string}
 */
export function date(value, options, locale = getLocale()) {
  return formatDateValue(value, intlLocale(locale), options)
}

/**
 * Format a month key with the active locale.
 * @param {string} key
 * @param {"fr"|"en"} [locale=getLocale()]
 * @returns {string}
 */
export function monthLabel(key, locale = getLocale()) {
  return formatMonthLabel(key, intlLocale(locale))
}
