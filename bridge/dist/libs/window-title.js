import { execFile } from "node:child_process";
import { basename, extname } from "node:path";
import { promisify } from "node:util";
import { createLogger } from "./logger.js";
const execFileAsync = promisify(execFile);
const logger = createLogger("window-title");
export async function resolveElectronWindowTitle(opts) {
    if (process.platform !== "win32")
        return opts.fallbackTitle;
    if (opts.pid && opts.pid > 0) {
        try {
            const { stdout } = await execFileAsync("powershell", [
                "-NoProfile",
                "-Command",
                `(Get-Process -Id ${opts.pid} -ErrorAction SilentlyContinue).MainWindowTitle`,
            ]);
            const title = stdout.trim();
            if (title)
                return title;
        }
        catch {
            // continue
        }
    }
    if (opts.exePath?.trim()) {
        const base = basename(opts.exePath, extname(opts.exePath));
        const safe = base.replace(/'/g, "''");
        try {
            const { stdout } = await execFileAsync("powershell", [
                "-NoProfile",
                "-Command",
                `Get-Process | Where-Object { $_.ProcessName -like '*${safe}*' -and $_.MainWindowTitle } | Select-Object -First 1 -ExpandProperty MainWindowTitle`,
            ]);
            const title = stdout.trim();
            if (title)
                return title;
        }
        catch {
            // continue
        }
    }
    if (opts.fallbackTitle?.trim()) {
        logger.info(`Pakai default window title: ${opts.fallbackTitle}`);
        return opts.fallbackTitle.trim();
    }
    return undefined;
}
