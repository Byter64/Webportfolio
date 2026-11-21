import fs from 'node:fs';
import path from 'node:path';

// Check before npm ci can remove any installed packages.
const processDir = path.resolve('.astro/processes');
const active = [];
if (fs.existsSync(processDir)) {
    for (const name of fs.readdirSync(processDir).filter(name => name.endsWith('.json'))) {
        const file = path.join(processDir, name);
        let entry;
        try { entry = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { continue; }
        if (!Number.isInteger(entry.pid) || entry.pid <= 0) continue;
        try { process.kill(entry.pid, 0); active.push(entry); }
        catch (error) {
            if (error.code === 'ESRCH') fs.rmSync(file, { force: true });
            else active.push(entry);
        }
    }
}
if (active.length) {
    console.error('Die Einrichtung wurde noch nicht gestartet.');
    console.error('Ein Astro-Prozess dieses Projekts laeuft noch:');
    for (const entry of active) console.error(`  ${entry.command} (Prozess ${entry.pid})`);
    console.error('Bitte im zugehoerigen Befehlsfenster Strg+C druecken.');
    console.error('Danach 01_Einrichten.cmd erneut starten.');
    console.error('Zum normalen Bearbeiten reicht 02_Bearbeiten.cmd; Einrichten ist nur nach Installation oder Paketwechsel noetig.');
    process.exitCode = 1;
}
