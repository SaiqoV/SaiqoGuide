# SaiqoGuide auf GitHub einrichten

Der vorbereitete Stand basiert auf dem Windows-Paket 4.9.1. Das bestehende Repository ist [SaiqoV/SaiqoGuide](https://github.com/SaiqoV/SaiqoGuide). Du brauchst dafür kein zweites Repository.

## 1. Aktuellen Build finden

Der Workflow läuft bei Änderungen an Quellcode, Paketdateien, Tests, Workflow oder Version auf `main`. Er erstellt die Windows-ZIP und prüft auf einem Windows-Rechner die Prüfsumme und den Start der EXE mit einem ungültigen Testordner. Der Test greift auf keine echten Addon-Daten zu.

## 2. Build manuell wiederholen

Öffne [Actions](https://github.com/SaiqoV/SaiqoGuide/actions) und wähle **Windows ZIP → Run workflow → main → Run workflow**. Dieser Test erzeugt keinen Release. Im abgeschlossenen Lauf findest du unter **Artifacts** das Paket `windows-x64-4.9.1`. Darin liegen die Windows-ZIP und die zugehörige SHA-256-Prüfsumme.

Entpacke die innere ZIP. Ziehe eine Kopie des passenden Addon-Ordners auf `SaiqoGuide-Update.cmd`. Prüfe, ob die Meldungen für PvP und PvE stimmen. Die EXE allein verarbeitet nur PvP.

## 3. Automatischen Build starten

Wechsle im geklonten Projekt in GitHub Desktop auf `main` und hole die Änderungen. Öffne **Repository → Open in Terminal**. Für den ersten Release mit der noch freien Version 4.9.1 kannst du diese Befehle verwenden.

```sh
git tag -a v4.9.1 -m "SaiqoGuide 4.9.1"
git push origin v4.9.1
```

Damit wird der Tag öffentlich sichtbar. GitHub erstellt die ZIP und legt unter [Releases](https://github.com/SaiqoV/SaiqoGuide/releases) einen Entwurf an. Erst **Publish release** veröffentlicht den Entwurf. Lege vor dem Build keinen gleichnamigen Release an.

Für Folgeversionen aktualisierst du `VERSION` und `CHANGELOG.md` im Projekt und verwendest einen neuen Tag. Bereits verwendete Tags bleiben unverändert.
