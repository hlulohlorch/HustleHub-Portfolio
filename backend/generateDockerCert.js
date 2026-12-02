const fs = require("node:fs/promises");
const path = require("node:path");
const selfsigned = require("selfsigned");

async function main() {
    const outputDir = path.resolve(__dirname, "cert", "docker");
    const keyPath = path.join(outputDir, "cert.key");
    const certPath = path.join(outputDir, "cert.crt");

    await fs.mkdir(outputDir, { recursive: true });

    for (const filePath of [keyPath, certPath]) {
        try {
            await fs.access(filePath);
            throw new Error(`Refusing to overwrite existing file: ${filePath}`);
        } catch (error) {
            if (error.code !== "ENOENT") throw error;
        }
    }

    const attributes = [
        { name: "commonName", value: "backend" },
        { name: "organizationName", value: "HustleHub" }
    ];

    const pems = await selfsigned.generate(attributes, {
        algorithm: "sha256",
        keySize: 2048,
        extensions: [
            {
                name: "basicConstraints",
                cA: false,
                critical: true
            },
            {
                name: "keyUsage",
                digitalSignature: true,
                keyEncipherment: true,
                critical: true
            },
            {
                name: "extKeyUsage",
                serverAuth: true
            },
            {
                name: "subjectAltName",
                altNames: [
                    { type: 2, value: "backend" },
                    { type: 2, value: "localhost" },
                    { type: 7, ip: "127.0.0.1" }
                ]
            }
        ]
    });

    await fs.writeFile(keyPath, pems.private, {
        encoding: "utf8",
        mode: 0o600,
        flag: "wx"
    });

    try {
        await fs.writeFile(certPath, pems.cert, {
            encoding: "utf8",
            mode: 0o644,
            flag: "wx"
        });
    } catch (error) {
        await fs.rm(keyPath, { force: true });
        throw error;
    }

    console.log("Docker deployment certificate generated successfully.");
    console.log(`Private key: ${keyPath}`);
    console.log(`Certificate: ${certPath}`);
}

main().catch((error) => {
    console.error("Docker certificate generation failed:", error.message);
    process.exitCode = 1;
});
