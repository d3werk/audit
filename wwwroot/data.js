// Fiktive Organisationen, Personen und Auditdaten für die lokale Demo.
export const demoData = {
  audits: [
    {
      id: "A-26-001", title: "Cloud-Dienstleister & Auslagerungen",
      organization: "Nordstern Payments GmbH", unitId: "U-001", framework: "DORA",
      status: "In Durchführung", start: "2026-10-26", due: "2026-12-11", owner: "Lea Hoffmann",
      scope: "Cloud-Dienste für kritische oder wichtige Funktionen, zugehörige Verträge und Ausstiegsplanung.",
      objectives: "Eine Stichprobe mit dem Informationsregister abgleichen und Nachweise zu Vertragsklauseln und Ausstiegsplänen beurteilen.",
      notes: "DORA Art. 28–30. Die Stichprobe umfasst drei IKT-Drittdienstleister."
    },
    {
      id: "A-26-002", title: "Internes ISMS-Audit",
      organization: "Nordstern Cloud Services GmbH", unitId: "U-002", framework: "ISO 27001",
      status: "In Review", start: "2026-09-14", due: "2026-12-04", owner: "Jonas Keller",
      scope: "ISMS für den Betrieb der Managed-Cloud-Plattform in den EU-Regionen.",
      objectives: "Interne Auditierung, Managementbewertung und Korrekturmaßnahmen auf Umsetzung und Wirksamkeit prüfen.",
      notes: "Prüfkriterien: ISO/IEC 27001:2022, Abschnitte 9.2, 9.3 und 10.2."
    },
    {
      id: "A-26-003", title: "Auftragsverarbeitung & Drittlandtransfers",
      organization: "Nordstern Digital SE", unitId: "U-003", framework: "DSGVO",
      status: "Abgeschlossen", start: "2026-08-03", due: "2026-10-16", owner: "Mira Scholz",
      scope: "Auftragsverarbeitung bei der Kundenbetreuung, einschließlich Unterauftragsverhältnissen und möglicher Drittlandübermittlungen.",
      objectives: "Vertragsunterlagen nach Art. 28 DSGVO und einschlägige Nachweise nach Kapitel V DSGVO beurteilen.",
      notes: "Bericht freigegeben. Die offenen Maßnahmen werden in der Nachverfolgung bearbeitet."
    },
    {
      id: "A-26-004", title: "Incident Management & Meldewege",
      organization: "Nordstern Cloud Services GmbH", unitId: "U-004", framework: "NIS2",
      status: "Geplant", start: "2026-12-07", due: "2026-12-18", owner: "Daniel Roth",
      scope: "Vorfallerkennung, Eskalation und externe Kommunikation im Managed-Service-Betrieb.",
      objectives: "Meldekette anhand einer Tischübung prüfen und die Fristen mit dem anwendbaren nationalen Recht abgleichen.",
      notes: "Die nationale Umsetzung der NIS2-Richtlinie und der konkrete Anwendungsbereich sind Teil der Prüfungsvorbereitung."
    },
    {
      id: "A-26-005", title: "Wiederanlauf und Datensicherung",
      organization: "Nordstern Payments GmbH", unitId: "U-005", framework: "DORA",
      status: "Abgeschlossen", start: "2026-04-07", due: "2026-06-19", owner: "Daniel Roth",
      scope: "Backups und Wiederherstellung des Zahlungsverkehrs in den EU-Rechenzentren.",
      objectives: "Wiederanlaufziele mit den Ergebnissen der letzten Wiederherstellungstests vergleichen.",
      notes: "DORA Art. 11–12. Bericht und Wiederherstellungsprotokolle liegen zur Nachverfolgung vor."
    },
    {
      id: "A-26-006", title: "Privilegierte Cloud-Zugriffe",
      organization: "Nordstern Cloud Services GmbH", unitId: "U-006", framework: "ISO 27001",
      status: "In Durchführung", start: "2026-11-02", due: "2026-12-16", owner: "Jonas Keller",
      scope: "Administrative Konten, Service-Identitäten und Notfallzugänge der produktiven Cloud-Plattform.",
      objectives: "Minimalprinzip, zeitlich begrenzte Berechtigungen und Überprüfung privilegierter Rollen nachvollziehen.",
      notes: "Auswahl der Stichprobe anhand letzter Rollenänderungen und Freigaben."
    },
    {
      id: "A-26-007", title: "Betroffenenrechte und Auskunft",
      organization: "Nordstern Digital SE", unitId: "U-003", framework: "DSGVO",
      status: "Abgeschlossen", start: "2026-03-16", due: "2026-05-08", owner: "Mira Scholz",
      scope: "Bearbeitung von Auskunfts- und Löschersuchen im Kundenportal.",
      objectives: "Identitätsprüfung, Fristüberwachung und dokumentierte Antworten anhand einer Stichprobe beurteilen.",
      notes: "Art. 12, 15 und 17 DSGVO. Reichweite der Betroffenenrechte je Verarbeitung gesondert beurteilt."
    },
    {
      id: "A-26-008", title: "Lieferkettensicherheit",
      organization: "Nordstern Cloud Services GmbH", unitId: "U-007", framework: "NIS2",
      status: "Geplant", start: "2026-12-01", due: "2026-12-22", owner: "Lea Hoffmann",
      scope: "Risikobewertung und Auswahl relevanter Lieferanten des technischen Betriebs.",
      objectives: "Sicherheitsanforderungen, Nachweise und Aktualisierung der Lieferantenbewertungen prüfen.",
      notes: "Prüfung anhand der anwendbaren nationalen Vorschriften zur Lieferkettensicherheit."
    },
    {
      id: "A-26-009", title: "Löschkonzept und Aufbewahrung",
      organization: "Nordstern Digital SE", unitId: "U-008", framework: "DSGVO",
      status: "In Review", start: "2026-10-01", due: "2026-12-03", owner: "Mira Scholz",
      scope: "Kundenstammdaten, Anwendungsprotokolle und Datensicherungen des Kundenportals.",
      objectives: "Dokumentierte Aufbewahrungsfristen und technisch umgesetzte Löschregeln vergleichen.",
      notes: "Art. 5 Abs. 1 Buchstabe e und Art. 25 DSGVO. Gesetzliche Aufbewahrungspflichten gesondert berücksichtigen."
    },
    {
      id: "A-26-010", title: "Aktualisierung des IKT-Risikoregisters",
      organization: "Nordstern Payments GmbH", unitId: "U-009", framework: "DORA",
      status: "Abgeschlossen", start: "2026-02-02", due: "2026-03-20", owner: "Lea Hoffmann",
      scope: "Erfassung, Bewertung und Behandlung von Risiken der Zahlungsverkehrsplattform.",
      objectives: "Nachvollziehbarkeit von Risikobewertungen, Freigaben und Maßnahmen überprüfen.",
      notes: "Änderungen aus der letzten technischen Modernisierung in die Stichprobe einbezogen."
    },
    {
      id: "A-26-011", title: "Cloud-Konfigurationsmanagement",
      organization: "Nordstern Cloud Services GmbH", unitId: "U-002", framework: "ISO 27001",
      status: "In Durchführung", start: "2026-11-09", due: "2026-12-17", owner: "Daniel Roth",
      scope: "Freigabe und Überwachung von Konfigurationsänderungen für Produktionskonten.",
      objectives: "Genehmigungen, Abweichungsberichte und Rücksetzverfahren anhand ausgewählter Änderungen bewerten.",
      notes: "Der Prüfmaßstab richtet sich nach der geltenden Erklärung zur Anwendbarkeit und den internen Vorgaben."
    },
    {
      id: "A-26-012", title: "Sicherheitsbewusstsein & Schulungen",
      organization: "Nordstern Cloud Services GmbH", unitId: "U-004", framework: "ISO 27001",
      status: "Abgeschlossen", start: "2026-05-18", due: "2026-07-02", owner: "Jonas Keller",
      scope: "Rollenbasierte ISMS-Einweisungen und Wiederholungsschulungen im Cloud-Betrieb.",
      objectives: "Teilnahme und dokumentierte Auswertung der Schulungen überprüfen.",
      notes: "Audit abgeschlossen. Alle angeforderten Nachweise lagen zum Berichtszeitpunkt vor."
    }
  ],
  units: [
    {
      id: "U-001", title: "IKT-Drittparteienmanagement", organization: "Nordstern Payments GmbH",
      category: "Prozess", risk: "Kritisch", owner: "Nora Seidel", lastAudit: "2025-09-05", cycle: 12,
      description: "Auswahl, Vertragssteuerung und Überwachung externer IKT-Dienstleister für den Zahlungsverkehr."
    },
    {
      id: "U-002", title: "Cloud-Plattform & ISMS", organization: "Nordstern Cloud Services GmbH",
      category: "System", risk: "Hoch", owner: "Timo Jäger", lastAudit: "2025-11-14", cycle: 12,
      description: "Betrieb der Managed-Cloud-Plattform einschließlich der zugehörigen ISMS-Prozesse und technischen Kontrollen."
    },
    {
      id: "U-003", title: "Datenschutz im Kundenservice", organization: "Nordstern Digital SE",
      category: "Prozess", risk: "Mittel", owner: "Lina Weber", lastAudit: "2026-10-16", cycle: 18,
      description: "Verarbeitung von Kontakt- und Vertragsdaten im Kundenservice einschließlich eingesetzter Auftragsverarbeiter."
    },
    {
      id: "U-004", title: "IT-Sicherheitsbetrieb", organization: "Nordstern Cloud Services GmbH",
      category: "Organisationseinheit", risk: "Hoch", owner: "Timo Jäger", lastAudit: "2026-07-02", cycle: 12,
      description: "Sicherheitsteams, Eskalationsketten, Vorfallbearbeitung und Meldewege für unterstützte EU-Standorte."
    },
    {
      id: "U-005", title: "Notfallvorsorge und Wiederanlauf", organization: "Nordstern Payments GmbH",
      category: "Prozess", risk: "Kritisch", owner: "Emil Brandt", lastAudit: "2026-06-19", cycle: 12,
      description: "Wiederanlaufplanung, Backup-Verfahren und Abhängigkeitsanalyse für wesentliche Zahlungsdienste."
    },
    {
      id: "U-006", title: "Identitäts- und Zugriffsverwaltung", organization: "Nordstern Cloud Services GmbH",
      category: "System", risk: "Hoch", owner: "Sofia Neumann", lastAudit: "2025-10-29", cycle: 12,
      description: "Freigabe, Überwachung und Entzug von Anwendungs- und Plattformberechtigungen."
    },
    {
      id: "U-007", title: "Technischer Einkauf", organization: "Nordstern Cloud Services GmbH",
      category: "Organisationseinheit", risk: "Mittel", owner: "Viktor Schulz", lastAudit: "", cycle: 18,
      description: "Beschaffung technischer Leistungen, Sicherheitsanforderungen und Nachweise aus relevanten Lieferketten."
    },
    {
      id: "U-008", title: "Kundenportal und Datenhaltung", organization: "Nordstern Digital SE",
      category: "System", risk: "Hoch", owner: "Lina Weber", lastAudit: "2025-06-06", cycle: 18,
      description: "EU-basierte Kundenanwendung mit zugehörigen Protokollen, Stammdaten und Datensicherungen."
    },
    {
      id: "U-009", title: "IKT-Risikomanagement", organization: "Nordstern Payments GmbH",
      category: "Prozess", risk: "Mittel", owner: "Nora Seidel", lastAudit: "2026-03-20", cycle: 24,
      description: "Identifizierung, Bewertung und Behandlung von IKT-Risiken über den Lebenszyklus der Zahlungsdienste."
    }
  ],
  findings: [
    {
      id: "F-001", title: "Ausstiegsplan für Kern-Cloud fehlt", auditId: "A-26-001",
      severity: "Kritisch", status: "In Bearbeitung", due: "2026-11-18", owner: "Nora Seidel",
      reference: "DORA Art. 28 Abs. 8",
      evidence: "Vertragsstichprobe CLOUD-03 und Ausstiegsregister vom 29.10.2026.",
      description: "Für die Plattform des Zahlungsverkehrs fehlen ein erprobter Ausstiegsablauf und ein dokumentiertes Rückfallverfahren.",
      recommendation: "Ausstiegsszenarien mit Rollen, Zeitbedarf, Datenrückgabe und Rückfalloptionen ausarbeiten und erproben."
    },
    {
      id: "F-002", title: "Informationsregister lückenhaft", auditId: "A-26-001",
      severity: "Hoch", status: "Offen", due: "2026-12-11", owner: "Nora Seidel",
      reference: "DORA Art. 28 Abs. 3",
      evidence: "Informationsregister und Vertragsunterlagen vom 05.11.2026.",
      description: "Zwei Verträge konnten der unterstützten Funktion und der verantwortlichen Gesellschaft nicht eindeutig zugeordnet werden.",
      recommendation: "Verträge nachpflegen und einen dokumentierten Abgleich mit Einkauf und Funktionsverantwortlichen einrichten."
    },
    {
      id: "F-003", title: "Wirksamkeitsnachweise zu Korrekturmaßnahmen fehlen", auditId: "A-26-002",
      severity: "Hoch", status: "In Bearbeitung", due: "2026-11-20", owner: "Timo Jäger",
      reference: "ISO/IEC 27001:2022, Abschnitt 10.2",
      evidence: "Drei abgeschlossene Einträge im Maßnahmenregister ohne dokumentierte Nachprüfung.",
      description: "Der Status wurde nach technischer Umsetzung geschlossen, obwohl die Nachprüfung noch ausstand.",
      recommendation: "Akzeptanzkriterien für Korrekturmaßnahmen vorab definieren und den Nachweis zur Wirksamkeit vor Abschluss einfordern."
    },
    {
      id: "F-004", title: "Bewertung eines Drittlandtransfers fehlt", auditId: "A-26-003",
      severity: "Hoch", status: "In Bearbeitung", due: "2026-11-13", owner: "Lina Weber",
      reference: "DSGVO Art. 44 ff.",
      evidence: "Supportvertrag und Verzeichnis der Unterauftragnehmer, Stand September 2026.",
      description: "Ein Fernzugriff durch einen außereuropäischen Unterauftragnehmer ist dokumentiert. Rechtsgrundlage für die Übermittlung und zusätzliche Maßnahmen sind nicht belegt.",
      recommendation: "Zugriffsumfang ermitteln, Übermittlungsmechanismus und Schutzmaßnahmen prüfen sowie die Umsetzung dokumentieren."
    },
    {
      id: "F-005", title: "Unterauftragsverzeichnis veraltet", auditId: "A-26-003",
      severity: "Mittel", status: "Offen", due: "2026-12-15", owner: "Lina Weber",
      reference: "DSGVO Art. 28 Abs. 2 und 4",
      description: "Der zuletzt gemeldete Wechsel eines Supportanbieters wurde im internen Register nicht nachgeführt.",
      recommendation: "Verantwortung und Prozess für den Abgleich von Lieferantenmeldungen und Registereinträgen festlegen."
    },
    {
      id: "F-006", title: "Wiederherstellungszeit überschritten", auditId: "A-26-005",
      severity: "Kritisch", status: "In Bearbeitung", due: "2026-10-30", owner: "Emil Brandt",
      reference: "DORA Art. 11–12",
      evidence: "Protokoll der Wiederanlaufübung PAY-2026-06.",
      description: "Das Testteam benötigte 190 Minuten für den Wiederanlauf. Die interne Zielzeit beträgt 90 Minuten.",
      recommendation: "Zugriff auf Sicherungen vereinfachen, Abhängigkeiten im Ablauf priorisieren und den Test unter den vereinbarten Bedingungen wiederholen."
    },
    {
      id: "F-007", title: "Nachweis zur Wiederherstellung fehlte", auditId: "A-26-005",
      severity: "Niedrig", status: "Abgeschlossen", due: "2026-07-31", owner: "Emil Brandt",
      description: "Ein Protokoll war nur im Ticket verlinkt und am vorgesehenen Ablageort nicht auffindbar.",
      recommendation: "Protokoll zentral ablegen und den Ablageort im Wiederanlaufplan dokumentieren."
    },
    {
      id: "F-008", title: "Dauerhaft privilegierte Dienstkonten", auditId: "A-26-006",
      severity: "Hoch", status: "Offen", due: "2026-12-22", owner: "Sofia Neumann",
      reference: "ISO/IEC 27001:2022, Anhang A.8.2",
      evidence: "Export der Plattformrollen und Freigabeliste vom 12.11.2026.",
      description: "Bei drei Dienstkonten gibt es keine belegte Notwendigkeit für dauerhaft gebundene Administratorrollen.",
      recommendation: "Rollen auf notwendige Berechtigungen begrenzen und Ausnahmen dokumentiert und befristet genehmigen."
    },
    {
      id: "F-009", title: "Fristen für Auskünfte unvollständig dokumentiert", auditId: "A-26-007",
      severity: "Mittel", status: "In Bearbeitung", due: "2026-12-02", owner: "Lina Weber",
      reference: "DSGVO Art. 12 Abs. 3",
      description: "Bei zwei Stichproben fehlt das Eingangsdatum im zentralen Vorgang.",
      recommendation: "Eingangsdatum verpflichtend erfassen und Fristüberschreitungen an die Fallverantwortung melden."
    },
    {
      id: "F-010", title: "Löschfrist für Diagnoseprotokolle nicht umgesetzt", auditId: "A-26-009",
      severity: "Mittel", status: "In Bearbeitung", due: "2026-12-18", owner: "Lina Weber",
      reference: "DSGVO Art. 5 Abs. 1 Buchstabe e",
      description: "Die vorgesehene Aufbewahrung von 30 Tagen weicht von der konfigurierten Dauer für einen zentralen Protokollspeicher ab.",
      recommendation: "Technische Aufbewahrungsregel mit dem Löschkonzept abgleichen und die Umsetzung mit einem Stichprobentest dokumentieren."
    },
    {
      id: "F-011", title: "Risikofreigaben ohne Wiedervorlage", auditId: "A-26-010",
      severity: "Mittel", status: "Abgeschlossen", due: "2026-05-08", owner: "Nora Seidel",
      description: "Befristete Freigaben ließen sich im Register nicht anhand ihres Ablaufs verfolgen.",
      recommendation: "Wiedervorlagetermin und zuständige Rolle als Pflichtfelder erfassen."
    },
    {
      id: "F-012", title: "Rücksetzprotokoll für Änderung unvollständig", auditId: "A-26-011",
      severity: "Niedrig", status: "Offen", due: "2026-12-18", owner: "Timo Jäger",
      description: "Ein Änderungsvorgang enthält den Rücksetzschritt, aber keine dokumentierten Auslösekriterien.",
      recommendation: "Vorlagen für produktive Änderungen um Auslösekriterien und Verantwortlichkeiten für die Rücksetzung ergänzen."
    }
  ],
  actions: [
    {
      id: "M-001", title: "Ausstiegsplan erstellen und erproben", findingId: "F-001",
      status: "In Bearbeitung", due: "2026-11-18", owner: "Nora Seidel", progress: 55,
      description: "Szenarien und Zielplattform definieren, Ausstiegsaufwand bewerten und eine Tischübung durchführen."
    },
    {
      id: "M-002", title: "IKT-Verträge im Informationsregister abgleichen", findingId: "F-002",
      status: "Offen", due: "2026-12-11", owner: "Nora Seidel", progress: 0,
      description: "Datenverantwortung benennen, Vertragsstichprobe nachpflegen und monatlichen Abgleich mit dem Einkauf dokumentieren."
    },
    {
      id: "M-003", title: "Wirksamkeitsprüfung im ISMS verankern", findingId: "F-003",
      status: "Zu verifizieren", due: "2026-11-20", owner: "Timo Jäger", progress: 100,
      description: "Ablauf und Freigabekriterien überarbeiten. Die Interne Revision prüft anschließend einen abgeschlossenen Beispielvorgang."
    },
    {
      id: "M-004", title: "Drittlandzugriff bewerten und dokumentieren", findingId: "F-004",
      status: "In Bearbeitung", due: "2026-11-13", owner: "Lina Weber", progress: 40,
      description: "Betroffene Verarbeitung und Fernzugriffe erfassen. Anschließend den einschlägigen Übermittlungsmechanismus, das Schutzniveau und gegebenenfalls zusätzliche Maßnahmen dokumentieren."
    },
    {
      id: "M-005", title: "Wiederanlauf des Zahlungsverkehrs erneut testen", findingId: "F-006",
      status: "In Bearbeitung", due: "2026-10-30", owner: "Emil Brandt", progress: 75,
      description: "Geänderte Reihenfolge des Wiederanlaufs in einer Testumgebung ausführen und die Wiederherstellungszeit gegen das freigegebene Ziel messen."
    },
    {
      id: "M-006", title: "Wiederherstellungsprotokoll zentral ablegen", findingId: "F-007",
      status: "Abgeschlossen", due: "2026-07-31", owner: "Emil Brandt", progress: 100,
      description: "Protokoll in die verwaltete Dokumentation übernehmen und Zugriff durch das Notfallteam überprüfen."
    },
    {
      id: "M-007", title: "Dauerberechtigungen für Dienstkonten entfernen", findingId: "F-008",
      status: "Offen", due: "2026-12-22", owner: "Sofia Neumann", progress: 0,
      description: "Benötigte Aktionen je Dienstkonto erfassen, Rollen reduzieren und zeitlich begrenzte Ausnahmen mit Genehmigung protokollieren."
    },
    {
      id: "M-008", title: "Aufbewahrung von Diagnoseprotokollen korrigieren", findingId: "F-010",
      status: "In Bearbeitung", due: "2026-12-18", owner: "Lina Weber", progress: 30,
      description: "Konfiguration angleichen und automatisierte Löschung in einer Stichprobe nachweisen."
    },
    {
      id: "M-009", title: "Wiedervorlagen für Risikofreigaben ergänzen", findingId: "F-011",
      status: "Abgeschlossen", due: "2026-05-08", owner: "Nora Seidel", progress: 100,
      description: "Ablaufdatum und Verantwortlichkeit im Register einführen. Eine Stichprobe bestätigt die Erinnerung vor Fristablauf."
    }
  ]
};
