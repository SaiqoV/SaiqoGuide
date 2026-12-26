package main

import (
	"bytes"
	"os"
	"path/filepath"
	"testing"
)

func TestStagingFolder(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "GuideData.lua")
	write := func(name, text string) {
		t.Helper()
		if err := os.WriteFile(name, []byte(text), 0600); err != nil {
			t.Fatal(err)
		}
	}
	write(filepath.Join(dir, "SaiqoPvP.toc"), "## Author: SaiqoPvP\nGuideData.lua\n")
	write(path, "unrelated file\n")
	next := []byte(marker + "\n-- staged data\n")
	if save(dir, next) == nil {
		t.Fatal("accepted a file without the guide marker")
	}
	if data, err := os.ReadFile(path); err != nil || string(data) != "unrelated file\n" {
		t.Fatal("failed validation must preserve the target")
	}
	write(path, marker+"\n")
	if err := save(dir, next); err != nil {
		t.Fatal(err)
	}
	if data, err := os.ReadFile(path); err != nil || !bytes.Equal(data, next) {
		t.Fatal("unexpected staging result")
	}
}

func TestRejectInvalidPages(t *testing.T) {
	if _, err := payload([]string{"<html>offline</html>", "", ""}, "26.12.2026"); err == nil {
		t.Fatal("accepted an invalid guide")
	}
}
