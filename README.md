# Worttrainer

Worttrainer ist eine kleine, direkt im Browser nutzbare Lern-App zum Üben der deutschen Rechtschreibung. Wörter werden vorgelesen, anschließend schreibt man sie aus dem Gehör auf. Der Lernfortschritt wird lokal gespeichert.

## Starten

Öffne `index.html` in einem aktuellen Browser. Installation, Build-Schritt und zusätzliche Pakete sind nicht erforderlich.

## Funktionen

- Wortlisten über eine `.txt`- oder `.csv`-Datei laden oder direkt einfügen. Es gilt: ein Wort pro Zeile.
- Mehrere Wortlisten anlegen und über das Dropdown unter **DEINE WORTLISTEN** auswählen. Beim direkten Einfügen legt ein optionaler Listenname eine neue Liste an; wird kein Name angegeben, werden die Wörter zur ausgewählten Liste hinzugefügt. Dateien erhalten ihren Dateinamen als Listenname.
- Ausgewählte Wortlisten können über **Liste löschen** entfernt werden. Beim Löschen der letzten Liste wird automatisch eine leere Standardliste angelegt.
- Unter **Wörter ansehen** wird die gesamte Wortliste samt Lernstapel angezeigt. Einzelne Wörter lassen sich durch Anklicken ihres Textes korrigieren oder über **Löschen** aus der ausgewählten Liste entfernen.
- Über den Umschalter in der Kopfzeile kann zwischen hellem und dunklem Design gewechselt werden. Auswahl wird lokal gespeichert.
- Wörter werden beim Start einer Übung und nach dem Wechsel zum nächsten Wort automatisch vorgelesen. Über den Audiobutton mit den drei Balken oder die **Pfeil-nach-oben-Taste** lässt sich die Sprachausgabe wiederholen.
- Unter **Stimme & Sprechtempo** können eine verfügbare deutsche Stimme und das Sprechtempo ausgewählt werden. Die Einstellungen werden lokal gespeichert. Welche Stimmen verfügbar sind, hängt vom Browser und Gerät ab.
- Antworten werden exakt einschließlich Groß- und Kleinschreibung geprüft. Bei Fehlern zeigt die App die Eingabe und die richtige Schreibweise an; abweichende, zusätzliche oder fehlende Buchstaben werden rot markiert.
- Ein Klick auf einen Lernstapel öffnet ein Fenster mit allen darin enthaltenen Wörtern.
- Im Wortfenster eines Lernstapels oder des Tresors kann jedes einzelne Wort über „In den Vorrat zurück“ zurückgesetzt werden.
- Über **Sicherung, Wiederherstellung & Lernfortschritt** kann der Lernfortschritt der aktuell ausgewählten Wortliste zurückgesetzt werden. Die Wörter bleiben erhalten und wandern in den Vorrat.
- Der Lernstand bleibt im lokalen Browserspeicher. Über **Sicherung, Wiederherstellung & Lernfortschritt** kann er als JSON-Datei heruntergeladen und später wieder importiert werden. Ein Import ersetzt den aktuellen Lernstand.

## Das Lernstapel-System

1. **Vorrat:** neue, noch nicht gelernte Wörter
2. **Weitere Lernstapel:** Wiederholung und Festigung
3. **Tresor:** erfolgreich gelernte Wörter

Die Anzahl der Ablageflächen kann auf einen Wert zwischen 3 und 5 eingestellt werden. Bei der ersten Verwendung sind standardmäßig 5 Ablageflächen ausgewählt. Beim Ändern werden vorhandene Wörter auf die neue Stapelstruktur übertragen. Ältere Sicherungen mit bis zu 7 Ablageflächen werden beim Import auf höchstens 5 angepasst. Eine Sicherung speichert zusätzlich die gewählte Stapelanzahl.
Beim Erweitern behalten Wörter ihren bisherigen Zwischenstapel und erhalten keine neue Stapelnummer. Beim Verkleinern werden die vorhandenen Zwischenstapel auf die kleinere Struktur verteilt.
Das System verbindet zwei Wiederholungsebenen: Die äußere Ebene sind die Lernstapel; die innere Ebene ist eine stapelunabhängige Wiederholungswarteschlange. Richtig geschriebene Wörter rücken jeweils einen Stapel weiter und werden dadurch gegenüber Wörtern in niedrigeren Stapeln seltener ausgewählt. Die Gesamtzahl aktiver Wörter in den Lernstapeln wird durch das anpassbare Umlauflimit begrenzt; der Standardwert beträgt 10 Wörter. Einzelne Lernstapel haben keine feste 10er-Grenze. Wörter im Vorrat werden erst in die Lernstapel aufgenommen, solange das Umlauflimit nicht erreicht ist; sind 10 oder die eingestellte Anzahl bereits im Umlauf, werden keine Vorratswörter abgefragt. Bei einer falschen Antwort rückt das Wort einen Stapel zurück; aus Stapel 2 geht es in den Vorrat. Nach einem Aufstieg wird ein Wort für zwei weitere Antworten gesperrt, damit es nicht unmittelbar erneut abgefragt wird. Gibt es nur ein aktives Umlaufswort, wird dessen Aufstiegssperre trotzdem übergangen, damit es weiter geübt werden kann. Richtig geschriebene Wörter werden kurz mit ihrem Wort in grüner Schrift angezeigt. Zusätzlich wird das Wort nach einem Fehler unabhängig von seinem Stapel nach zwei anderen Antworten bevorzugt erneut vorgelegt, wobei Vorratswörter bei vollem Umlauf weiterhin gesperrt bleiben. Gibt es keine anderen verfügbaren Wörter, wird es früher wiederholt.

## Datenspeicherung

Alle Wortlisten, der Lernfortschritt und die Spracheinstellungen werden lokal im Browser gespeichert. Die App benötigt dafür kein Benutzerkonto und keinen eigenen Server. Beim Löschen der Browserdaten können alle Listen verloren gehen; lade daher regelmäßig eine Sicherung herunter. Eine Sicherung enthält alle angelegten Wortlisten sowie die ausgewählte Liste.

## Projektdateien

- `index.html` – Seitenstruktur und Oberfläche
- `style.css` – Gestaltung und responsive Darstellung
- `app.js` – Lernlogik, Sprachausgabe und lokale Speicherung
- `.gitignore` – auszuschließende lokale Dateien
