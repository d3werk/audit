# Auditwerk

Auditwerk ist eine lokale, deutschsprachige Webanwendung für interne Audits zu Datenschutz, Informationssicherheit und digitaler Resilienz. Die Beispieldaten zeigen Prüfungen nach DSGVO, ISO/IEC 27001, NIS2 und DORA in einer fiktiven EU-Unternehmensgruppe. Die Prüfgrundlage ist frei erfassbar.

## In JetBrains Rider starten

1. Das [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) installieren.
2. `Audit.sln` in Rider öffnen und das Startprofil **Audit** auswählen.
3. Das Profil starten und im Browser `http://127.0.0.1:5080` öffnen.

Im Terminal funktioniert derselbe Start aus dem Projektverzeichnis.

```sh
dotnet run --launch-profile Audit
```

## Einen Auditablauf durchspielen

1. Im **Prüfungsuniversum** eine prüfbare Einheit mit Risiko, Verantwortung und Prüfzyklus anlegen.
2. Im **Jahresplan** Jahr, Organisation oder Quartal wählen. Einen **Prüfauftrag** mit Prüfgrundlage, Zeitraum, Umfang und Zielen anlegen oder öffnen.
3. Im Dossier eine **Feststellung** mit Schweregrad, Frist und Prüfbezug erfassen. Sachverhalt, Nachweis und Empfehlung können als Text dokumentiert werden.
4. Aus der Feststellung eine **Maßnahme** anlegen, Verantwortung und Frist festhalten und den Fortschritt bis zur Verifizierung verfolgen.
5. Unter **Berichte** den Prüfstand auswerten und Listen als CSV exportieren. Die Suche in der Kopfleiste öffnet verknüpfte Einträge direkt.

## Lokaler Arbeitsstand

Beim ersten Start werden fiktive Beispieldaten geladen. Die erste Änderung speichert den gesamten Arbeitsstand unter `App_Data/workspace.json`. `Audit__DataDirectory` legt bei Bedarf ein anderes Datenverzeichnis fest. Die Anwendung bindet lokal, verwendet keine externen Laufzeitdienste und liefert die Ubuntu-Schriftdateien selbst aus.

Diese Version ist für einen lokalen Einzelarbeitsplatz mit Beispieldaten ausgelegt. Anmeldung, Rollen, Mandantentrennung und ein revisionssicherer Änderungsverlauf sind für einen produktiven Einsatz separat umzusetzen.
