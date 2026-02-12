const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const nodemailer = require('nodemailer');

// Helper to load .env manually
function loadEnv() {
    const envPath = path.join(__dirname, '.env');
    if (!fs.existsSync(envPath)) {
        console.log('\x1b[31m%s\x1b[0m', '❌ Error: .env file not found!');
        return null;
    }
    const envFile = fs.readFileSync(envPath, 'utf8');
    const env = {};
    envFile.split('\n').forEach(line => {
        const [key, ...value] = line.split('=');
        if (key && value) {
            env[key.trim()] = value.join('=').trim();
        }
    });
    return env;
}

async function diagnostic() {
    console.log('\n\x1b[36m%s\x1b[0m', '=== AiDamsole Backend Diagnostic ===\n');

    const env = loadEnv();
    if (!env) return;

    // 1. Check MySQL
    console.log('\x1b[33m%s\x1b[0m', '1. Checking MySQL...');
    const mysqlConfig = {
        host: env.MYSQL_HOST || '127.0.0.1',
        port: parseInt(env.MYSQL_PORT || '3306'),
        user: env.MYSQL_USER || 'root',
        password: env.MYSQL_PASSWORD || '',
        database: env.MYSQL_DATABASE || 'aidamsole'
    };

    try {
        const connection = await mysql.createConnection(mysqlConfig);
        console.log('\x1b[32m%s\x1b[0m', '   ✅ MySQL Connected Successfully!');
        await connection.end();
    } catch (err) {
        console.log('\x1b[31m%s\x1b[0m', `   ❌ MySQL Connection Failed: ${err.message}`);
        console.log('\x1b[33m%s\x1b[0m', '      Verify your .env settings:');
        console.log(`      Host: ${mysqlConfig.host}`);
        console.log(`      User: ${mysqlConfig.user}`);
        console.log(`      Database: ${mysqlConfig.database}`);
    }

    // 2. Check SMTP
    console.log('\n\x1b[33m%s\x1b[0m', '2. Checking Email (SMTP)...');
    const smtpConfig = {
        host: env.SMTP_HOST,
        port: parseInt(env.SMTP_PORT),
        auth: {
            user: env.SMTP_USER,
            pass: env.SMTP_PASS
        }
    };

    if (!smtpConfig.host || smtpConfig.auth.user.includes('your-email')) {
        console.log('\x1b[31m%s\x1b[0m', '   ❌ SMTP settings are not configured (contains placeholders).');
    } else {
        const transporter = nodemailer.createTransport(smtpConfig);
        try {
            await transporter.verify();
            console.log('\x1b[32m%s\x1b[0m', '   ✅ SMTP Authentication Successful!');
        } catch (err) {
            console.log('\x1b[31m%s\x1b[0m', `   ❌ SMTP Authentication Failed: ${err.message}`);
        }
    }

    console.log('\n\x1b[36m%s\x1b[0m', '======================================\n');
    process.exit();
}

diagnostic();
