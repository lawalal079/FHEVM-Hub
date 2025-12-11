#!/usr/bin/env ts-node

/**
 * generate-docs.ts - Auto-generates Markdown documentation from code annotations
 * 
 * Usage: 
 *   ts-node scripts/generate-docs.ts --all          # Generate docs for all examples
 *   ts-node scripts/generate-docs.ts <example-name> # Generate docs for specific example
 */

import * as fs from 'fs';
import * as path from 'path';

// Color codes for terminal output
enum Color {
    Reset = '\x1b[0m',
    Green = '\x1b[32m',
    Blue = '\x1b[34m',
    Yellow = '\x1b[33m',
    Cyan = '\x1b[36m',
}

function log(message: string, color: Color = Color.Reset): void {
    console.log(`${color}${message}${Color.Reset}`);
}

const ROOT_DIR = path.join(__dirname, '..');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');

// Example configuration (shared with create-fhevm-example.ts structure)
interface ExampleInfo {
    contract: string;
    test: string;
    description: string;
    chapter: string;
}

const EXAMPLES: Record<string, ExampleInfo> = {
    'fhe-counter': {
        contract: 'contracts/basic/FHECounter.sol',
        test: 'test/basic/FHECounter.ts',
        description: 'A simple FHE counter demonstrating basic encrypted operations',
        chapter: 'basic',
    },
    'fhe-arithmetic': {
        contract: 'contracts/basic/Arithmetic.sol',
        test: 'test/basic/Arithmetic.ts',
        description: 'Demonstrates FHE arithmetic operations (add, sub, mul)',
        chapter: 'basic',
    },
    'fhe-equality': {
        contract: 'contracts/basic/Equality.sol',
        test: 'test/basic/Equality.ts',
        description: 'Demonstrates equality and comparison checks on encrypted data',
        chapter: 'basic',
    },
    'encrypt-single-value': {
        contract: 'contracts/encryption/EncryptSingle.sol',
        test: 'test/encryption/EncryptSingle.ts',
        description: 'Demonstrates how to encrypt a single value off-chain',
        chapter: 'encryption',
    },
    'encrypt-multi-value': {
        contract: 'contracts/encryption/EncryptMulti.sol',
        test: 'test/encryption/EncryptMulti.ts',
        description: 'Demonstrates how to encrypt multiple values efficiently',
        chapter: 'encryption',
    },
    'user-decrypt-single': {
        contract: 'contracts/decryption/UserDecryptSingle.sol',
        test: 'test/decryption/UserDecryptSingle.ts',
        description: 'Demonstrates user-side decryption (re-encryption)',
        chapter: 'decryption',
    },
    'user-decrypt-multi': {
        contract: 'contracts/decryption/UserDecryptMulti.sol',
        test: 'test/decryption/UserDecryptMulti.ts',
        description: 'Demonstrates user-side decryption of multiple values',
        chapter: 'decryption',
    },
    'public-decrypt-single': {
        contract: 'contracts/decryption/PublicDecryptSingle.sol',
        test: 'test/decryption/PublicDecryptSingle.ts',
        description: 'Demonstrates public decryption (revealing to everyone)',
        chapter: 'decryption',
    },
    'public-decrypt-multi': {
        contract: 'contracts/decryption/PublicDecryptMulti.sol',
        test: 'test/decryption/PublicDecryptMulti.ts',
        description: 'Demonstrates public decryption of multiple values',
        chapter: 'decryption',
    },
    'access-control': {
        contract: 'contracts/advanced/AccessControl.sol',
        test: 'test/advanced/AccessControl.ts',
        description: 'Shows correct usage of FHE.allow and FHE.allowTransient',
        chapter: 'access-control',
    },
    'input-proofs': {
        contract: 'contracts/advanced/InputProof.sol',
        test: 'test/advanced/InputProof.ts',
        description: 'Explains ZK input proofs for encrypted data',
        chapter: 'input-proofs',
    },
    'blind-auction': {
        contract: 'contracts/advanced/BlindAuction.sol',
        test: 'test/advanced/BlindAuction.ts',
        description: 'A sealed-bid auction using FHE for confidentiality',
        chapter: 'advanced',
    },
    'confidential-voting': {
        contract: 'contracts/bonus/ConfidentialVoting.sol',
        test: 'test/bonus/ConfidentialVoting.ts',
        description: 'A scalable, encrypted voting system (Ballot DAO)',
        chapter: 'bonus',
    },
    'rock-paper-scissors': {
        contract: 'contracts/bonus/RockPaperScissors.sol',
        test: 'test/bonus/RockPaperScissors.ts',
        description: 'Confidential Rock Paper Scissors game using FHE.select',
        chapter: 'bonus',
    },
    'erc20-wrapper': {
        contract: 'contracts/oz/erc20/ERC20Wrapper.sol',
        test: 'test/oz/erc20/ERC20Wrapper.ts',
        description: 'An ERC20 Wrapper that converts public tokens to private ERC7984 tokens',
        chapter: 'openzeppelin',
    },
    'vesting-wallet': {
        contract: 'contracts/oz/finance/VestingWalletConfidential.sol',
        test: 'test/oz/finance/VestingWallet.ts',
        description: 'Confidential Vesting Wallet with linear release schedule',
        chapter: 'openzeppelin',
    },
};

// Ensure docs directory exists
if (!fs.existsSync(DOCS_DIR)) {
    fs.mkdirSync(DOCS_DIR, { recursive: true });
}

function extractDocComments(filePath: string): string {
    const fullPath = path.join(ROOT_DIR, filePath);
    if (!fs.existsSync(fullPath)) return '';
    const content = fs.readFileSync(fullPath, 'utf-8');

    // Extract block comments that start with /** 
    const matches = content.match(/\/\*\*([\s\S]*?)\*\//g);
    if (!matches) return '';

    return matches
        .map(m => m.replace(/\/\*\*|\*\/|\* ?/g, '').trim())
        .filter(m => m.length > 10) // Filter out very short comments
        .slice(0, 3) // Take first 3 doc blocks
        .join('\n\n');
}

function generateExampleDoc(exampleName: string): void {
    const example = EXAMPLES[exampleName];
    if (!example) {
        log(`⚠️ Unknown example: ${exampleName}`, Color.Yellow);
        return;
    }

    const contractPath = path.join(ROOT_DIR, example.contract);
    const testPath = path.join(ROOT_DIR, example.test);

    const docComments = extractDocComments(example.contract);

    const readmeContent = `---
chapter: ${example.chapter}
title: ${exampleName}
---

# ${exampleName.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}

${example.description}

## Overview

${docComments || '*No detailed documentation extracted from contract.*'}

## Code References

| Type | Path |
|------|------|
| Contract | [${path.basename(example.contract)}](../${example.contract.replace(/\\/g, '/')}) |
| Test | [${path.basename(example.test)}](../${example.test.replace(/\\/g, '/')}) |

## Key Concepts

This example demonstrates:
- Using FHEVM for ${example.chapter} operations
- Proper access control with FHE.allow/allowThis
- Input validation with externalEuintX and fromExternal

---
*Auto-generated by FHEVM Example Hub*
`;

    const outputPath = path.join(DOCS_DIR, `${exampleName}.md`);
    fs.writeFileSync(outputPath, readmeContent);
    log(`✅ Generated: ${exampleName}.md`, Color.Green);
}

function generateAllDocs(): void {
    log('\n📚 Generating documentation for all examples...\n', Color.Cyan);

    let count = 0;
    Object.keys(EXAMPLES).forEach(exampleName => {
        generateExampleDoc(exampleName);
        count++;
    });

    log(`\n✅ Generated ${count} documentation files in docs/`, Color.Green);
}

function generateIndex(): void {
    const indexContent = `# FHEVM Examples Documentation

## Overview

This documentation covers all examples in the FHEVM Example Hub.

## Examples by Category

${Object.entries(
        Object.entries(EXAMPLES).reduce((acc, [name, info]) => {
            if (!acc[info.chapter]) acc[info.chapter] = [];
            acc[info.chapter].push({ name, ...info });
            return acc;
        }, {} as Record<string, any[]>)
    ).map(([chapter, examples]) => `
### ${chapter.charAt(0).toUpperCase() + chapter.slice(1)}

${examples.map((ex: any) => `- [${ex.name}](./${ex.name}.md) - ${ex.description}`).join('\n')}
`).join('\n')}

---
*Auto-generated by FHEVM Example Hub*
`;

    fs.writeFileSync(path.join(DOCS_DIR, 'README.md'), indexContent);
    log('✅ Generated: docs/README.md (index)', Color.Green);
}

// Main
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
    log('FHEVM Documentation Generator', Color.Cyan);
    log('\nUsage:');
    log('  ts-node scripts/generate-docs.ts --all          Generate all docs');
    log('  ts-node scripts/generate-docs.ts <example-name> Generate specific example');
    log('\nAvailable examples:', Color.Yellow);
    Object.keys(EXAMPLES).forEach(name => log(`  - ${name}`));
    process.exit(0);
}

if (args.includes('--all')) {
    generateAllDocs();
    generateIndex();
} else if (args[0]) {
    generateExampleDoc(args[0]);
} else {
    log('Usage: ts-node scripts/generate-docs.ts <example-name> | --all');
}
