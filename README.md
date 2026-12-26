# SaiqoGuide

Windows x64 companion for **SaiqoPvP** on WoW Forever. Refresh level 60 Rogue talent templates for Assassination, Combat and Subtlety. The updater displays German prompts and leaves talent allocation and combat decisions to the player.

[Download the latest Windows x64 ZIP](https://github.com/SaiqoV/SaiqoGuide/releases/latest/download/SaiqoGuide-Windows.zip) · [SHA-256](https://github.com/SaiqoV/SaiqoGuide/releases/latest/download/SaiqoGuide-Windows.zip.sha256)

## Install on Windows

1. Install the matching SaiqoPvP addon and close WoW. The source in this repository targets **SaiqoPvP 4.9.1**.
2. Open [Releases](https://github.com/SaiqoV/SaiqoGuide/releases). Choose the release for your addon and download its **Windows ZIP**. Check the version before installing. The GitHub source archives do not include the compiled helper.
3. Extract the entire ZIP into its own folder outside the game. Keep the files together.
4. Double-click **SaiqoGuide-Update.cmd**. If prompted, drag your `SaiqoPvP` or `AddOns` folder into the window and press Enter. Running the EXE directly skips the launcher's extra checks and PvE processing.
5. Check the PvP and PvE messages separately. Start WoW or use `/reload`, then compare templates with `/saiqo talente`.

You need Windows Script Host, internet access and write access to the addon folder. No Go, Node.js or Python installation is needed to run the Windows package. The executable is unsigned. When a checksum is supplied, use PowerShell in your download folder and compare the result with the value in the matching `.sha256` file.

```powershell
Get-FileHash .\SaiqoGuide-Windows.zip -Algorithm SHA256
```

## What changes

| Source | Destination | Checks |
| --- | --- | --- |
| [Forever Battlegrounds](https://foreverbattlegrounds.com/classes/rogue/) | `GuideData.lua` | Six PvP builds, one main build per specialization, skill ranks and point totals |
| [WoW Forever Rogue guide](https://www.wofwforever.com/en/guides/wow-forever-rogue-level-60-talents/) | `PvEData.lua` | Three PvE builds, calculator links, point splits and talent prerequisites |

The Go helper stages PvP data in a temporary folder. The launcher checks both sources independently. If one fails validation, its previous file is kept and the other mode can still update. A nonzero exit code can therefore mean partial success. If a replacement fails and the launcher reports a backup path, restore that file before retrying.

Upstream markup or talent trees can change. Published DPS numbers come from the guide. SaiqoGuide does not simulate damage, spend talent points, change the combat UI or require account credentials. A packaging check cannot verify live guide availability.

## Build from source

Maintainers need Go as specified in [go.mod](Quellcode/go.mod), Node.js 20+ and Python 3.10+. There are no third-party package dependencies. From the repository root run the following command. On Windows, use `py -3` in place of `python3` if needed.

```sh
python3 scripts/build.py
```

The script runs the offline JavaScript and Go tests, compiles `Quellcode/main.go` for `windows/amd64` with CGO disabled and checks the PE architecture, archive entries and file contents. It writes the following files using the default version from [VERSION](VERSION).

- `dist/SaiqoGuide-4.9.1-Windows.zip`
- `dist/SaiqoGuide-4.9.1-Windows.zip.sha256`

The package contains the CMD launcher, freshly compiled helper, instructions, changelog and runtime source under `SaiqoGuide/Quellcode/`. The legacy ZIP tracked on the original branch is ignored by the build. New release binaries belong in Releases.

## GitHub Actions

[Windows ZIP](.github/workflows/windows-zip.yml) checks the extracted artifact on a Windows runner before it can create a draft. The offline test verifies the SHA-256 checksum and confirms that the EXE rejects an incompatible addon directory without changing its data. See [Anleitung auf Deutsch](START-DE.md).

| Trigger | Result |
| --- | --- |
| Push source, package, workflow or version changes to `main` | Test and build using `VERSION` without creating a release. |
| **Actions → Windows ZIP → Run workflow** on the default branch | Build using `VERSION`. Download the artifact from the run summary. No release is created. |
| Push a new stable tag such as `v4.9.1` | Build using the tag, upload the artifact and attach the ZIP and checksum to a new **draft** release. |

The manual artifact is a wrapper containing both files. Extract it once to get the distributable ZIP. The build job has read access. Only the draft job requests `contents: write` through the built-in GitHub token. No personal token is required. If a repository policy blocks drafts, the build artifact remains available.

### Permanent download link

Use the download link at the top of this page for CurseForge. Drafts include the same tested ZIP under both its versioned filename and `SaiqoGuide-Windows.zip`, each with its own checksum file. Publishing a new release as **Latest** switches the link. Branch builds and drafts leave the public download unchanged.

If you publish outside this workflow, include the same fixed filenames in the new release before marking it as Latest.

### Cut a version

1. Review the changes, update `VERSION` and `CHANGELOG.md` and merge the tested source into `main`. Update the addon compatibility references if the required addon changes.
2. Run the manual workflow first. Check the ZIP on Windows with a **copy** of an addon installation.
3. From the tested commit, push a fresh tag with the commands below. Replace the example version if already used. Release tags must match `vMAJOR.MINOR.PATCH`. A tag sets the package name and launcher version independently of the addon compatibility version.

```sh
git tag -a v4.9.1 -m "SaiqoGuide 4.9.1"
git push origin v4.9.1
```

4. Review the [draft](https://github.com/SaiqoV/SaiqoGuide/releases), add release notes and publish when ready. The workflow never overwrites existing assets. If a release already exists, check it and use the run artifact for any manual recovery.

Developed by Saiqo. Independent community project, unaffiliated with Blizzard Entertainment.
