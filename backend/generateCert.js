const fs = require("node:fs/promises");
const path = require("node:path");
const selfsigned = require("selfsigned");

async function main() {
    const outputDir = path.resolve(__dirname, process.env.CERT_DIR || "cert");
    const keyPath = path.join(outputDir, "cert.key");
    const certPath = path.join(outputDir, "cert.crt");

    await fs.mkdir(outputDir, { recursive: true });

    try {
        await fs.access(keyPath);
        throw new Error(`Refusing to overwrite existing private key: ${keyPath}`);
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    try {
        await fs.access(certPath);
        throw new Error(`Refusing to overwrite existing certificate: ${certPath}`);
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    const attributes = [
        { name: "commonName", value: "localhost" }
    ];

    const pems = await selfsigned.generate(attributes, {
        algorithm: "sha256",
        keySize: 2048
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

    console.log("Self-signed HTTPS certificate generated successfully.");
    console.log(`Private key: ${keyPath}`);
    console.log(`Certificate: ${certPath}`);
}

main().catch((error) => {
    console.error("Certificate generation failed:", error.message);
    process.exitCode = 1;
});
