# Wortweise

Wortweise ist eine kleine, direkt im Browser nutzbare LernApp zum Üben der deutschen Rechtschreibung. Wörter werden vorgelesen, anschließend schreibt man sie aus dem Gehör auf. Der Lernfortschritt wird lokal gespeichert.

## Starten

Öffne `index.html` in einem aktuellen Browser. Installation, Build-Schritt und zusätzliche Pakete sind nicht erforderlich.

## Funktionen

- Wortlisten über eine `.txt`- oder `.csv`-Datei laden oder direkt einfügen. Es gilt: ein Wort pro Zeile.
- Mehrere Wortlisten anlegen und über das Dropdown unter **DEINE WORTLISTEN** auswählen. Beim direkten Einfügen legt ein optionaler Listenname eine neue Liste an; wird kein Name angegeben, werden die Wörter zur ausgewählten Liste hinzugefügt. Dateien erhalten ihren Dateinamen als Listenname.
- Ausgewählte Wortlisten können über **Liste löschen** entfernt werden. Beim Löschen der letzten Liste wird automatisch eine leere Standardliste angelegt.
- Unter **Wörter ansehen** können einzelne Wörter durch Anklicken ihres Textes korrigiert sowie über **Löschen** aus der ausgewählten Liste entfernt werden.
- Über den Umschalter in der Kopfzeile kann zwischen hellem und dunklem Design gewechselt werden. Auswahl wird lokal gespeichert.
- Wörter werden beim Start einer Übung und nach dem Wechsel zum nächsten Wort automatisch vorgelesen. Über **Noch einmal anhören** oder die **Pfeil-nach-oben-Taste** lässt sich die Sprachausgabe wiederholen.
- Unter **Stimme & Sprechtempo** können eine verfügbare deutsche Stimme und das Sprechtempo ausgewählt werden. Die Einstellungen werden lokal gespeichert. Welche Stimmen verfügbar sind, hängt vom Browser und Gerät ab.
- Antworten werden exakt einschließlich Groß- und Kleinschreibung geprüft. Bei Fehlern zeigt die App die Eingabe und die richtige Schreibweise an; abweichende, zusätzliche oder fehlende Buchstaben werden rot markiert.
- Mit **Wörter ansehen** kann die gesamte Wortliste samt aktuellem Lernstapel angezeigt werden.
- Ein Klick auf einen Lernstapel öffnet ein Fenster mit allen darin enthaltenen Wörtern.
- Der Lernstand bleibt im lokalen Browserspeicher. Über **Sicherung & Wiederherstellung** kann er als JSON-Datei heruntergeladen und später wieder importiert werden. Ein Import ersetzt den aktuellen Lernstand.

## Das Lernstapel-System

1. **Vorrat:** neue, noch nicht gelernte Wörter
2. **Weitere Lernstapel:** Wiederholung und Festigung
3. **Tresor:** erfolgreich gelernte Wörter

Die Anzahl der Abfrage-Flächen kann auf einen Wert zwischen 3 und 7 eingestellt werden. Standardmäßig werden 5 Abfrage-Flächen verwendet. Beim Ändern werden vorhandene Wörter auf die neue Stapelstruktur übertragen. Eine Sicherung speichert zusätzlich die gewählte Stapelanzahl.
Beim Erweitern behalten Wörter ihren bisherigen Zwischenstapel und erhalten keine neue Stapelnummer. Beim Verkleinern werden die vorhandenen Zwischenstapel auf die kleinere Struktur verteilt.

Das System verbindet zwei Wiederholungsebenen: Die äußere Ebene sind die Lernstapel; die innere Ebene ist eine stapelunabhängige Wiederholungswarteschlange. Richtig geschriebene Wörter rücken jeweils einen Stapel weiter und werden dadurch gegenüber Wörtern in niedrigeren Stapeln seltener ausgewählt. Ist der nächste Stapel voll, bleibt das Wort im aktuellen Stapel und die Übung geht mit einem anderen verfügbaren Wort weiter. Bei einer falschen Antwort bleibt das Wort immer in seinem aktuellen Stapel; ein Zurückschieben ist nicht erlaubt. Zusätzlich wird es unabhängig von seinem Stapel nach zwei anderen Antworten bevorzugt erneut vorgelegt. Gibt es keine anderen verfügbaren Wörter, wird es früher wiederholt. Jeder Zwischenstapel kann höchstens zehn Wörter enthalten.

## Datenspeicherung

Alle Wortlisten, der Lernfortschritt und die Spracheinstellungen werden lokal im Browser gespeichert. Die App benötigt dafür kein Benutzerkonto und keinen eigenen Server. Beim Löschen der Browserdaten können alle Listen verloren gehen; lade daher regelmäßig eine Sicherung herunter. Eine Sicherung enthält alle angelegten Wortlisten sowie die ausgewählte Liste.

## Projektdateien

- `index.html` – Seitenstruktur und Oberfläche
- `style.css` – Gestaltung und responsive Darstellung
- `app.js` – Lernlogik, Sprachausgabe und lokale Speicherung
- `.gitignore` – auszuschließende lokale Dateien
