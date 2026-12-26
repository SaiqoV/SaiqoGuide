// SaiqoGuide: nur öffentliche Guide-Seiten lesen. Keine Netzwerkdaten als Code übernehmen.
package main

import (
	"bufio"
	"bytes"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"time"
)

const marker = "-- SaiqoPvP GuideData v1"
const source = "https://foreverbattlegrounds.com/classes/rogue/"

var roles = []string{"assassination", "combat", "subtlety"}
var keys = []string{"assa", "combat", "sub"}
var talents = map[string]string{"Hemorrhage": "hemo", "Cold Blood": "cold", "Ghostly Strike": "ghost", "Boot Knife": "boot", "Death Mark": "mark", "Mutilate": "mutilate", "Preparation": "prep", "Premeditation": "premed", "Blade Flurry": "flurry", "Adrenaline Rush": "rush", "Riposte": "riposte", "Venom": "venom", "Improved Ambush": "ambush"}
var ordered = []string{"hemo", "cold", "ghost", "boot", "mark", "mutilate", "prep", "premed", "flurry", "rush", "riposte", "venom", "ambush"}

type Build struct {
	Tier, Calc string
	P          [3]int
	DPS        int
	Ranks      map[string]int
	Best       bool
}

var split = regexp.MustCompile(`title="Assassination / Combat / Subtlety">([0-9]{1,2}) / ([0-9]{1,2}) / ([0-9]{1,2})<`)
var tier = regexp.MustCompile(`data-tier="([SABCDF][+-]?)"`)
var calc = regexp.MustCompile(`href="https://www[.]wowhead[.]com/forever/talent-calc/rogue/([0-9A-Za-z-]{6,120})"`)
var sim = regexp.MustCompile(`<strong>([0-9]{1,5}) DPS</strong> over a minute`)
var node = regexp.MustCompile(`data-t="([012])[.]([0-9]+)" data-r="([0-9])" title="([^"]+) ([0-9])/([0-9])"`)

func num(s string) int { n, _ := strconv.Atoi(s); return n }
func parse(role string, html string) ([]Build, error) {
	bad := errors.New("Guide-Format oder Talentdaten unerwartet. Bisherige Daten bleiben erhalten")
	if !strings.Contains(html, `id="best-`+role) || !strings.Contains(html, "Rogue PvP build") || !strings.Contains(html, "live client 1.60.") {
		return nil, bad
	}
	tierValue := tier.FindStringSubmatch(html)
	_, t, ok := strings.Cut(html, `<section class="build build--best">`)
	hero, _, done := strings.Cut(t, "</section>")
	first := calc.FindStringSubmatch(hero)
	if len(tierValue) < 2 || !ok || !done || len(first) < 2 {
		return nil, bad
	}
	rows := strings.Split(html, `<section class="build">`)[1:]
	if len(rows) != 2 {
		return nil, bad
	}
	var out []Build
	seen := map[string]bool{}
	for _, x := range rows {
		block, _, ok := strings.Cut(x, "</section>")
		s, d, c := split.FindStringSubmatch(block), sim.FindStringSubmatch(block), calc.FindStringSubmatch(block)
		if !ok || len(s) != 4 || len(d) != 2 || len(c) != 2 || seen[c[1]] || num(d[1]) < 1 {
			return nil, bad
		}
		b := Build{Tier: tierValue[1], Calc: c[1], DPS: num(d[1]), Best: first[1] == c[1], Ranks: map[string]int{}}
		seen[b.Calc] = true
		b.P = [3]int{num(s[1]), num(s[2]), num(s[3])}
		var totals [3]int
		ids := map[string]bool{}
		for _, m := range node.FindAllStringSubmatch(block, -1) {
			v := num(m[3])
			k := m[1] + "/" + m[2]
			if ids[k] || v != num(m[5]) || v > num(m[6]) {
				return nil, bad
			}
			ids[k] = true
			totals[num(m[1])] += v
			if key := talents[m[4]]; key != "" {
				b.Ranks[key] = v
			}
		}
		if b.P != totals || totals[0]+totals[1]+totals[2] != 51 || len(b.Ranks) < 9 {
			return nil, bad
		}
		for i, key := range roles {
			if key == role && totals[i] < 21 {
				return nil, bad
			}
		}
		out = append(out, b)
	}
	if !seen[first[1]] {
		return nil, bad
	}
	return out, nil
}
func payload(pages []string, stamp string) ([]byte, error) {
	var buf bytes.Buffer
	fmt.Fprintf(&buf, "%s\nlocal _, A = ...\nif not A.rogue then return end\nA.guideDate=%q\nA.guideData={\n", marker, stamp)
	for i, role := range roles {
		rows, err := parse(role, pages[i])
		if err != nil {
			return nil, fmt.Errorf("%s: %w", role, err)
		}
		for _, b := range rows {
			fmt.Fprintf(&buf, " {profile=%q, tier=%q, main=%t, assa=%d, combat=%d, sub=%d, dps=%d, calc=%q, skills={", keys[i], b.Tier, b.Best, b.P[0], b.P[1], b.P[2], b.DPS, b.Calc)
			for _, k := range ordered {
				if b.Ranks[k] > 0 {
					fmt.Fprintf(&buf, "%s=%d,", k, b.Ranks[k])
				}
			}
			fmt.Fprintln(&buf, "}},")
		}
	}
	fmt.Fprintln(&buf, "}")
	return buf.Bytes(), nil
}
func fetch() ([]byte, error) {
	client := http.Client{Timeout: 20 * time.Second, CheckRedirect: func(r *http.Request, via []*http.Request) error { return http.ErrUseLastResponse }}
	p := make([]string, 3)
	for i, key := range roles {
		fmt.Println("Prüfe", key, "...")
		req, _ := http.NewRequest("GET", source+key+"/", nil)
		req.Header.Set("User-Agent", "SaiqoGuide/1.0 (WoW Forever PvP guide reader)")
		resp, err := client.Do(req)
		if err != nil {
			return nil, err
		}
		data, err := io.ReadAll(io.LimitReader(resp.Body, 2000001))
		resp.Body.Close()
		if err != nil {
			return nil, err
		}
		if resp.StatusCode != 200 || len(data) > 2000000 {
			return nil, fmt.Errorf("Quelle nicht verfügbar (%s, HTTP %d)", key, resp.StatusCode)
		}
		p[i] = string(data)
	}
	return payload(p, time.Now().UTC().Format("02.01.2006"))
}
func valid(dir string) bool {
	data, e := os.ReadFile(filepath.Join(dir, "SaiqoPvP.toc"))
	if e != nil || !bytes.Contains(data, []byte("GuideData.lua")) || !bytes.Contains(data, []byte("## Author: SaiqoPvP")) {
		return false
	}
	file := filepath.Join(dir, "GuideData.lua")
	fi, err := os.Lstat(file)
	if err != nil || !fi.Mode().IsRegular() || fi.Size() > 150000 {
		return false
	}
	old, err := os.ReadFile(file)
	return err == nil && bytes.HasPrefix(old, []byte(marker+"\n"))
}
func save(dir string, data []byte) error {
	if !valid(dir) {
		return errors.New("Kein kompatibles SaiqoPvP-Verzeichnis")
	}
	tmp, err := os.CreateTemp(dir, ".saiqo-*.tmp")
	if err != nil {
		return err
	}
	path := tmp.Name()
	defer os.Remove(path)
	_, err = tmp.Write(data)
	if err == nil {
		err = tmp.Sync()
	}
	closeErr := tmp.Close()
	if err != nil {
		return err
	}
	if closeErr != nil {
		return closeErr
	}
	return os.Rename(path, filepath.Join(dir, "GuideData.lua"))
}
func update() error {
	fmt.Println("SaiqoGuide  |  Schurke  |  WoW Forever\nQuelle: foreverbattlegrounds.com")
	exe, _ := os.Executable()
	dir := filepath.Dir(exe)
	if len(os.Args) > 1 {
		dir = filepath.Clean(os.Args[1])
	}
	if !valid(dir) && valid(filepath.Join(dir, "SaiqoPvP")) {
		dir = filepath.Join(dir, "SaiqoPvP")
	}
	if !valid(dir) && len(os.Args) == 1 {
		for _, key := range []string{"ProgramFiles(x86)", "ProgramFiles"} {
			if s := os.Getenv(key); s != "" {
				loc := filepath.Join(s, "World of Warcraft", "_forever_", "Interface", "AddOns", "SaiqoPvP")
				if valid(loc) {
					dir = loc
					break
				}
			}
		}
	}
	if !valid(dir) && len(os.Args) == 1 {
		fmt.Println("Ziehe deinen entpackten Ordner SaiqoPvP in dieses Fenster und drücke Enter.")
		s, _ := bufio.NewReader(os.Stdin).ReadString('\n')
		dir = strings.Trim(strings.TrimSpace(s), "\"")
	}
	if !valid(dir) {
		return errors.New("Ordner nicht gefunden. Bitte den Ordner SaiqoPvP ab Version 3.2 verwenden")
	}
	fmt.Println("Ziel:", dir)
	next, err := fetch()
	if err != nil {
		return err
	}
	if err = save(dir, next); err != nil {
		return err
	}
	fmt.Println("Builds, Talente, BG-Einstufungen und Schadenssimulationen aktualisiert.\nStarte WoW oder gib im Spiel /reload ein.")
	return nil
}
func main() {
	err := update()
	if err != nil {
		fmt.Println("Kein Update:", err)
	}
	if runtime.GOOS == "windows" && len(os.Args) == 1 {
		fmt.Println("Zum Schließen Enter drücken.")
		bufio.NewReader(os.Stdin).ReadString('\n')
	}
	if err != nil {
		os.Exit(1)
	}
}
