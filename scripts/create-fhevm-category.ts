#!/usr/bin/env ts-node

/**
 * create-fhevm-category - Generate all examples in a category
 *
 * Usage: ts-node scripts/create-fhevm-category.ts <category> [output-dir]
 *
 * Categories: basic, encryption, decryption, advanced, bonus, oz
 */

import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

// Color codes for terminal output
enum Color {
    Reset = '\x1b[0m',
    Green = '\x1b[32m',
    Blue = '\x1b[34m',
    Yellow = '\x1b[33m',
    Red = '\x1b[31m',
    Cyan = '\x1b[36m',
}

function log(message: string, color: Color = Color.Reset): void {
    console.log(`${color}${message}${Color.Reset}`);
}

function success(message: string): void {
    log(`✅ ${message}`, Color.Green);
}

function error(message: string): never {
    log(`❌ Error: ${message}`, Color.Red);
    process.exit(1);
}

// Category to example mappings
const CATEGORIES: Record<string, string[]> = {
    'basic': [
        'fhe-counter',
        'fhe-arithmetic',
        'fhe-equality',
    ],
    'encryption': [
        'encrypt-single-value',
        'encrypt-multi-value',
    ],
    'decryption': [
        'user-decrypt-single',
        'user-decrypt-multi',
        'public-decrypt-single',
        'public-decrypt-multi',
    ],
    'advanced': [
        'access-control',
        'input-proofs',
        'blind-auction',
    ],
    'bonus': [
        'confidential-voting',
        'rock-paper-scissors',
    ],
    'oz': [
        'erc20-wrapper',
        'vesting-wallet',
    ],
};

function main(): void {
    const args = process.argv.slice(2);

    if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
        log('FHEVM Category Generator', Color.Cyan);
        log('\nUsage:', Color.Yellow);
        log('  ts-node scripts/create-fhevm-category.ts <category> [output-dir]');
        log('  ts-node scripts/create-fhevm-category.ts --all [output-dir]\n');
        log('Options:', Color.Yellow);
        log('  --all    Generate ALL categories at once\n');
        log('Available categories:', Color.Yellow);
        Object.entries(CATEGORIES).forEach(([name, examples]) => {
            log(`  ${name}`, Color.Green);
            examples.forEach(ex => log(`    - ${ex}`, Color.Reset));
        });
        process.exit(0);
    }

    // Handle --all flag
    if (args[0] === '--all') {
        const baseOutputDir = args[1] || path.join(process.cwd(), 'output');
        log('\n🚀 Generating ALL categories...', Color.Cyan);

        Object.keys(CATEGORIES).forEach(category => {
            log(`\n${'='.repeat(50)}`, Color.Cyan);
            log(`📁 Category: ${category.toUpperCase()}`, Color.Cyan);
            log('='.repeat(50), Color.Cyan);
            generateCategory(category, path.join(baseOutputDir, category));
        });

        log('\n' + '='.repeat(50), Color.Green);
        log('🎉 ALL CATEGORIES GENERATED!', Color.Green);
        log(`📁 Output: ${baseOutputDir}`, Color.Blue);
        process.exit(0);
    }

    const category = args[0];
    const baseOutputDir = args[1] || path.join(process.cwd(), 'output', category);

    if (!CATEGORIES[category]) {
        error(`Unknown category: ${category}\n\nAvailable categories:\n${Object.keys(CATEGORIES).map(k => `  - ${k}`).join('\n')}`);
    }

    generateCategory(category, baseOutputDir);
}

function generateCategory(category: string, baseOutputDir: string): void {

    const examples = CATEGORIES[category];

    log(`\n🚀 Generating ${examples.length} examples for category: ${category}`, Color.Cyan);
    log(`Output directory: ${baseOutputDir}\n`, Color.Blue);

    // Create base output directory
    if (!fs.existsSync(baseOutputDir)) {
        fs.mkdirSync(baseOutputDir, { recursive: true });
    }

    let successCount = 0;
    let failCount = 0;

    examples.forEach((exampleName, index) => {
        log(`\n[${index + 1}/${examples.length}] Generating: ${exampleName}`, Color.Yellow);

        const outputDir = path.join(baseOutputDir, `fhevm-example-${exampleName}`);
        const scriptPath = path.join(__dirname, 'create-fhevm-example.ts');

        try {
            execSync(`npx ts-node "${scriptPath}" ${exampleName} "${outputDir}"`, {
                cwd: path.resolve(__dirname, '..'),
                stdio: 'inherit',
            });
            successCount++;
        } catch (err) {
            log(`  ⚠️ Failed to generate ${exampleName}`, Color.Yellow);
            failCount++;
        }
    });

    log('\n' + '='.repeat(50), Color.Cyan);
    log('Category Generation Complete', Color.Cyan);
    log(`  ✅ Success: ${successCount}`, Color.Green);
    if (failCount > 0) {
        log(`  ⚠️ Failed: ${failCount}`, Color.Yellow);
    }
    log(`  📁 Output: ${baseOutputDir}`, Color.Blue);
}

main();
