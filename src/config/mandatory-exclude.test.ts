// bun test: working files never reach the server, even when config.json forgets them
import { expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { ConfigService } from "./ConfigService";
import { FileCollector } from "../core/FileCollector";

test("an empty exclude still keeps keys, settings, repo and dev sources out", async () => {
    const theme = mkdtempSync(join(tmpdir(), "theme-"));
    const put = (p: string) => {
        mkdirSync(join(theme, p, ".."), { recursive: true });
        writeFileSync(join(theme, p), "x");
    };
    const shipped = ["functions.php", "source/build/app-1.css", "source/components/header/header.php", "composer.json"];
    const kept = [".deployment/config.json", ".deployment/id_ed25519", ".claude/settings.local.json", ".git/HEAD", "CLAUDE.md",
        "task/notes.txt", "source/node_modules/x/index.js", "functions.php.bak", "header.php.bak-2026", "source/app.scss",
        "source/main.ts", "source/package.json", ".DS_Store", "._functions.php", "debug.log", "theme-require-mapping.json"];
    [...shipped, ...kept].forEach(put);
    const config = ConfigService.validateConfig({ remote_theme_path: "/r", local_theme_path: theme, exclude: [] });
    const files = (await FileCollector.collectFiles(theme, config.exclude)).map((f) => f.relativePath).sort();
    expect(files).toEqual([...shipped].sort());
});
